import GuestRequestForm from '@/components/messaging/GuestRequestForm';
import { isValidRentalDateRange, parseRentalDate, parseRentalSlot, rentalIsInstant, rentalSubmitAllowed, validRentalContact } from '@/lib/rentalCheckoutValidation';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { format, parseISO, differenceInDays } from 'date-fns';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  FileCheck,
  CreditCard,
  CheckCircle2,
  Zap,
  Shield,
  Truck,
  Clock,
  Info,
  Loader2,
  Star,
  Building2,
  ShieldCheck,
  Lock,
  Pencil,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AddressAutocomplete } from '@/components/listing-detail/AddressAutocomplete';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { useListing } from '@/hooks/useListing';
import { useBlockedDates } from '@/hooks/useBlockedDates';
import { useListingRequiredDocuments } from '@/hooks/useRequiredDocuments';
import { useListingAverageRating } from '@/hooks/useReviews';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { calculateRentalFees, formatCurrency } from '@/lib/commissions';
import { quoteRentalPeriod } from '@/lib/listings/rentalPricing';
import { trackFormSubmitConversion } from '@/lib/gtagConversions';
import { useCheckoutFunnel } from '@/hooks/useCheckoutFunnel';
import { saveBookingDraftForRecovery, markBookingDraftCompleted } from '@/lib/bookingDraftRecovery';
import GuestCheckoutEmailCapture from '@/components/checkout/GuestCheckoutEmailCapture';
import { trackRequestStarted, trackRequestSubmitted } from '@/lib/analytics';

import CheckoutOrderSummary, { type OrderSummaryLine } from '@/components/checkout/CheckoutOrderSummary';
import { parseEdgeError } from '@/lib/edgeErrors';
import { checkoutErrorCopy } from '@/lib/checkoutErrorCopy';
import { FinalReviewSheet } from '@/components/transaction/FinalReviewSheet';
import { useTermsGate } from '@/hooks/useTermsGate';
import { buildTerms } from '@/lib/transactionTerms';
import { cn } from '@/lib/utils';
import { type BookingUserInfo, SlotSelector, BusinessInfoStep, type BusinessInfoData, ContactInfoWizard, TowingHandoffPanel } from '@/components/booking';
import RentalVerificationPanel from '@/components/booking/RentalVerificationPanel';
import { RentalDetailsFlow, type RentalDetailsSection, type RentalDetailsSectionState } from '@/components/booking/RentalDetailsFlow';
import { BookingDocumentUpload, type StagedDocument } from '@/components/booking/BookingDocumentUpload';
import { useDocumentsOnFile } from '@/hooks/useDocumentsOnFile';
import HourlySelectionSummary from '@/components/booking/HourlySelectionSummary';
import { parseHourlySelections, getSelectedDaysCount, getTotalSelectedHours } from '@/lib/hourlySelections';
import DateSelectionModal from '@/components/listing-detail/DateSelectionModal';
import type { ListingCategory, FulfillmentType } from '@/types/listing';
import type { DocumentType } from '@/types/documents';
import { AuthGateOfferModal } from '@/components/offers/AuthGateOfferModal';

import { trackLeadEvent } from '@/lib/leadTracking';
import { detectAvailabilityConflict } from '@/lib/availabilityConflict';
import { ReferralCodeField } from '@/components/referrals/ReferralCodeField';
import { useSellerVerifiedBadge } from '@/hooks/useSellerVerifiedBadge';
import { authPath } from '@/lib/auth/returnTo';
import SEO from '@/components/SEO';

import TransactionCheckoutShell from '@/components/transaction/checkout/TransactionCheckoutShell';
import CheckoutSection from '@/components/transaction/checkout/CheckoutSection';
import ListingCheckoutSummary from '@/components/transaction/checkout/ListingCheckoutSummary';
import MoneyBreakdown, { type MoneyLine } from '@/components/transaction/checkout/MoneyBreakdown';
import TaxExemptButton from '@/components/tax/TaxExemptButton';
import RentalPaymentPanel from '@/components/booking/RentalPaymentPanel';
import { clearRentalDraft, loadRentalDraft, newRequestKey, rentalDraftKey, saveRentalDraft } from '@/lib/rentalCheckoutDraft';
import { trackRentalCheckout } from '@/lib/rentalCheckoutAnalytics';
import { invokeEdge } from '@/lib/edge/invokeFunction';
import CheckoutAgreementCards from '@/components/checkout/CheckoutAgreementCards';
import SaleCheckoutWizard from '@/components/checkout/sale/SaleCheckoutWizard';

/** The contained rental checkout: three steps, one visible at a time. */
const RENTAL_STEPS: Array<{ id: string; label: string; heading: string; description: string }> = [
  {
    id: 'review',
    label: 'Review',
    heading: 'Review your booking',
    description: 'Confirm your dates, pickup or delivery, and the total.',
  },
  {
    id: 'details',
    label: 'Details',
    heading: 'Your details & agreement',
    description: 'Who the host is renting to, anything this listing requires, and the rental terms.',
  },
  {
    id: 'payment',
    label: 'Payment',
    heading: 'Payment',
    description: 'Confirm the final record and pay by card.',
  },
];
import OrderReviewStage from '@/components/checkout/OrderReviewStage';
import PostPaymentTimeline from '@/components/checkout/PostPaymentTimeline';
import { recordCheckoutAgreements } from '@/lib/legal/recordCheckoutAgreements';
import { useLegalDocument } from '@/hooks/useLegalDocument';
import { CONSENT_TRIGGERS, DOCUMENT_TYPES } from '@/lib/legalDocuments';

type FulfillmentSelection = 'pickup' | 'delivery' | 'on_site';

interface BookingCheckoutProps {
  /** Rendered inside the dashboard workspace: no site header/footer chrome. */
  embedded?: boolean;
}

