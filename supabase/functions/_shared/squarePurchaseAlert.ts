import { alertAdminsOfPaymentOnce, formatUsd } from './adminPaymentAlert.ts';

/** Emails the admin alert list once per card purchase or first subscription payment. Never throws. */
export async function alertSquarePurchase(admin: any, attempt: any, key: string, amountCents: number | null, currency = 'USD') {
  try {
    const [{ data: product }, { data: profile }, listing] = await Promise.all([
      admin.from('monetization_products').select('name, slug, category').eq('id', attempt.product_id).maybeSingle(),
      admin.from('profiles').select('full_name, email').eq('id', attempt.user_id).maybeSingle(),
      attempt.listing_id ? admin.from('listings').select('title').eq('id', attempt.listing_id).maybeSingle() : Promise.resolve({ data: null }),
    ]);
    const featured = /featured|boost/i.test(`${product?.slug ?? ''} ${product?.name ?? ''}`);
    const type = featured ? 'featured_purchase' : attempt.kind === 'subscription' ? 'subscription_started' : 'addon_purchase';
    await alertAdminsOfPaymentOnce(admin, key, attempt.user_id, type, {
      product: product?.name ?? attempt.tier ?? 'Vendibook purchase',
      full_name: profile?.full_name ?? null, email: profile?.email ?? null,
      listing: listing?.data?.title ?? null,
      amount: formatUsd(amountCents), currency, payment_provider: 'Square (card)',
    });
  } catch (_e) { console.error('square_purchase_alert_failed'); }
}
