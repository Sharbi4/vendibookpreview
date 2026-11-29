CREATE OR REPLACE FUNCTION public.activate_pro_featured(p_user uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE
  sub public.host_subscriptions;
  credit public.pro_boost_credits;
  item public.listings;
  product public.monetization_products;
  v_purchase_id uuid;
  period_start_at timestamptz;
  ends timestamptz;
  caller_claims text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtextextended('pro-featured:'||p_user::text,0));
  IF EXISTS(SELECT 1 FROM public.profiles WHERE id=p_user AND account_suspended=true) THEN RETURN NULL; END IF;
  SELECT * INTO sub FROM public.host_subscriptions
    WHERE user_id=p_user AND status='active' AND current_period_end>now()
      AND regexp_replace(lower(tier),'_(monthly|annual)$','') IN ('pro','vendibook_pro','vendibook-pro')
    ORDER BY current_period_end DESC,id LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;

  -- Square does not supply current_period_start. Reuse recorded periods first,
  -- and use the previous paid-through boundary on renewal, never webhook time.
  IF NOT EXISTS(SELECT 1 FROM public.pro_boost_credits WHERE user_id=p_user
      AND period_end=sub.current_period_end) THEN
    SELECT greatest(coalesce(sub.current_period_start,sub.created_at),
      coalesce(max(period_end),sub.created_at)) INTO period_start_at
      FROM public.pro_boost_credits WHERE user_id=p_user AND period_end<sub.current_period_end;
    IF period_start_at>=sub.current_period_end THEN RETURN NULL; END IF;
    INSERT INTO public.pro_boost_credits(user_id,subscription_id,period_start,period_end,source)
      VALUES(p_user,sub.id,period_start_at,sub.current_period_end,'vendibook_pro')
      ON CONFLICT DO NOTHING;
  END IF;
  SELECT * INTO credit FROM public.pro_boost_credits
    WHERE user_id=p_user AND status='available'
      AND period_end>now() AND period_end=sub.current_period_end
    ORDER BY period_end,id LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;
  SELECT * INTO product FROM public.monetization_products WHERE slug='boost-featured-30';
  IF NOT FOUND OR product.promo_type IS NULL OR product.duration_days IS NULL OR product.duration_days<=0 THEN
    RAISE EXCEPTION 'Featured Boost product is not configured';
  END IF;
  -- Renew existing Pro coverage ahead of a confirmed paid period; never spill
  -- a non-rolling credit past its paid end or turn annual Pro into annual Featured.
  ends:=least(credit.period_end,greatest(now(),credit.period_start)+make_interval(days=>product.duration_days));
  SELECT * INTO item FROM public.listings l
    WHERE host_id=p_user AND status='published' AND published_at IS NOT NULL
      AND deleted_at IS NULL AND unlisted IS NOT TRUE AND moderation_status='clear'
      AND NOT public.featured_listing_sold(l.id)
      -- An early renewal may only extend its previously selected, still-active
      -- Pro listing. It must not unlock a different listing before the period.
      AND (credit.period_start<=now() OR (l.featured_source='pro'
        AND l.featured_enabled=true AND l.featured_expires_at>now()
        AND EXISTS(SELECT 1 FROM public.pro_boost_credits prior
          WHERE prior.user_id=p_user AND prior.status='used'
            AND prior.listing_id=l.id AND prior.period_end=credit.period_start)))
      -- Keep a credit available if every listing already has the full benefit.
      AND NOT (coalesce(featured_enabled,false) AND coalesce(featured_expires_at,now())>=ends)
    ORDER BY CASE WHEN EXISTS(SELECT 1 FROM public.pro_boost_credits prior
      WHERE prior.user_id=p_user AND prior.status='used'
        AND prior.listing_id=l.id AND prior.period_end=credit.period_start) THEN 0 ELSE 1 END,
      (coalesce(featured_enabled,false) AND coalesce(featured_expires_at,now())>now()),
      published_at DESC,id LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RETURN NULL; END IF;

  INSERT INTO public.monetization_purchases(user_id,product_id,listing_id,amount_cents,currency,
    status,fulfillment_status,idempotency_key,payment_provider,access_starts_at,access_ends_at,metadata)
    VALUES(p_user,product.id,item.id,0,'USD','fulfilled','active','pro-credit:'||credit.id,'manual',greatest(now(),credit.period_start),ends,
      jsonb_build_object('source','vendibook_pro_boost_credit','credit_id',credit.id,
        'period_end',credit.period_end,'activation','automatic')) RETURNING id INTO v_purchase_id;
  INSERT INTO public.listing_promotions(listing_id,product_id,purchase_id,promo_type,starts_at,ends_at,active)
    VALUES(item.id,product.id,v_purchase_id,product.promo_type,greatest(now(),credit.period_start),ends,true)
    ON CONFLICT(listing_id,promo_type) WHERE active=true DO UPDATE
      SET ends_at=greatest(listing_promotions.ends_at,excluded.ends_at),purchase_id=excluded.purchase_id;
  caller_claims:=current_setting('request.jwt.claims',true);
  BEGIN
    PERFORM set_config('request.jwt.claims',
      (coalesce(nullif(caller_claims,'')::jsonb,'{}'::jsonb)||'{"role":"service_role"}'::jsonb)::text,true);
    UPDATE public.listings SET featured_enabled=true,featured_at=now(),
      featured_expires_at=greatest(featured_expires_at,ends),featured_source='pro'
      WHERE id=item.id RETURNING * INTO item;
    PERFORM set_config('request.jwt.claims',coalesce(caller_claims,''),true);
  EXCEPTION WHEN OTHERS THEN
    PERFORM set_config('request.jwt.claims',coalesce(caller_claims,''),true);
    RAISE;
  END;
  IF item.featured_enabled IS NOT TRUE OR item.featured_expires_at<ends THEN
    RAISE EXCEPTION 'Featured activation was not persisted';
  END IF;
  UPDATE public.pro_boost_credits SET status='used',used_at=now(),listing_id=item.id,
    purchase_id=v_purchase_id,
    metadata=metadata||jsonb_build_object('activation','automatic') WHERE id=credit.id;
  INSERT INTO public.notifications(user_id,type,title,message,link)
    VALUES(p_user,'purchase','Your Pro Featured Boost is live',
      'Your included Featured Boost has been applied automatically to '||item.title||'. No extra charge.',
      '/listing/'||item.id);
  RETURN item.id;
END $$;
REVOKE ALL ON FUNCTION public.activate_pro_featured(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.activate_pro_featured(uuid) TO service_role;