const BookingCheckout = ({ embedded = false }: BookingCheckoutProps = {}) => {
  const { listingId } = useParams<{ listingId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { listing, isLoading, error } = useListing(listingId);
  /** Keeps date edits on whichever route this flow is mounted on. */
  const checkoutBasePath = embedded ? '/dashboard/bookings/new' : '/book';
  /** Page frame: full site chrome publicly, bare column inside the dashboard. */
  const Frame = ({ children }: { children: React.ReactNode }) =>
    embedded ? (
      <div className="sale-light v2-commerce v2-wizard-embed flex flex-col">{children}</div>
    ) : (
      <div className="sale-light v2-commerce min-h-screen flex flex-col bg-background">
        <Header />
        {children}
        <Footer />
      </div>
    );
  /**
   * Instant Book skips host approval ONLY for identity-verified hosts.
   * Everyone else sends a request first; card payment opens after approval.
   */
  const { verified: hostIdentityVerified, loading: hostIdentityLoading } = useSellerVerifiedBadge(listing?.host_id);
  // Rentals pay by card through Square; whether this booking can be paid is
  // decided on the server at the payment step (square-rental-payment config).
  // The widget can downgrade an instant listing to a request (e.g. limited
  // spots left on a selected day) and signals that with ?flow=request.
  const requestedFlow = searchParams.get('flow');
  const instantConfirm =
    rentalIsInstant(!!listing?.instant_book, hostIdentityVerified, requestedFlow);
  const { data: ratingData } = useListingAverageRating(listingId);
  const { data: requiredDocs, isLoading: requirementsLoading, isError: requirementsError, refetch: refetchRequirements } = useListingRequiredDocuments(listingId || '');
  const requiredDocTypes = requiredDocs?.map(d => d.document_type as string);
  const { data: docsOnFileData } = useDocumentsOnFile(requiredDocTypes);
  const docsOnFile = docsOnFileData?.docsOnFile ?? false;
  const hasRequiredDocs = requiredDocs && requiredDocs.length > 0;
  /**
   * Only requirements the host explicitly configured as due BEFORE booking may
   * block checkout. Everything else (before approval / after approval) is
   * collected later, so Instant Book stays instant.
   */
  const preBookingBlockers = (requiredDocs ?? []).filter(
    (d) => d.is_required && d.deadline_type === 'before_booking_request',
  );

  // Parse dates from URL params
  const startDateParam = searchParams.get('start');
  const endDateParam = searchParams.get('end');

  // Parse hourly booking params
  const hourlyDataParam = searchParams.get('hourlyData');
  const timeSlotsParam = searchParams.get('timeSlots');

  const startTimeParam = searchParams.get('startTime');
  const endTimeParam = searchParams.get('endTime');
  const hoursParam = searchParams.get('hours');

  /** Progress for this exact selection survives refresh and back navigation. */
  const draftKey = rentalDraftKey({
    listingId: listingId ?? '',
    start: startDateParam,
    end: endDateParam,
    slot: searchParams.get('slot'),
    hourly: hourlyDataParam ?? timeSlotsParam,
  });
  const restoredDraft = useMemo(() => (listingId ? loadRentalDraft(draftKey) : null), [draftKey, listingId]);

  const hourlySelections = useMemo(
    () =>
      parseHourlySelections({
        startDate: startDateParam,
        hourlyData: hourlyDataParam,
        timeSlots: timeSlotsParam,
        endDate: endDateParam, startTime: startTimeParam, endTime: endTimeParam,
      }),
    [startDateParam, endDateParam, hourlyDataParam, timeSlotsParam, startTimeParam, endTimeParam]
  );

  const hoursFromSelections = useMemo(() => getTotalSelectedHours(hourlySelections), [hourlySelections]);
  const durationHours = hoursFromSelections;
  const hourlyInputRequested = !!(hoursParam || hourlyDataParam || timeSlotsParam || startTimeParam || endTimeParam);
  const selectedHourlyDays = useMemo(() => getSelectedDaysCount(hourlySelections), [hourlySelections]);

  const isHourlyBooking =
    durationHours > 0 &&
    (Boolean(hourlyDataParam || timeSlotsParam) || Boolean(startTimeParam && endTimeParam));

  // State
  const [startDate, setStartDate] = useState<Date | undefined>(
    parseRentalDate(startDateParam)
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    parseRentalDate(endDateParam)
  );
  const [startTime, setStartTime] = useState<string | undefined>(startTimeParam || undefined);
  const [endTime, setEndTime] = useState<string | undefined>(endTimeParam || undefined);
  const [referralCode, setReferralCode] = useState<string>('');
  const [referralValid, setReferralValid] = useState<boolean>(false);
  const [showDateModal, setShowDateModal] = useState(false);
  /** Contained three-step checkout. Only the active step body is rendered.
   *  A restored draft resumes no further than Details; payment is re-entered
   *  through the server-checked submit. */
  const [step, setStep] = useState(() => Math.min(restoredDraft?.step ?? 1, 2));
  const [furthestStep, setFurthestStep] = useState(() => Math.min(restoredDraft?.furthestStep ?? 1, 2));
  /** Drop-off tracking: which step the renter reached / left from. */
  const { markCompleted } = useCheckoutFunnel({ flow: 'rental', step, listingId });
  const completedRef = useRef(false);
  const goToStep = (next: number) => {
    // Milestones are recorded when the renter moves forward past a step.
    if (next > step) {
      if (step === 1) trackRentalCheckout('delivery_selected', { listingId, step, fulfillment: fulfillmentSelected });
      if (step === 2) {
        trackRentalCheckout('booking_details_completed', { listingId, step });
        trackRentalCheckout('agreements_completed', { listingId, step });
      }
      if (next === 3) trackRentalCheckout('review_reached', { listingId, step: next });
    }
    // Going back to edit invalidates a prepared (unpaid) terms record.
    if (next < 3 && !paymentTarget) termsGate.reset();
    setStep(next);
    setFurthestStep((prev) => Math.max(prev, next));
  };
  const activeStep = RENTAL_STEPS[step - 1];
  const [fulfillmentSelected, setFulfillmentSelected] = useState<FulfillmentSelection>(restoredDraft?.fulfillment ?? 'pickup');
  const [deliveryAddress, setDeliveryAddress] = useState(restoredDraft?.deliveryAddress ?? '');
  const [message, setMessage] = useState(restoredDraft?.message ?? '');
  const [userInfo, setUserInfo] = useState<BookingUserInfo | null>(null);
  const [editingContact, setEditingContact] = useState(false);
  const [contactStepDone, setContactStepDone] = useState(false);
  const [detailsSection, setDetailsSection] = useState<RentalDetailsSection>('contact');
  const [isSubmitting, setIsSubmitting] = useState(false);
  /** Transaction agreements for this booking. Never pre-ticked. */
  const rentalAgreement = useLegalDocument(DOCUMENT_TYPES.RENTAL_TRANSACTION_TERMS);
  const privacyDocument = useLegalDocument(DOCUMENT_TYPES.CHECKOUT_PRIVACY_ELECTRONIC_CONSENT);
  const [rentalAgreementAccepted, setRentalAgreementAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const legalAccepted = rentalAgreementAccepted && privacyAccepted;

  const [paymentTarget, setPaymentTarget] = useState<{ bookingId: string; returnUrl: string } | null>(null);
  /** Guards against creating a second booking_request row if the buyer
   *  closes the payment panel and hits the submit button again. */
  const createdBookingIdRef = useRef<string | null>(restoredDraft?.bookingId ?? null);
  /** Sent as booking_requests.client_request_key: one booking per checkout. */
  const requestKeyRef = useRef<string>(restoredDraft?.requestKey ?? newRequestKey());
  useEffect(() => {
    requestKeyRef.current = restoredDraft?.requestKey ?? newRequestKey();
    createdBookingIdRef.current = restoredDraft?.bookingId ?? null;
  }, [restoredDraft]);
  const submitLockRef = useRef(false);
  const agreementLockRef = useRef(false);
  const uploadedDocumentsRef = useRef(new Set<StagedDocument>());
  /** Where /auth should send the buyer back to — the rental flow, never /checkout. */
  const bookingReturnPath = `${checkoutBasePath}/${listingId ?? ''}${
    searchParams.toString() ? `?${searchParams.toString()}` : ''
  }`;
  const confirmationUrl = (id: string) =>
    `${window.location.origin}/dashboard/bookings/${id}?step=payment`;
  const [stagedDocuments, setStagedDocuments] = useState<StagedDocument[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Business info state for food-related categories
  const [businessInfo, setBusinessInfo] = useState<BusinessInfoData | null>(null);
  const [businessInfoDone, setBusinessInfoDone] = useState(false);
  const [docsStepDone, setDocsStepDone] = useState(false);
  const [disclosureDone, setDisclosureDone] = useState(false);
  /** What the disclosure step recorded server-side, surfaced on review. */
  const [disclosureRecord, setDisclosureRecord] = useState<{
    attestedAt: string | null;
    documentVersion: string | null;
    identityStatus: string | null;
    insuranceAnswer: 'yes' | 'no' | 'unsure' | null;
  } | null>(null);

  // Slot selection state for vendor spaces
  const [selectedSlot, setSelectedSlot] = useState<number | null>(() => parseRentalSlot(searchParams.get('slot')));
  const [selectedSlotName, setSelectedSlotName] = useState<string | null>(null);
  useEffect(() => {
    const slot = parseRentalSlot(searchParams.get('slot'));
    const max = Number((listing as any)?.total_slots ?? 1);
    setSelectedSlot(slot && slot <= max ? slot : null);
    setSelectedSlotName(slot && slot <= max ? ((listing as any)?.slot_names?.[slot - 1] || `Spot ${slot}`) : null);
    setStartDate(parseRentalDate(searchParams.get('start')));
    setEndDate(parseRentalDate(searchParams.get('end')));
  }, [searchParams, listing]);

  const isMobileAsset = listing?.category === 'food_truck' || listing?.category === 'food_trailer';
  /** Host-provided towing/handoff columns (may be absent on older listings). */
  const towingFields = useMemo(() => {
    const l = (listing ?? {}) as Record<string, unknown>;
    const s = (k: string) => (typeof l[k] === 'string' ? (l[k] as string) : null);
    return {
      hitch_ball_size: s('hitch_ball_size'),
      coupler_type: s('coupler_type'),
      trailer_plug_type: s('trailer_plug_type'),
      renter_provides_tow_vehicle:
        typeof l.renter_provides_tow_vehicle === 'boolean' ? (l.renter_provides_tow_vehicle as boolean) : null,
      tow_vehicle_requirement: s('tow_vehicle_requirement'),
      return_instructions: s('return_instructions'),
    };
  }, [listing]);
  const isStaticLocation = listing?.category === 'ghost_kitchen' || listing?.category === 'vendor_lot' || listing?.category === 'vendor_space';
  // Categories that require business info (food-related)
  const requiresBusinessInfo = ['food_truck', 'food_trailer', 'ghost_kitchen'].includes(listing?.category || '');
  // Categories that support multiple slots/spaces
  const supportsMultipleSlots = ['vendor_lot', 'vendor_space', 'ghost_kitchen', 'food_truck', 'food_trailer'].includes(listing?.category || '');
  const hasMultipleSlots = supportsMultipleSlots && ((listing as any)?.total_slots ?? 1) > 1;
  const supportsFulfillmentChoice = isMobileAsset && listing?.fulfillment_type === 'both';

  // Set initial fulfillment based on listing
  useEffect(() => {
    if (listing) {
      if (isStaticLocation) {
        setFulfillmentSelected('on_site');
      } else if (listing.fulfillment_type === 'both' && restoredDraft?.fulfillment && restoredDraft.fulfillment !== 'on_site') {
        // Keep the renter's restored pickup/delivery choice.
        setFulfillmentSelected(restoredDraft.fulfillment);
      } else if (listing.fulfillment_type === 'delivery') {
        setFulfillmentSelected('delivery');
      } else {
        setFulfillmentSelected('pickup');
      }
    }
  }, [listing, isStaticLocation, restoredDraft]);

  // Calculate pricing - supports both hourly and daily
  // Inclusive day counting: same start/end = 1 day
  const rentalDays = startDate && endDate ? differenceInDays(endDate, startDate) + 1 : 0;

  /** Shared period quote (weekly/monthly bundling), also used for the summary line. */
  const rentalQuote = useMemo(
    () =>
      listing && rentalDays > 0
        ? quoteRentalPeriod(rentalDays, {
            price_daily: listing.price_daily,
            price_weekly: listing.price_weekly,
            price_monthly: (listing as { price_monthly?: number | null }).price_monthly,
          })
        : null,
    [listing, rentalDays],
  );

  const calculateBasePrice = () => {
    // For hourly bookings, use hourly rate
    if (isHourlyBooking && (listing as any)?.price_hourly && durationHours > 0) {
      return durationHours * (listing as any).price_hourly;
    }

    // For daily bookings — same shared engine the listing-detail widget uses,
    // so the total never changes between the calendar and this page. Handles
    // weekly/monthly-only listings that have no daily rate at all.
    return rentalQuote?.subtotal ?? 0;
  };

  const basePrice = calculateBasePrice();
  const currentDeliveryFee = fulfillmentSelected === 'delivery' && listing?.delivery_fee ? listing.delivery_fee : 0;
  const fees = calculateRentalFees(basePrice, currentDeliveryFee);
  const depositAmount = (listing as any)?.deposit_amount || null;

  // Estimated sales tax — server-computed from the state sales-tax table. The
  // authoritative amount is re-locked at order creation in
  // `square-rental-payment`; this is only so the renter sees the real total
  // before paying.
  const [taxEstimate, setTaxEstimate] = useState<{ tax_cents: number; rate_pct: number; label: string; exempt?: boolean } | null>(null);
  // Bumped after the renter saves or withdraws a tax-exemption certificate.
  const [taxRefresh, setTaxRefresh] = useState(0);
  // Quote lifecycle, so the summary can show an explicit tax row
  // ("calculating…" / "calculated at payment") instead of silently omitting
  // tax while the estimate is pending or unavailable.
  const [taxState, setTaxState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  useEffect(() => {
    if (!listing?.id || !fees.customerTotal) { setTaxEstimate(null); setTaxState('idle'); return; }
    const controller = new AbortController();
    setTaxState('loading');
    const t = setTimeout(() => {
      // Times out after 8s and refreshes an expired session once, so the
      // summary never sits on "Calculating…" and signed-in renters get the
      // same estimate as guests.
      invokeEdge<{ tax_cents: number; rate_pct: number; label: string; exempt?: boolean }>('tax-quote', {
          body: {
            kind: 'rental',
            listing_id: listing.id,
            total_cents: Math.round(fees.customerTotal * 100),
          },
        }, { timeoutMs: 8000 })
        .then(({ data, error }) => {
          if (controller.signal.aborted) return;
          if (!error && data) {
            setTaxEstimate(data);
            setTaxState('ready');
          } else {
            setTaxEstimate(null);
            setTaxState('error');
          }
        })
        .catch(() => {
          // Estimate is cosmetic; the server re-computes authoritatively.
          if (!controller.signal.aborted) {
            setTaxEstimate(null);
            setTaxState('error');
          }
        });
    }, 350);
    return () => { clearTimeout(t); controller.abort(); };
  }, [listing?.id, fees.customerTotal, taxRefresh]);

  const taxAmount = (taxEstimate?.tax_cents ?? 0) / 100;
  // The refundable security deposit is charged today alongside the rental and
  // held by the platform; it is refunded (minus any damages/fees) after the
  // rental ends, so it is part of today's charge.
  const [partnerQuote, setPartnerQuote] = useState<{ amountCents: number; creditCents: number; partnerName: string | null; code?: string | null } | null>(null);
  const partnerCredit = partnerQuote && partnerQuote.creditCents > 0 ? partnerQuote : null;
  // With a Campus Partner credit the total shown is the server's exact charge.
  const totalChargedToday = partnerCredit
    ? partnerCredit.amountCents / 100
    : fees.customerTotal + taxAmount + (depositAmount ?? 0);

  // Always-visible tax row for the payment summary: real amount when
  // quoted, an explicit placeholder while calculating or when the estimate
  // is unavailable (the server still adds tax authoritatively at payment).
  const taxSummaryLine: OrderSummaryLine | null = taxEstimate?.exempt
    ? { label: taxEstimate.label, amount: 0, valueLabel: formatCurrency(0) }
    : taxAmount > 0
    ? { label: taxEstimate?.label || 'Estimated sales tax', amount: taxAmount }
    : taxState === 'loading'
      ? { label: 'Estimated sales tax', amount: 0, muted: true, valueLabel: 'Calculating…' }
      : taxState === 'error'
        ? { label: 'Sales tax', amount: 0, muted: true, valueLabel: 'Calculated at payment' }
        : null;

  /** Human rate line for the review breakdown (never invents a rate). */
  const reviewRateLabel = isHourlyBooking && (listing as any)?.price_hourly
    ? `${formatCurrency((listing as any).price_hourly)} × ${durationHours} hour${durationHours === 1 ? '' : 's'}`
    : rentalQuote?.breakdown
      ? rentalQuote.breakdown
      : rentalDays > 0 && listing?.price_daily
        ? `${formatCurrency(listing.price_daily)} × ${rentalDays} day${rentalDays > 1 ? 's' : ''}`
        : 'Rental subtotal';

  /** Explicit host-provided handoff facts only — no assumptions. */
  const reviewHandoffFacts = [
    towingFields.hitch_ball_size && { label: 'Hitch ball size', value: towingFields.hitch_ball_size },
    towingFields.coupler_type && { label: 'Coupler type', value: towingFields.coupler_type },
    towingFields.trailer_plug_type && { label: 'Trailer plug', value: towingFields.trailer_plug_type },
    towingFields.renter_provides_tow_vehicle !== null && {
      label: 'Tow vehicle',
      value: towingFields.renter_provides_tow_vehicle ? 'You provide it' : 'Host provides it',
    },
    towingFields.tow_vehicle_requirement && {
      label: 'Tow requirement',
      value: towingFields.tow_vehicle_requirement,
    },
    towingFields.return_instructions && { label: 'Return', value: towingFields.return_instructions },
  ].filter(Boolean) as Array<{ label: string; value: string }>;

  // Each contained Details section must be complete before payment is available.
  const isStepContactComplete = contactStepDone && !editingContact && validRentalContact(userInfo);
  const isBusinessInfoComplete = !requiresBusinessInfo || Boolean(
    businessInfo?.licenseType &&
    (businessInfo.licenseType !== 'other' || businessInfo.licenseTypeOther) &&
    businessInfo.employeeCount &&
    businessInfo.intendedUse?.trim() &&
    businessInfo.cuisineType?.trim()
  );
  const isStepBusinessInfoComplete = isBusinessInfoComplete && (!requiresBusinessInfo || businessInfoDone);
  // Documents step is complete when all required docs are staged OR docs are on file
  const allDocsStaged = !hasRequiredDocs || docsOnFile || preBookingBlockers.every(req =>
    stagedDocuments.some(doc => doc.documentType === req.document_type)
  );
  const isStepDocsComplete = !requirementsLoading && !requirementsError && (preBookingBlockers.length === 0 || (docsStepDone && allDocsStaged));
  const isFulfillmentComplete = Boolean(userInfo?.agreedToTerms) &&
    (fulfillmentSelected !== 'delivery' || Boolean(deliveryAddress.trim()));
  const isStepFulfillmentComplete = isFulfillmentComplete;
  // The server records the attestation; this only tracks that the step was passed.
  const isStepDisclosureComplete = disclosureDone && !!disclosureRecord?.attestedAt && !!disclosureRecord?.documentVersion;
  const detailsSections: RentalDetailsSectionState[] = [
    { id: 'contact', label: 'Contact', complete: isStepContactComplete && !editingContact },
    ...(requiresBusinessInfo ? [{ id: 'business' as const, label: 'Business', complete: !!isStepBusinessInfoComplete }] : []),
    ...(hasRequiredDocs || requirementsLoading || requirementsError ? [{ id: 'documents' as const, label: 'Documents', complete: docsStepDone && isStepDocsComplete }] : []),
    { id: 'verification', label: 'Verification', complete: isStepDisclosureComplete },
    { id: 'agreement', label: 'Agreement', complete: legalAccepted },
  ];
  const advanceDetails = () => {
    const index = detailsSections.findIndex(section => section.id === detailsSection);
    setDetailsSection(detailsSections[Math.min(index + 1, detailsSections.length - 1)].id);
  };
  const backFromDetails = () => {
    const index = detailsSections.findIndex(section => section.id === detailsSection);
    if (index > 0) setDetailsSection(detailsSections[index - 1].id);
    else goToStep(1);
  };
  useEffect(() => {
    if (detailsSection === 'documents' && !requirementsLoading && !requirementsError && !hasRequiredDocs) {
      setDetailsSection('verification');
    }
  }, [detailsSection, requirementsLoading, requirementsError, hasRequiredDocs]);

  const canSubmit = rentalSubmitAllowed({
    contact: isStepContactComplete && !hostIdentityLoading, business: !!isStepBusinessInfoComplete,
    documents: isStepDocsComplete, disclosure: isStepDisclosureComplete,
    fulfillment: fulfillmentSelected, deliveryAddress, slotRequired: hasMultipleSlots,
    slot: selectedSlot, legal: legalAccepted, dates: isValidRentalDateRange(startDate, endDate) && (!hourlyInputRequested || isHourlyBooking),
    selfBooking: !!user && user.id === listing?.host_id,
  });

  const nextIncompleteReason = hourlyInputRequested && !isHourlyBooking ? 'Choose valid rental hours for your dates.' : !isStepContactComplete
    ? 'Add your contact details above to continue.'
    : !isStepBusinessInfoComplete
      ? 'Finish your business details above to continue.'
      : !isStepDocsComplete
        ? 'Upload the required documents above to continue.'
        : !isStepFulfillmentComplete
          ? 'Complete pickup/delivery details above to continue.'
          : !isStepDisclosureComplete
            ? 'Review and accept the terms above to continue.'
            : null;

  const handleDatesSelected = (start: Date, end: Date) => {
    if (!isValidRentalDateRange(start, end)) return;
    if (startDate?.getTime() === start.getTime() && endDate?.getTime() === end.getTime()) return;
    trackRentalCheckout('dates_selected', { listingId, step });
    setPaymentTarget(null);
    setRentalAgreementAccepted(false);
    setPrivacyAccepted(false);
    setStartDate(start);
    setEndDate(end);
    // Preserve compatible hourly selections; discard hours outside the new dates
    setStartTime(undefined);
    setEndTime(undefined);

    // Update URL
    const params = new URLSearchParams(searchParams);
    ['startTime', 'endTime', 'hours', 'hourlyData', 'timeSlots'].forEach((key) => params.delete(key));
    const compatibleHours = Object.entries(hourlySelections).filter(([date]) =>
      date >= format(start, 'yyyy-MM-dd') && date <= format(end, 'yyyy-MM-dd'));
    if (compatibleHours.length) {
      params.set('hourlyData', compatibleHours.map(([date, slots]) => `${date}:${[...slots].sort().join(',')}`).join('|'));
      params.set('hours', String(compatibleHours.reduce((sum, [, slots]) => sum + slots.length, 0)));
    }
    params.set('start', format(start, 'yyyy-MM-dd'));
    params.set('end', format(end, 'yyyy-MM-dd'));
    navigate(`${checkoutBasePath}/${listingId}?${params.toString()}`, { replace: true });
  };

  const termsGate = useTermsGate();
  const selectionKey = JSON.stringify([startDate?.getTime(), endDate?.getTime(), selectedSlot,
    fulfillmentSelected, deliveryAddress, businessInfo, userInfo, stagedDocuments.map(d => [d.documentType, d.file.name, d.file.size]),
    rentalAgreement.data?.content_hash, privacyDocument.data?.content_hash]);
  const previousSelection = useRef(selectionKey);
  useEffect(() => {
    if (previousSelection.current !== selectionKey) {
      previousSelection.current = selectionKey;
      setRentalAgreementAccepted(false); setPrivacyAccepted(false); setPaymentTarget(null);
    }
  }, [selectionKey]);


  // Save progress for this selection (never agreements, never payment data).
  useEffect(() => {
    if (!listingId || completedRef.current) return;
    saveRentalDraft(draftKey, {
      step,
      furthestStep,
      fulfillment: fulfillmentSelected,
      deliveryAddress,
      message,
      requestKey: requestKeyRef.current,
      bookingId: createdBookingIdRef.current,
    });
  }, [draftKey, listingId, step, furthestStep, fulfillmentSelected, deliveryAddress, message, paymentTarget]);

  // A booking already exists for this checkout: resume at payment, or open
  // the booking if it was already paid or submitted as a request.
  useEffect(() => {
    const restoredId = restoredDraft?.bookingId;
    if (!restoredId || !user) return;
    let cancelled = false;
    void supabase.from('booking_requests')
      .select('id, status, payment_status, is_instant_book, shopper_id')
      .eq('id', restoredId).eq('shopper_id', user.id).maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        if (!data || data.status === 'cancelled' || data.status === 'declined') {
          createdBookingIdRef.current = null;
          return;
        }
        if (data.payment_status === 'paid' || !data.is_instant_book) {
          clearRentalDraft(draftKey);
          navigate(`/dashboard/bookings/${data.id}`, { replace: true });
          return;
        }
        setPaymentTarget({ bookingId: data.id, returnUrl: confirmationUrl(data.id) });
        setStep(3);
        setFurthestStep(3);
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restoredDraft?.bookingId, user?.id]);

  useEffect(() => {
    if (listing?.id) trackRentalCheckout('booking_started', { listingId: listing.id, flow: instantConfirm ? 'instant' : 'request' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listing?.id]);

  useEffect(() => {
    const onHide = () => {
      if (completedRef.current || !listingId) return;
      trackRentalCheckout('booking_abandoned', { listingId, bookingId: createdBookingIdRef.current, step });
    };
    window.addEventListener('pagehide', onHide);
    return () => window.removeEventListener('pagehide', onHide);
  }, [listingId, step]);

  // Reaching the review step saves a recovery draft so an abandoned checkout
  // gets a follow-up email (send-booking-abandonment-emails sweep).
  useEffect(() => {
    if (step < 3 || completedRef.current) return;
    if (!user?.id || !user?.email || !listingId || !userInfo) return;
    const params = new URLSearchParams();
    if (startDate) params.set('start', format(startDate, 'yyyy-MM-dd'));
    if (endDate) params.set('end', format(endDate, 'yyyy-MM-dd'));
    const qs = params.toString();
    void saveBookingDraftForRecovery({
      userId: user.id,
      listingId,
      email: user.email,
      startDate: startDate ? format(startDate, 'yyyy-MM-dd') : null,
      endDate: endDate ? format(endDate, 'yyyy-MM-dd') : null,
      totalPrice: fees.customerTotal || null,
      resumePath: `${checkoutBasePath}/${listingId}${qs ? `?${qs}` : ''}`,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, user?.id, user?.email, listingId, userInfo, startDate, endDate, fees.customerTotal]);

  /** Booking is paid (server-verified) or the request was sent. */
  const completeCheckout = (bookingId: string, flow: 'instant' | 'request') => {
    completedRef.current = true;
    markCompleted();
    trackRentalCheckout('booking_completed', { listingId, bookingId, flow, step: 3 });
    if (user?.id && listingId) void markBookingDraftCompleted(user.id, listingId);
    clearRentalDraft(draftKey);
    navigate(flow === 'instant' ? `/dashboard/bookings/${bookingId}?confirmed=1` : `/dashboard/bookings/${bookingId}`);
  };

  const buildCurrentTerms = () => {
    if (!listing || !listingId || !startDate || !endDate) return null;
    return buildTerms({
      listing: {
        id: listingId,
        title: listing.title,
        host_id: listing.host_id,
        cover_image_url: listing.cover_image_url ?? null,
        mode: 'rent',
        category: listing.category ?? null,
        cancellation_policy: (listing as { cancellation_policy?: string | null }).cancellation_policy ?? null,
        rules: (listing as { rules?: string | null }).rules ?? null,
        city: listing.city ?? null,
        state: listing.state ?? null,
        price_daily: listing.price_daily ?? null,
        price_weekly: listing.price_weekly ?? null,
        price_hourly: (listing as { price_hourly?: number | null }).price_hourly ?? null,
        security_deposit: listing.deposit_amount ?? null,
        accept_paypal_checkout: listing.accept_paypal_checkout ?? true,
      },
      selection: {
        mode: 'rent',
        paymentMethod: 'card_checkout',
        basePriceDollars: fees.subtotal - currentDeliveryFee,
        deliveryFeeDollars: currentDeliveryFee,
        depositDollars: depositAmount,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
        startTime: isHourlyBooking ? (startTime ?? null) : null,
        endTime: isHourlyBooking ? (endTime ?? null) : null,
        fulfillmentType: fulfillmentSelected,
        slotNumber: hasMultipleSlots && selectedSlot ? selectedSlot : null,
      },
      buyer: {
        id: user?.id ?? null,
        email: user?.email ?? null,
        name: userInfo ? `${userInfo.firstName} ${userInfo.lastName}`.trim() || null : null,
      },
    });
  };

  const handleSubmit = async () => {
    if (agreementLockRef.current || submitLockRef.current || termsGate.preparing) return;
    if (!canSubmit) {
      toast({ title: 'Complete your booking details', description: nextIncompleteReason || 'Wait for payment availability to be confirmed.', variant: 'destructive' });
      return;
    }
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    if (!startDate || !endDate || !isValidRentalDateRange(startDate, endDate) || !userInfo || !listing) {
      toast({ title: 'Missing information', description: 'Please complete all required fields.', variant: 'destructive' });
      return;
    }
    if (user.id === listing.host_id) {
      toast({ title: 'Cannot book your own listing', description: 'You cannot rent your own listing.', variant: 'destructive' });
      return;
    }
    if (!rentalAgreementAccepted || !privacyAccepted) {
      toast({
        title: 'Agreements required',
        description: 'Please accept both agreements before continuing.',
        variant: 'destructive',
      });
      return;
    }
    const t = buildCurrentTerms();
    if (!t) return;
    // Both consents are persisted server-side before the booking is created.
    agreementLockRef.current = true;
    try {
      await recordCheckoutAgreements({
        mode: 'rental',
        trigger: instantConfirm ? CONSENT_TRIGGERS.INSTANT_BOOK : CONSENT_TRIGGERS.RENTAL_REQUEST,
        relatedIds: { listing_id: listing.id },
        hashes: {
          agreement: rentalAgreement.data?.content_hash ?? null,
          privacy: privacyDocument.data?.content_hash ?? null,
        },
      });
      await termsGate.prepare(t);
    } catch (error) {
      toast({
        title: 'Could not record your acceptance',
        description: error instanceof Error ? error.message : 'Please try again.',
        variant: 'destructive',
      });
      return;
    } finally {
      agreementLockRef.current = false;
    }
  };

  /** Details -> Payment: prepare the final record right away so the renter
   *  lands on it instead of pressing a second confirm button. */
  const continueToPayment = () => {
    goToStep(3);
    if (user && canSubmit && legalAccepted && !paymentTarget && !termsGate.open) void handleSubmit();
  };

  const runSubmit = async () => {
    if (submitLockRef.current) return;
    if (!canSubmit || !legalAccepted) {
      toast({ title: 'Review your booking', description: nextIncompleteReason || 'Confirm your agreements and payment availability before continuing.', variant: 'destructive' });
      return;
    }
    if (!user) {
      // Show inline auth modal instead of redirecting
      setShowAuthModal(true);
      return;
    }

    if (!startDate || !endDate || !isValidRentalDateRange(startDate, endDate) || !userInfo || !listing) {
      toast({
        title: 'Missing information',
        description: 'Please complete all required fields.',
        variant: 'destructive',
      });
      return;
    }

    // Prevent owners from booking their own listings
    if (user.id === listing.host_id) {
      toast({
        title: 'Cannot book your own listing',
        description: 'You cannot rent your own listing.',
        variant: 'destructive',
      });
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      // Convert hourlySelections map to array format for storage
      const hourlySlots = isHourlyBooking && Object.keys(hourlySelections).length > 0
        ? Object.entries(hourlySelections).map(([date, slots]) => ({
            date,
            slots: [...slots].sort(),
          }))
        : null;

      const bookingData = {
        listing_id: listingId,
        host_id: listing.host_id,
        shopper_id: user.id,
        start_date: format(startDate, 'yyyy-MM-dd'),
        end_date: format(endDate, 'yyyy-MM-dd'),
        message: message.trim() || null,
        total_price: fees.customerTotal,
        fulfillment_selected: fulfillmentSelected,
        is_instant_book: instantConfirm,
        renter_snapshot: { first_name: userInfo.firstName.trim(), last_name: userInfo.lastName.trim(),
          email: user.email, phone_number: userInfo.phoneNumber.trim(), address1: userInfo.address1.trim(),
          address2: userInfo.address2?.trim() || '', city: userInfo.city.trim(), state: userInfo.state.trim(), zip_code: userInfo.zipCode.trim() },
        deposit_amount: depositAmount,
        // Hourly booking fields
        is_hourly_booking: isHourlyBooking,
        start_time: isHourlyBooking ? (startTime ?? null) : null,
        end_time: isHourlyBooking ? (endTime ?? null) : null,
        duration_hours: isHourlyBooking ? durationHours : null,
        // Multi-day hourly slots stored as JSON
        hourly_slots: hourlySlots,
        // Slot selection for vendor spaces
        slot_number: hasMultipleSlots && selectedSlot ? selectedSlot : null,
        slot_name: hasMultipleSlots && selectedSlotName ? selectedSlotName : null,
        // Business info for food-related categories (cast to Json for Supabase)
        business_info: requiresBusinessInfo && businessInfo ? (businessInfo as unknown as Record<string, unknown>) : null,
        ...(fulfillmentSelected === 'delivery' && {
          delivery_address: deliveryAddress.trim(),
          delivery_fee_snapshot: listing.delivery_fee || null,
        }),
      };

      let bookingId = createdBookingIdRef.current;
      if (bookingId) {
        // Financial fields are derived by the database after validating edits.
        const { total_price: _total, delivery_fee_snapshot: _deliveryFee, deposit_amount: _deposit, ...editableBooking } = bookingData;
        const { error: syncError } = await supabase.from('booking_requests')
          .update({
            ...(editableBooking as any),
            delivery_address: fulfillmentSelected === 'delivery' ? deliveryAddress.trim() : null,
          })
          .eq('id', bookingId).eq('shopper_id', user.id)
          .neq('payment_status', 'paid').select('id').single();
        if (syncError) throw syncError;
      } else {
        const keyed = { ...bookingData, client_request_key: requestKeyRef.current };
        let { data: bookingResult, error: bookingError } = await supabase
          .from('booking_requests').insert(keyed as never).select('id').single();
        if (bookingError?.code === '23505' && /client_request_key/.test(bookingError.message ?? '')) {
          // This checkout already created its booking (double submit, refresh).
          // client_request_key isn't in the generated types until they're regenerated.
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ({ data: bookingResult, error: bookingError } = await (supabase.from('booking_requests') as any)
            .select('id').eq('shopper_id', user.id).eq('client_request_key', requestKeyRef.current).single());
        } else if (bookingError?.code === 'PGRST204' && /client_request_key/.test(bookingError.message ?? '')) {
          // Database not migrated yet: fall back to the in-memory guard.
          ({ data: bookingResult, error: bookingError } = await supabase
            .from('booking_requests').insert(bookingData as any).select('id').single());
        }
        if (bookingError || !bookingResult) throw bookingError ?? new Error('Booking could not be saved.');
        bookingId = bookingResult.id;
        createdBookingIdRef.current = bookingId;
      }

      // Stop before payment on upload failure. Retry the same booking and skip
      // documents already recorded successfully during this checkout session.
      for (const stagedDoc of stagedDocuments.filter(doc => requiredDocs?.some(req => req.document_type === doc.documentType))) {
        if (uploadedDocumentsRef.current.has(stagedDoc)) continue;
        const fileExt = stagedDoc.file.name.split('.').pop();
        const filePath = `${bookingId}/${stagedDoc.documentType}_${crypto.randomUUID()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('booking-documents')
          .upload(filePath, stagedDoc.file, { cacheControl: '3600', upsert: false });
        if (uploadError) throw new Error('A required document could not be uploaded. Please try again before paying.');
        const { data: urlData } = supabase.storage.from('booking-documents').getPublicUrl(filePath);
        const { error: documentError } = await supabase.from('booking_documents').insert({
          booking_id: bookingId!, document_type: stagedDoc.documentType,
          file_url: urlData.publicUrl, file_name: stagedDoc.file.name, status: 'pending',
        });
        if (documentError) throw new Error('Your document could not be saved. Please retry before paying.');
        uploadedDocumentsRef.current.add(stagedDoc);
        supabase.functions.invoke('send-document-notification', {
          body: { booking_id: bookingId, document_type: stagedDoc.documentType, event_type: 'uploaded' },
        }).catch(console.error);
      }

      // Availability is enforced by the database trigger on booking insert, so
      // reaching this point means the slot is still held for this guest.


      if (instantConfirm) {
        setPaymentTarget({ bookingId: bookingId!, returnUrl: confirmationUrl(bookingId!) });
      } else {
        const { error: notificationError } = await supabase.functions.invoke('send-booking-notification', {
          body: { booking_id: bookingId, event_type: 'submitted' },
        });
        if (notificationError) throw notificationError;
        completeCheckout(bookingId!, 'request');
      }

      // Fire tracking calls asynchronously so they never block the payment panel.
      const formType = instantConfirm ? 'instant_book' : 'booking_request';
      setTimeout(() => {
        trackFormSubmitConversion({ form_type: formType, listing_id: listingId });
        trackRequestSubmitted(listingId || '', instantConfirm);
      }, 0);

      // Request-submitted notices belong to the request flow above. Paid
      // booking notices are emitted only after server-verified capture.
      setIsSubmitting(false);
      return;

    } catch (error) {
      console.error('Error submitting booking:', error);
      const parsed = await parseEdgeError(error);
      const copy = checkoutErrorCopy(parsed);
      toast({
        title: copy.title,
        description: copy.description,
        variant: 'destructive',
      });
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
      termsGate.reset();
    }
  };

  if (isLoading) {
    return (
      <Frame>
        <div className="flex-1 flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-foreground" />
        </div>
      </Frame>
    );
  }

  if (error || !listing) {
    return (
      <Frame>
        <div className="flex-1 container py-16 text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Listing not found</h1>
          <Button asChild>
            <Link to="/search">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Search
            </Link>
          </Button>
        </div>
      </Frame>
    );
  }

  // For vendor spaces with multiple slots, require slot selection before dates
  if (hasMultipleSlots && !selectedSlot) {
    return (
      <Frame>
        <main className="flex-1 container py-8 max-w-2xl">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="mb-6 text-muted-foreground hover:text-foreground"
          >
            <Link to={`/listing/${listingId}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to listing
            </Link>
          </Button>

          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-2">Select your space</h1>
            <p className="text-muted-foreground">Choose which space or station you'd like to book, then select your dates</p>
          </div>

          {/* Listing preview */}
          <div className="flex gap-4 p-4 bg-card border border-border rounded-xl mb-6">
            <img
              src={listing.cover_image_url || listing.image_urls?.[0] || '/placeholder.svg'}
              alt={listing.title}
              className="w-20 h-16 object-cover rounded-lg"
            />
            <div>
              <h3 className="font-semibold text-foreground text-sm line-clamp-1">{listing.title}</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {(listing as any).total_slots || 1} spaces available
              </p>
            </div>
          </div>

          {/* Slot selector - no dates required yet */}
          <div className="bg-card border border-border rounded-xl p-6">
            <Label className="text-sm font-medium flex items-center gap-2 mb-4">
              <MapPin className="h-4 w-4 text-primary" />
              Available Spaces
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: (listing as any).total_slots || 1 }, (_, i) => {
                const slotNumber = i + 1;
                const slotNames = (listing as any).slot_names as string[] | null;
                const slotName = slotNames && slotNames[i] ? slotNames[i] : `Spot ${slotNumber}`;
                const isSelected = selectedSlot === slotNumber;

                return (
                  <button
                    key={slotNumber}
                    type="button"
                    onClick={() => {
                      setSelectedSlot(slotNumber);
                      setSelectedSlotName(slotName);
                      const params = new URLSearchParams(searchParams);
                      params.set('slot', String(slotNumber));
                      navigate(`${checkoutBasePath}/${listingId}?${params}`, { replace: true });
                    }}
                    className={cn(
                      "relative p-4 rounded-xl border-2 transition-all duration-200 text-left group",
                      isSelected
                        ? "glass-premium border-primary shadow-md shadow-primary/10"
                        : "bg-card border-border hover:border-primary/50 hover:shadow-sm"
                    )}
                  >
                    {isSelected && (
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
                    )}
                    <div className="relative z-10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "w-8 h-8 rounded-lg flex items-center justify-center transition-colors",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted group-hover:bg-primary/10 text-foreground group-hover:text-primary"
                          )}
                        >
                          <MapPin className="h-4 w-4" />
                        </div>
                        <span className="text-sm font-medium text-foreground">{slotName}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="h-5 w-5 text-primary" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedSlot && (
            <div className="mt-6 text-center">
              <Button onClick={() => setShowDateModal(true)} size="lg" className="bg-foreground text-background hover:bg-foreground/90 rounded-xl font-semibold">
                <Calendar className="h-4 w-4 mr-2" />
                Continue to Select Dates
              </Button>
            </div>
          )}

          <DateSelectionModal
            open={showDateModal}
            onOpenChange={setShowDateModal}
            listingId={listingId!}
            availableFrom={listing.available_from}
            availableTo={listing.available_to}
            priceDaily={listing.price_daily}
            priceWeekly={listing.price_weekly}
            priceMonthly={listing.price_monthly}
            priceHourly={listing.price_hourly}
            hourlyEnabled={(listing.hourly_enabled || false) || (typeof listing.price_hourly === 'number' && listing.price_hourly > 0)}
            dailyEnabled={listing.daily_enabled !== false}
            onDatesSelected={handleDatesSelected}
            contentClassName="v2-checkout-dialog"
          />
        </main>
      </Frame>
    );
  }

  if (!startDate || !endDate || !isValidRentalDateRange(startDate, endDate)) {
    return (
      <TransactionCheckoutShell
        mode="wizard"
        eyebrow="Vendibook"
        title="Choose your rental dates"
        subtitle="Pick the dates you need and we'll show the rate, fees and anything this listing requires."
        exitHref={`/listing/${listingId}`}
      >
        <CheckoutSection
          title="Dates & rate"
          description="Availability comes straight from this listing's calendar."
        >
          <button type="button" className="v2-btn" onClick={() => setShowDateModal(true)}>
            <Calendar className="h-4 w-4 mr-2" />
            Select dates
          </button>
          <DateSelectionModal
            open={showDateModal}
            onOpenChange={setShowDateModal}
            listingId={listingId!}
            availableFrom={listing.available_from}
            availableTo={listing.available_to}
            priceDaily={listing.price_daily}
            priceWeekly={listing.price_weekly}
            priceMonthly={listing.price_monthly}
            priceHourly={listing.price_hourly}
            hourlyEnabled={(listing.hourly_enabled || false) || (typeof listing.price_hourly === 'number' && listing.price_hourly > 0)}
            dailyEnabled={listing.daily_enabled !== false}
            onDatesSelected={handleDatesSelected}
            contentClassName="v2-checkout-dialog"
          />
        </CheckoutSection>
      </TransactionCheckoutShell>
    );
  }

  const coverImage = listing.cover_image_url || listing.image_urls?.[0] || '/placeholder.svg';
  const listingHref = `/listing/${listingId}`;
  const listingLocation = [listing.city, listing.state].filter(Boolean).join(', ') || null;

  const cancellationPolicyText =
    ((listing as { cancellation_policy?: string | null }).cancellation_policy || '').trim() || null;

  const dateLabel = isHourlyBooking
    ? `${format(startDate, 'MMM d, yyyy')}${startTime && endTime ? ` · ${startTime}–${endTime}` : ''}`
    : `${format(startDate, 'MMM d')} – ${format(endDate, 'MMM d, yyyy')}`;
  const durationLabel = isHourlyBooking
    ? `${durationHours} hour${durationHours === 1 ? '' : 's'}${
        selectedHourlyDays > 0 ? ` across ${selectedHourlyDays} day${selectedHourlyDays === 1 ? '' : 's'}` : ''
      }`
    : `${rentalDays} day${rentalDays > 1 ? 's' : ''}`;

  // Real money lines only — never invented, always derived from the same
  // engine that prices the request server-side.
  const moneyLines: MoneyLine[] = [
    { label: reviewRateLabel, value: formatCurrency(basePrice) },
    ...(currentDeliveryFee > 0 ? [{ label: 'Delivery fee', value: formatCurrency(currentDeliveryFee) }] : []),
    {
      label: 'Vendibook service fee',
      value: formatCurrency(fees.renterFee),
      note: 'Covers payment processing, support and platform costs.',
    },
    ...(taxSummaryLine
      ? [{
          label: taxSummaryLine.label,
          value: taxSummaryLine.valueLabel ?? formatCurrency(taxSummaryLine.amount),
          muted: taxSummaryLine.muted,
        }]
      : []),
    ...(depositAmount
      ? [{
          label: 'Security deposit',
          value: formatCurrency(depositAmount),
          note: 'Charged when you pay and shown in your booking record. Refunds follow the accepted rental terms.',
          muted: true,
        }]
      : []),
    ...(partnerCredit
      ? [{ label: 'Campus Partner credit', value: `-${formatCurrency(partnerCredit.creditCents / 100)}`, note: [partnerCredit.partnerName, partnerCredit.code].filter(Boolean).join(' · ') || undefined, credit: true }]
      : []),
  ];

  const summaryMeta = [
    { label: isHourlyBooking ? 'Scheduled hours' : 'Dates', value: dateLabel },
    { label: 'Duration', value: durationLabel },
    ...(hasMultipleSlots && selectedSlotName ? [{ label: 'Space', value: selectedSlotName }] : []),
    { label: 'Fulfillment', value: fulfillmentSelected === 'delivery' ? 'Delivery' : fulfillmentSelected === 'on_site' ? 'On-site' : 'Pickup' },
  ];

  const rentalStory = (
    <PostPaymentTimeline
      mode="rental"
      fulfillment={fulfillmentSelected === 'delivery' ? 'delivery' : fulfillmentSelected === 'pickup' ? 'pickup' : 'on_site'}
    />
  );

  const railSummary = (
    <ListingCheckoutSummary
      imageUrl={coverImage}
      title={listing.title}
      typeLabel={listing.category ? listing.category.replace('_', ' ') : null}
      location={listingLocation}
      priceLabel={formatCurrency(totalChargedToday)}
      priceNote={instantConfirm ? "Total due at payment" : "Nothing due until approval"}
      meta={summaryMeta}
    >
      <MoneyBreakdown
        lines={moneyLines}
        total={formatCurrency(totalChargedToday)}
        totalLabel={instantConfirm ? "Total due at payment" : "Total after host approval"}
      />
      <TaxExemptButton state={listing.state} onChange={() => setTaxRefresh((n) => n + 1)} className="mt-2" />
      {rentalStory}
    </ListingCheckoutSummary>
  );

  const mobileSummaryCard = (
    <ListingCheckoutSummary
      imageUrl={coverImage}
      title={listing.title}
      location={listingLocation}
      priceLabel={formatCurrency(totalChargedToday)}
      priceNote={instantConfirm ? "Total due at payment" : "Nothing due until approval"}
      meta={[{ label: isHourlyBooking ? 'Hours' : 'Dates', value: dateLabel }]}
    />
  );

  const mobileSummary = (
    <details className="sale-mobile-summary">
      <summary>Show order summary <strong>{formatCurrency(totalChargedToday)}</strong></summary>
      {mobileSummaryCard}
      <MoneyBreakdown lines={moneyLines} total={formatCurrency(totalChargedToday)} totalLabel={instantConfirm ? "Total due at payment" : "Total after host approval"} />
    </details>
  );

  const primaryStickyAction = paymentTarget || termsGate.open ? null : (
    <Button
      className="checkout-primary-action h-12 px-6 rounded-xl font-semibold bg-foreground text-background hover:bg-foreground/90"
      onClick={handleSubmit}
      disabled={isSubmitting || termsGate.preparing || !canSubmit || !legalAccepted}
      title={!canSubmit ? nextIncompleteReason ?? undefined : undefined}
    >
      {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
      {instantConfirm ? 'Confirm & pay' : 'Send booking request'}
    </Button>
  );

  return (
    <div
      className={
        embedded
          ? 'sale-light v2-commerce v2-wizard-embed flex flex-col'
          : 'sale-light v2-commerce min-h-screen flex flex-col bg-background'
      }
    >
      <SEO
        title={`Book ${listing.title} | Vendibook`}
        description={`Complete your booking for ${listing.title}.`}
      />
      <TransactionCheckoutShell
        mode="wizard"
        eyebrow="Vendibook rental"
        title="Checkout"
        subtitle={listing.title}
        exitHref={listingHref}
        exitLabel="Back to listing"
        summary={railSummary}
        mobileSummary={mobileSummary}
        stickyAction={step < 3 ? undefined : (
          <div className="v2-checkout-sticky-inner">
            <div className="v2-checkout-sticky-total">
              <span>Total due today</span>
              <strong>{formatCurrency(totalChargedToday)}</strong>
            </div>
            {primaryStickyAction}
          </div>
        )}
      >
        {!user && (
          <div className="v2-checkout-section" style={{ padding: '16px 20px' }}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">Sign in to complete your booking</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Sign in now so we keep your details when you return — no need to retype anything.
                </p>
              </div>
              <Link to={authPath(bookingReturnPath)} className="v2-btn shrink-0">
                Sign in / Create account
              </Link>
            </div>
          </div>
        )}

        <SaleCheckoutWizard
          steps={RENTAL_STEPS}
          currentStep={step}
          furthestStep={furthestStep}
          title={activeStep.heading}
          description={activeStep.description}
          onStepChange={(next) => next === 3 ? continueToPayment() : goToStep(next)}
          contentKey={step === 2 ? detailsSection : undefined}
          backHref={step === 1 ? listingHref : undefined}
          onBack={step === 2 ? backFromDetails : step > 1 ? () => goToStep(step - 1) : undefined}
          onNext={step === 2 ? (detailsSection === 'agreement' ? continueToPayment : undefined) : step < 3 ? () => goToStep(step + 1) : undefined}
          nextLabel={step === 2 ? 'Continue to payment' : 'Continue'}
          nextDisabled={
            (step === 1 && fulfillmentSelected === 'delivery' && !deliveryAddress.trim()) ||
            (step === 2 && !(isStepContactComplete && !editingContact && isStepBusinessInfoComplete && isStepDocsComplete && isStepDisclosureComplete
              && rentalAgreementAccepted && privacyAccepted))
          }
        >
          {step === 1 ? (
            <OrderReviewStage
              paymentPreview="card"
              imageUrl={coverImage}
              title={listing.title}
              categoryLabel={listing.category ? listing.category.replace(/_/g, ' ') : null}
              
              location={listingLocation}
              specs={[
                { label: isHourlyBooking ? 'Scheduled hours' : 'Dates', value: dateLabel },
                { label: 'Duration', value: durationLabel },
                ...(hasMultipleSlots && selectedSlotName ? [{ label: 'Space', value: selectedSlotName }] : []),
              ]}
              priceLabel={formatCurrency(totalChargedToday)}
              priceNote={instantConfirm ? "Total due at payment" : "Nothing due until approval"}
              fulfillmentLabel={
                fulfillmentSelected === 'delivery'
                  ? 'Host delivery'
                  : fulfillmentSelected === 'on_site'
                    ? 'On-site access'
                    : 'Local pickup'
              }
              fulfillmentDetail={
                fulfillmentSelected === 'delivery'
                  ? 'Delivered to the address you confirm in checkout.'
                  : fulfillmentSelected === 'on_site'
                    ? 'Access details are shared with your booking confirmation.'
                    : 'Collect from the host location.'
              }
              onEditFulfillment={() => document.getElementById('checkout-use')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              moneyLines={moneyLines}
              total={formatCurrency(totalChargedToday)}
              totalLabel={instantConfirm ? "Total due at payment" : "Total after host approval"}
              onContinue={() => goToStep(2)}
              continueLabel="Continue"
              backHref={listingHref}
              hideActions
            >
              <section className="order-review-money">
                <h3>{isHourlyBooking ? 'Scheduled hours' : 'Dates'}</h3>
                {isHourlyBooking ? (
                  <HourlySelectionSummary selections={hourlySelections} variant="compact" />
                ) : (
                  <p className="text-sm text-foreground">{dateLabel} · {durationLabel}</p>
                )}
                <button type="button" className="v2-btn-quiet mt-3" onClick={() => setShowDateModal(true)}>
                  Change dates
                </button>
              </section>
            </OrderReviewStage>
          ) : null}

          {step === 1 && !user && listingId ? (
            <div className="mt-6">
              <GuestCheckoutEmailCapture
                getDraft={() => {
                  const start = startDate ? format(startDate, 'yyyy-MM-dd') : null;
                  const end = endDate ? format(endDate, 'yyyy-MM-dd') : null;
                  const params = new URLSearchParams();
                  if (start) params.set('start', start);
                  if (end) params.set('end', end);
                  const qs = params.toString();
                  return {
                    flow: 'rental',
                    listingId,
                    totalPrice: totalChargedToday || null,
                    startDate: start,
                    endDate: end,
                    resumePath: `${checkoutBasePath}/${listingId}${qs ? `?${qs}` : ''}`,
                  };
                }}
              />
            </div>
          ) : null}

          {step === 1 ? (
            <div id="checkout-use" className="mt-6 space-y-5 scroll-mt-24">
              <h3 className="text-base font-semibold text-foreground">Pickup, delivery or on-site use</h3>
              {supportsFulfillmentChoice && (
                <div>
                  <Label className="text-sm font-medium mb-3 block">Fulfillment method</Label>
                  <RadioGroup
                    value={fulfillmentSelected}
                    onValueChange={(val) => setFulfillmentSelected(val as FulfillmentSelection)}
                    className="space-y-2"
                  >
                    <div className={cn(
                      "flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer",
                      fulfillmentSelected === 'pickup' ? 'border-primary bg-primary/5' : 'border-border'
                    )}>
                      <RadioGroupItem value="pickup" id="checkout-pickup" />
                      <Label htmlFor="checkout-pickup" className="flex-1 cursor-pointer">
                        <span className="font-medium block">Pickup</span>
                        <span className="text-xs text-muted-foreground">Collect from host location</span>
                      </Label>
                    </div>
                    <div className={cn(
                      "flex items-center space-x-3 p-4 rounded-xl border-2 transition-all cursor-pointer",
                      fulfillmentSelected === 'delivery' ? 'border-primary bg-primary/5' : 'border-border'
                    )}>
                      <RadioGroupItem value="delivery" id="checkout-delivery" />
                      <Label htmlFor="checkout-delivery" className="flex-1 cursor-pointer">
                        <span className="font-medium block">Delivery</span>
                        <span className="text-xs text-muted-foreground">Delivered to your location</span>
                      </Label>
                      {listing.delivery_fee ? (
                        <span className="text-sm font-medium text-primary">+${listing.delivery_fee}</span>
                      ) : null}
                    </div>
                  </RadioGroup>
                </div>
              )}

              {(fulfillmentSelected === 'pickup' || isStaticLocation) && (
                <div className="p-4 bg-muted/50 rounded-xl">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        {isStaticLocation ? 'Location' : 'Pickup Location'}
                      </span>
                      <p className="text-sm font-medium text-foreground mt-1">
                        {isStaticLocation
                          ? 'Exact address will be sent after confirmation'
                          : listing.pickup_location_text || 'Address will be provided after confirmation'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {isMobileAsset && fulfillmentSelected === 'pickup' && listingId && (
                <TowingHandoffPanel
                  listingId={listingId}
                  category={listing.category}
                  hitchBallSize={towingFields.hitch_ball_size}
                  couplerType={towingFields.coupler_type}
                  trailerPlugType={towingFields.trailer_plug_type}
                  renterProvidesTowVehicle={towingFields.renter_provides_tow_vehicle}
                  towVehicleRequirement={towingFields.tow_vehicle_requirement}
                  pickupInstructions={listing.pickup_instructions}
                  returnInstructions={towingFields.return_instructions}
                />
              )}

              {fulfillmentSelected === 'delivery' && (
                <div>
                  <Label htmlFor="delivery-addr" className="text-sm font-medium mb-2 block">
                    Delivery address
                  </Label>
                  <AddressAutocomplete
                    id="delivery-addr"
                    placeholder="Enter your full address"
                    value={deliveryAddress}
                    onChange={setDeliveryAddress}
                    className="h-12"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="msg" className="text-sm font-medium mb-2 block">
                  Message to host (optional)
                </Label>
                <Textarea
                  id="msg"
                  placeholder="Tell them about your event or how you'll use this rental..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <RentalDetailsFlow sections={detailsSections} active={detailsSection} onChange={setDetailsSection}>
              {detailsSection === 'contact' && (isStepContactComplete && !editingContact ? (
                <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <div>
                      <span className="font-medium text-emerald-700 dark:text-emerald-300">
                        {userInfo?.firstName} {userInfo?.lastName}
                      </span>
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 block">
                        Contact details saved
                      </span>
                    </div>
                  </div>
                  <button type="button" className="v2-btn-quiet" onClick={() => setEditingContact(true)}>
                    <Pencil aria-hidden /> Edit
                  </button>
                </div>
                <Button type="button" className="w-full" onClick={advanceDetails}>Continue</Button>
                </div>
              ) : (
                <ContactInfoWizard
                  listingId={listingId}
                  initialData={userInfo || undefined}
                  onPartialChange={(partial) => setUserInfo(partial)}
                  onComplete={(info) => {
                    setUserInfo(info);
                    setContactStepDone(true);
                    setEditingContact(false);
                    advanceDetails();
                  }}
                />
              ))}

              {detailsSection === 'business' && requiresBusinessInfo && (
                <div>
                  <BusinessInfoStep
                    businessInfo={businessInfo}
                    onBusinessInfoChange={setBusinessInfo}
                    onComplete={() => { setBusinessInfoDone(true); advanceDetails(); }}
                    disabled={isSubmitting}
                    category={listing.category}
                  />
                </div>
              )}

              {detailsSection === 'documents' && (
                <div>
                  {requirementsLoading ? <p role="status">Loading this host's document requirements…</p> : requirementsError ? (
                    <div role="alert" className="space-y-3">
                      <p>We couldn't load this host's document requirements. Please retry before continuing.</p>
                      <Button type="button" onClick={() => refetchRequirements()}>Retry requirements</Button>
                    </div>
                  ) : <>
                  <p className="text-sm font-semibold text-foreground mt-4 mb-4">Documents selected by this host</p>
                  <BookingDocumentUpload
                    requiredDocs={requiredDocs || []}
                    stagedDocuments={stagedDocuments}
                    onDocumentsChange={setStagedDocuments}
                    onComplete={() => { setDocsStepDone(true); advanceDetails(); }}
                    disabled={isSubmitting}
                    docsOnFile={docsOnFile}
                    onFileExpiresAt={docsOnFileData?.expiresAt}
                    isInstantBook={instantConfirm}
                  />
                  </>}
                </div>
              )}

              {detailsSection === 'verification' && listing.id ? (
                <div>
                  <p className="text-xs text-muted-foreground mb-4">Answer one insurance question and confirm the rental requirements.</p>
                  <RentalVerificationPanel
                    onValidityChange={(valid) => { if (!valid) setDisclosureDone(false); }}
                    listingId={listing.id}
                    disabled={isSubmitting}
                    onInsuranceAnswer={(answer) =>
                      setBusinessInfo((prev) =>
                        prev ? { ...prev, liabilityInsuranceAnswer: answer, hasLiabilityInsurance: answer === 'yes' } : prev,
                      )
                    }
                    onComplete={(state) => {
                      setDisclosureRecord({
                        attestedAt: state.attestedAt,
                        documentVersion: state.documentVersion,
                        identityStatus: state.identityStatus,
                        insuranceAnswer: state.insuranceAnswer,
                      });
                      setDisclosureDone(true);
                      advanceDetails();
                    }}
                  />
                </div>
              ) : null}
              {detailsSection === 'agreement' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <Clock className="h-4 w-4 text-foreground" />
                  <span className="text-sm font-medium text-foreground">Cancellation policy</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {cancellationPolicyText ?? (
                    <>
                      This host hasn't published a custom policy, so Vendibook's standard rental
                      policy applies: cancel an unpaid request without a payment refund; after
                      acceptance, refunds follow the terms you accept at payment.{' '}
                      <Link to={`/listing/${listingId}#terms`} className="underline underline-offset-2">
                        See rental terms
                      </Link>
                    </>
                  )}
                </p>
              </div>

              <CheckoutAgreementCards
                mode="rental"
                combined
                agreement={rentalAgreement}
                privacy={privacyDocument}
                agreementAccepted={rentalAgreementAccepted}
                privacyAccepted={privacyAccepted}
                onAgreementAcceptedChange={setRentalAgreementAccepted}
                onPrivacyAcceptedChange={setPrivacyAccepted}
              />
            </div>
              )}
            </RentalDetailsFlow>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1.5">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-foreground" />
                  <span className="text-sm font-medium text-foreground">How this payment works</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {instantConfirm
                    ? "You pay by card on this page. Your booking is confirmed as soon as the payment is verified, and the full record is saved to your account."
                    : 'Send your request to the host. Nothing is charged or held. After approval, return to your booking to review the final total and pay by card.'}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Card payments are processed by Square on Vendibook's live account. Vendibook holds the rental
                  total and refundable deposit until the rental is successfully completed. Vendibook never sees your card number.
                </p>
              </div>

              <MoneyBreakdown
                lines={moneyLines}
                total={formatCurrency(totalChargedToday)}
                totalLabel={instantConfirm ? "Total due at payment" : "Total after host approval"}
              />
              <TaxExemptButton state={listing.state} onChange={() => setTaxRefresh((n) => n + 1)} />

              {paymentTarget && instantConfirm ? (
                <>
                  <RentalPaymentPanel
                    bookingId={paymentTarget.bookingId}
                    listingId={listing.id}
                    hostId={listing.host_id}
                    listingHref={listingHref}
                    totalUsd={totalChargedToday}
                    flow="instant"
                    heading="Confirm and pay"
                    billingContact={userInfo ? {
                      givenName: userInfo.firstName, familyName: userInfo.lastName, email: user?.email ?? undefined,
                      phone: userInfo.phoneNumber, addressLines: [userInfo.address1, userInfo.address2].filter(Boolean) as string[],
                      city: userInfo.city, state: userInfo.state, postalCode: userInfo.zipCode, countryCode: 'US',
                    } : undefined}
                    onPaid={(id) => completeCheckout(id, 'instant')}
                    onQuoteChange={setPartnerQuote}
                  />
                  <button type="button" className="v2-btn-quiet" onClick={() => setPaymentTarget(null)}>
                    Edit booking details
                  </button>
                </>
              ) : termsGate.terms && termsGate.open ? (
                <FinalReviewSheet
                  inline
                  terms={termsGate.terms}
                  termsId={termsGate.termsId}
                  open={termsGate.open}
                  onOpenChange={termsGate.setOpen}
                  onConfirm={runSubmit}
                  submitting={isSubmitting || termsGate.preparing}
                  confirmLabel={instantConfirm ? 'Continue to payment' : 'Send booking request'}
                />
              ) : (
                <>
                  <Button
                    className="checkout-primary-action w-full h-14 text-base bg-foreground text-background hover:bg-foreground/90 rounded-xl font-semibold"
                    onClick={handleSubmit}
                    disabled={isSubmitting || termsGate.preparing || !canSubmit || !legalAccepted}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin mr-2" />
                        Processing...
                      </>
                    ) : instantConfirm ? (
                      <>
                        <Zap className="h-5 w-5 mr-2" />
                        Confirm and pay {formatCurrency(totalChargedToday)}
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-5 w-5 mr-2" />
                        Send booking request
                      </>
                    )}
                  </Button>
                  {!canSubmit && nextIncompleteReason && (
                    <p className="text-xs text-muted-foreground text-center">{nextIncompleteReason}</p>
                  )}
                  <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                    <Lock className="h-3 w-3" />
                    {instantConfirm ? 'Secure card checkout. You review the final total before paying.' : 'Nothing is charged until the host approves and you pay.'}
                  </p>
                </>
              )}

              <details className="sale-wizard-referral">
                <summary>Have a referral code?</summary>
                <ReferralCodeField
                  programType="rental"
                  value={referralCode}
                  onChange={(code, valid) => { setReferralCode(code); setReferralValid(valid); }}
                  autoFillFromCookie
                />
              </details>            </div>
          ) : null}
        </SaleCheckoutWizard>

        <details className="checkout-story-mobile">
          <summary>What happens next</summary>
          {rentalStory}
        </details>
      </TransactionCheckoutShell>



      {/* Modals */}
      <DateSelectionModal
        open={showDateModal}
        onOpenChange={setShowDateModal}
        listingId={listingId!}
        availableFrom={listing.available_from}
        availableTo={listing.available_to}
        priceDaily={listing.price_daily}
        priceWeekly={listing.price_weekly}
        priceMonthly={listing.price_monthly}
        priceHourly={listing.price_hourly}
        hourlyEnabled={(listing.hourly_enabled || false) || (typeof listing.price_hourly === 'number' && listing.price_hourly > 0)}
        dailyEnabled={listing.daily_enabled !== false}
        onDatesSelected={handleDatesSelected}
        contentClassName="v2-checkout-dialog"
      />

      {/* Auth Gate Modal - shown when guest tries to submit */}
      <AuthGateOfferModal
        open={showAuthModal}
        onOpenChange={setShowAuthModal}
        onAuthSuccess={() => {
          setShowAuthModal(false);
          // Auto-submit after successful auth — small delay to let auth state propagate
          toast({
            title: 'Signed in!',
            description: 'Submitting your booking now…',
          });
          setTimeout(() => {
            handleSubmit();
          }, 500);
        }}
      />
    </div>
  );
};

export default BookingCheckout;
