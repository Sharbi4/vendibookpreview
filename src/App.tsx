import WorkspaceBuyerMatch from './pages/workspace/WorkspaceBuyerMatch';
import WorkspaceBuyerMatchMembership from './pages/workspace/WorkspaceBuyerMatchMembership';
import BuyerMatchAttribution from './components/analytics/BuyerMatchAttribution';
import WorkspaceInvoices from './pages/workspace/WorkspaceInvoices';
import InvoiceDetail from './pages/InvoiceDetail';
import { NativePushLifecycle } from '@/hooks/useNativePushNotifications';
import { useNativeNavigation } from '@/hooks/useNativeNavigation';
import React, { Suspense, lazy, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useListingsLiveSync } from "@/lib/listings/liveSync";

import { BrowserRouter, Routes, Route, useLocation, Navigate, useParams } from "react-router-dom";

// Redirects /listings/:id (plural) to the canonical /listing/:id, preserving querystring + hash
const ListingPluralRedirect = () => {
  const { id } = useParams();
  const { search, hash } = useLocation();
  return <Navigate to={`/listing/${id}${search}${hash}`} replace />;
};
import { AuthProvider } from "@/contexts/AuthContext";
import CookieConsent from "@/components/CookieConsent";
import ScrollToTop from "@/components/ScrollToTop";

import PageTransition from "@/components/PageTransition";
import PreserveQueryRedirect from "@/components/routing/PreserveQueryRedirect";
import LegacyMessageThreadRedirect from "@/components/routing/LegacyMessageThreadRedirect";
import ErrorBoundary from "@/components/ErrorBoundary";
import { usePageTracking } from "@/hooks/usePageTracking";
import { usePendingMessage } from "@/hooks/usePendingMessage";
import { AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import GoogleOneTap from "@/components/auth/GoogleOneTap";
import PhoneVerificationPrompt from "@/components/comms/PhoneVerificationPrompt";
import LegalNamePrompt from "@/components/auth/LegalNamePrompt";

import MobileBottomNav from "@/components/layout/MobileBottomNav";
import { isAtlasEnabled } from "@/lib/atlas/atlasFlag";
// Atlas replaces the legacy support bubble; the voice SDK remains lazy loaded.
const AtlasAgent = lazy(() => import("@/components/atlas/AtlasAgent"));
const AllisonAgent = lazy(() => import("@/components/support/AllisonAgent"));
const atlasOn = isAtlasEnabled();
import OfflineBanner from "@/components/system/OfflineBanner";
import { useOfflineQueueSync } from "@/hooks/useOfflineQueue";
import { ReferralCapture } from "@/components/referrals/ReferralCapture";
import { toast } from "sonner";


// Lazy load all pages for code splitting
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const Welcome = lazy(() => import("./pages/Welcome"));
const Activation = lazy(() => import("./pages/Activation"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const LegalDocumentPage = lazy(() => import("./pages/LegalDocumentPage"));
const LegalCenter = lazy(() => import("./pages/LegalCenter"));
const SmsTerms = lazy(() => import("./pages/legal/SmsTerms"));
const SmsOptInProof = lazy(() => import("./pages/legal/SmsOptInProof"));
const VideoWalkthroughTerms = lazy(() => import("./pages/legal/VideoWalkthroughTerms"));
const DevicePermissionsPrivacy = lazy(() => import("./pages/legal/DevicePermissionsPrivacy"));
const LocationTracking = lazy(() => import("./pages/legal/LocationTracking"));
const HandoffTerms = lazy(() => import("./pages/legal/HandoffTerms"));
const PaymentsTermsPage = lazy(() => import("./pages/legal/PaymentsTerms"));
const FinancingDisclosure = lazy(() => import("./pages/legal/FinancingDisclosure"));
const RecordingConsent = lazy(() => import("./pages/legal/RecordingConsent"));
const SellerPaymentTerms = lazy(() => import("./pages/legal/SellerPaymentTerms"));
const EsignConsent = lazy(() => import("./pages/legal/EsignConsent"));
const AdminLegalAcceptances = lazy(() => import("./pages/AdminLegalAcceptances"));
const AdminPayPalApiSamples = lazy(() => import("./pages/AdminPayPalApiSamples"));
const AdminDisputes = lazy(() => import("./pages/AdminDisputes"));
const SmsEnrollment = lazy(() => import("./pages/SmsEnrollment"));
const SmsOptIn = lazy(() => import("./pages/SmsOptIn"));
// Unified Vendibook workspace (primary logged-in experience)
const WorkspaceOnboarding = lazy(() => import("./pages/workspace/WorkspaceOnboarding"));
const WorkspaceHome = lazy(() => import("./pages/workspace/WorkspaceHome"));
const WorkspaceListings = lazy(() => import("./pages/workspace/WorkspaceListings"));
const WorkspaceListingNew = lazy(() => import("./pages/workspace/WorkspaceListingNew"));
const WorkspaceListingEditor = lazy(() => import("./pages/workspace/WorkspaceListingEditor"));
const WorkspaceActivity = lazy(() => import("./pages/workspace/WorkspaceActivity"));
const WorkspaceTransactions = lazy(() => import("./pages/workspace/WorkspaceTransactions"));
const WorkspaceCases = lazy(() => import("./pages/workspace/WorkspaceCases"));
const WorkspacePayments = lazy(() => import("./pages/workspace/WorkspacePayments"));
const WorkspacePaymentSetup = lazy(() => import("./pages/workspace/WorkspacePaymentSetup"));
const SquareConnectCallback = lazy(() => import("./pages/workspace/SquareConnectCallback"));
const WorkspaceSellerOnboarding = lazy(() => import("./pages/workspace/WorkspaceSellerOnboarding"));
const WorkspaceBookingNew = lazy(() => import("./pages/workspace/WorkspaceBookingNew"));
const WorkspaceBookingDetail = lazy(() => import("./pages/workspace/WorkspaceBookingDetail"));
const WorkspaceReporting = lazy(() => import("./pages/workspace/WorkspaceReporting"));
const WorkspacePermits = lazy(() => import("./pages/workspace/WorkspacePermits"));
const WorkspaceAnalytics = lazy(() => import("./pages/workspace/WorkspaceAnalytics"));
const WorkspaceAccount = lazy(() => import("./pages/workspace/WorkspaceAccount"));
const WorkspaceAccountSettings = lazy(() => import("./pages/workspace/WorkspaceAccountSettings"));
const WorkspaceProfile = lazy(() => import("./pages/workspace/WorkspaceProfile"));
const WorkspaceMessages = lazy(() => import("./pages/workspace/WorkspaceMessages"));
const WorkspaceNotifications = lazy(() => import("./pages/workspace/WorkspaceNotifications"));
const WorkspaceSaved = lazy(() => import("./pages/workspace/WorkspaceSaved"));
const WorkspaceOffers = lazy(() => import("./pages/workspace/WorkspaceOffers"));
const WalkthroughSchedule = lazy(() => import("./pages/WalkthroughSchedule"));
const WalkthroughDetail = lazy(() => import("./pages/WalkthroughDetail"));
const WalkthroughNextSteps = lazy(() => import("./pages/WalkthroughNextSteps"));
const EditListing = lazy(() => import("./pages/EditListing"));
const RentItOut = lazy(() => import("./pages/RentItOut"));
const ListingPaymentsFinancing = lazy(() => import("./pages/ListingPaymentsFinancing"));
const ListingStart = lazy(() => import("./pages/ListingStart"));
const ListStart = lazy(() => import("./pages/ListStart"));
const ListingFinish = lazy(() => import("./pages/ListingFinish"));


const ListPage = lazy(() => import("./pages/List"));
const ListWithVendi = lazy(() => import("./pages/ListWithVendi"));
const ListingDetail = lazy(() => import("./pages/ListingDetail"));
const Account = lazy(() => import("./pages/Account"));
const Favorites = lazy(() => import("./pages/Favorites"));
const PublicProfile = lazy(() => import("./pages/PublicProfile"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Insurance = lazy(() => import("./pages/Insurance"));
const Search = lazy(() => import("./pages/Search"));
const HowItWorks = lazy(() => import("./pages/HowItWorks"));
const HowPurchasingWorks = lazy(() => import("./pages/HowPurchasingWorks"));
const BuyOnVendibook = lazy(() => import("./pages/BuyOnVendibook"));
const VendibookFreight = lazy(() => import("./pages/VendibookFreight"));
const AtlasAgentPage = lazy(() => import("./pages/AtlasAgentPage"));
const ShipYourFoodTruck = lazy(() => import("./pages/ShipYourFoodTruck"));
const Contact = lazy(() => import("./pages/Contact"));
const IdentityVerification = lazy(() => import("./pages/IdentityVerification"));
const IdentityVerificationInfo = lazy(() => import("./pages/IdentityVerificationInfo"));
const VerificationComplete = lazy(() => import("./pages/VerificationComplete"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const BookingConfirmation = lazy(() => import("./pages/BookingConfirmation"));
const OrderReceipt = lazy(() => import("./pages/OrderReceipt"));
const PaymentReturn = lazy(() => import("./pages/PaymentReturn"));
const PaymentCancelled = lazy(() => import("./pages/PaymentCancelled"));
const Messages = lazy(() => import("./pages/Messages"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminOperations = lazy(() => import("./pages/AdminOperations"));
const AdminOutboundGrowth = lazy(() => import("./pages/AdminOutboundGrowth"));
const AdminCallbackDialer = lazy(() => import("./pages/AdminCallbackDialer"));
const AdminReddit = lazy(() => import("./pages/AdminReddit"));
const AdminTexts = lazy(() => import("./pages/AdminTexts"));
const AdminMetrics = lazy(() => import("./pages/AdminMetrics"));
const AdminListings = lazy(() => import("./pages/AdminListings"));
const AdminMetaMuse = lazy(() => import("./pages/AdminMetaMuse"));
const AdminRisk = lazy(() => import("./pages/AdminRisk"));
const AdminFinance = lazy(() => import("./pages/AdminFinance"));
const AdminInvoices = lazy(() => import("./pages/AdminInvoices"));
const AdminPayouts = lazy(() => import("./pages/AdminPayouts"));
const AdminFreightRequests = lazy(() => import("./pages/AdminFreightRequests"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const ManagedInquiry = lazy(() => import('./pages/ManagedInquiry'));
const OfferResponse = lazy(() => import('./pages/OfferResponse'));
const AdminManagedMessaging = lazy(() => import('./pages/AdminManagedMessaging'));
const AdminMessages = lazy(() => import("./pages/AdminMessages"));
const AdminVerifiedSellers = lazy(() => import("./pages/AdminVerifiedSellers"));
const OrderDetail = lazy(() => import("./pages/OrderDetail"));
const HandoffPage = lazy(() => import("./pages/HandoffPage"));
const DriverHandoff = lazy(() => import("./pages/DriverHandoff"));
const DeliveryMode = lazy(() => import("./pages/DeliveryMode"));


const AdminDigest = lazy(() => import("./pages/AdminDigest"));
const AdminOrchestration = lazy(() => import("./pages/AdminOrchestration"));
const AdminErrors = lazy(() => import("./pages/AdminErrors"));
const AdminQA = lazy(() => import("./pages/AdminQA"));
const AdminSupportTickets = lazy(() => import("./pages/AdminSupportTickets"));
const AdminRevenue = lazy(() => import("./pages/AdminRevenue"));
const AdminCampusPartners = lazy(() => import("./pages/AdminCampusPartners"));
const AdminBuildStudio = lazy(() => import("./pages/AdminBuildStudio"));
const PartnerBuildStudio = lazy(() => import("./pages/PartnerBuildStudio"));
const PartnerLogin = lazy(() => import("./pages/PartnerLogin"));
const BuildStudioMyBuilds = lazy(() => import("./pages/BuildStudioMyBuilds"));
const AdminMonetizationOps = lazy(() => import("./pages/AdminMonetizationOps"));
const AdminBilling = lazy(() => import("./pages/AdminBilling"));
const ServicesHub = lazy(() => import("./pages/ServicesHub"));
const BuyerServicesHub = lazy(() => import("./pages/BuyerServicesHub"));
const BuyerDashboard = lazy(() => import("./pages/BuyerDashboard"));
const AccountSubscription = lazy(() => import("./pages/AccountSubscription"));
const ProductCheckout = lazy(() => import("./pages/ProductCheckout"));
const HostedPayment = lazy(() => import("./pages/HostedPayment"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Purchases = lazy(() => import("./pages/Purchases"));
const PermitPathUpgrades = lazy(() => import("./pages/PermitPathUpgrades"));
const Partners = lazy(() => import("./pages/Partners"));
const Press = lazy(() => import("./pages/Press"));
const AdminAuthority = lazy(() => import("./pages/AdminAuthority"));
const Financing = lazy(() => import("./pages/Financing"));
const ListingPurchaseReviewIntake = lazy(() => import("./pages/ListingPurchaseReviewIntake"));
const ProtectedSalePage = lazy(() => import("./pages/ProtectedSale"));
const TransactionDetail = lazy(() => import("./pages/TransactionDetail"));

const NotificationPreferences = lazy(() => import("./pages/NotificationPreferences"));
const MyTickets = lazy(() => import("./pages/MyTickets"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const HelpArticle = lazy(() => import("./pages/HelpArticle"));
const CaliforniaPrivacy = lazy(() => import("./pages/CaliforniaPrivacy"));
const ToolsIndex = lazy(() => import("./pages/tools/Index"));
const OwnerUniversity = lazy(() => import("./pages/OwnerUniversity"));
const BuildStudio = lazy(() => import("./pages/BuildStudio"));
const PricePilot = lazy(() => import("./pages/tools/PricePilot"));
const PermitPath = lazy(() => import("./pages/tools/PermitPath"));
// PARKED 2026-08-25: BuildKit, Listing Studio, Concept Lab, Market Radar, and
// Marketing Studio are disabled site-wide (back burner for a future project).
// Their pages stay in src/pages/tools/ — restore the imports + routes to relaunch.
// const BuildKit = lazy(() => import("./pages/tools/BuildKit"));
// const ListingStudio = lazy(() => import("./pages/tools/ListingStudio"));
// const ConceptLab = lazy(() => import("./pages/tools/ConceptLab"));
// const MarketRadar = lazy(() => import("./pages/tools/MarketRadar"));
// const MarketingStudio = lazy(() => import("./pages/tools/MarketingStudio"));
const StartupGuide = lazy(() => import("./pages/tools/StartupGuide"));
const FoodTruckStartupCosts2026 = lazy(() => import("./pages/tools/FoodTruckStartupCosts2026"));
const RegulationsHub = lazy(() => import("./pages/tools/RegulationsHub"));
import ToolAccessGate from "./components/tools/ToolAccessGate";
const ToolPreview = lazy(() => import("./pages/tools/ToolPreview"));
const OrderTracking = lazy(() => import("./pages/OrderTracking"));
const Transactions = lazy(() => import("./pages/Transactions"));

const Install = lazy(() => import("./pages/Install"));
const VendorLots = lazy(() => import("./pages/VendorLots"));
const Wanted = lazy(() => import("./pages/Wanted"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));

const Feedback = lazy(() => import("./pages/Feedback"));
const VendiAISuite = lazy(() => import("./pages/VendiAISuite"));
const Browse = lazy(() => import("./pages/Browse"));
const SellMyFoodTruck = lazy(() => import("./pages/SellMyFoodTruck"));

const SellFoodTrailer = lazy(() => import("./pages/sell/SellFoodTrailer"));
const SellConcessionTrailer = lazy(() => import("./pages/sell/SellConcessionTrailer"));
const RentMyCommercialKitchen = lazy(() => import("./pages/RentMyCommercialKitchen"));
const WhatIsVendibook = lazy(() => import("./pages/seo/WhatIsVendibook"));
const WhyListOnVendibook = lazy(() => import("./pages/seo/WhyListOnVendibook"));
const BestPlaceToSellAFoodTruck = lazy(() => import("./pages/seo/BestPlaceToSellAFoodTruck"));
const HowToBuyAFoodTruck = lazy(() => import("./pages/seo/HowToBuyAFoodTruck"));
const ListFoodTruckForSale = lazy(() => import("./pages/seo/ListFoodTruckForSale"));
const RentOutMyFoodTruck = lazy(() => import("./pages/seo/RentOutMyFoodTruck"));
const MobileFoodMarketplaceGlossary = lazy(() => import("./pages/resources/MobileFoodMarketplaceGlossary"));
const FoodTruckSellingFaq = lazy(() => import("./pages/resources/FoodTruckSellingFaq"));
const MeetupInspectionGuide = lazy(() => import("./pages/MeetupInspectionGuide"));
const PricingCalculator = lazy(() => import("./pages/PricingCalculator"));
const KitchenEarningsCalculator = lazy(() => import("./pages/KitchenEarningsCalculator"));
const ListingPublished = lazy(() => import("./pages/ListingPublished"));
const ListingImprove = lazy(() => import("./pages/ListingImprove"));
const Cities = lazy(() => import("./pages/Cities"));
const SaleCheckout = lazy(() => import("./pages/SaleCheckout"));
const MetaCheckout = lazy(() => import("./pages/MetaCheckout"));
const BookingCheckout = lazy(() => import("./pages/BookingCheckout"));
const NotFound = lazy(() => import("./pages/NotFound"));
const OAuthConsent = lazy(() => import("./pages/OAuthConsent"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const BlogCategory = lazy(() => import("./pages/BlogCategory"));
const DynamicCityPage = lazy(() => import("./pages/DynamicCityPage"));
const Payments = lazy(() => import("./pages/Payments"));
const Rentals = lazy(() => import("./pages/Rentals"));
const EnterpriseOnboarding = lazy(() => import("./pages/EnterpriseOnboarding"));
const HowItWorksHost = lazy(() => import("./pages/HowItWorksHost"));
const HowItWorksSeller = lazy(() => import("./pages/HowItWorksSeller"));
const BecomeAHost = lazy(() => import("./pages/BecomeAHost"));
const SignageRequest = lazy(() => import("./pages/SignageRequest"));

const StartFoodBusiness = lazy(() => import("./pages/StartFoodBusiness"));
const Homepage2 = lazy(() => import("./pages/Homepage2"));
const ReferralLanding = lazy(() => import("./pages/ReferralLanding"));
const ReferralDashboard = lazy(() => import("./pages/ReferralDashboard"));
const ReferralTerms = lazy(() => import("./pages/ReferralTerms"));
const ReferralAdmin = lazy(() => import("./pages/ReferralAdmin"));
const RHandler = lazy(() => import("./pages/RHandler"));
const AdminEmailDashboard = lazy(() => import("./pages/AdminEmailDashboard"));
const AdminCampaignNewExitPlan = lazy(() => import("./pages/AdminCampaignNewExitPlan"));
const AdminCampaignEquinoxPartnership = lazy(() => import("./pages/AdminCampaignEquinoxPartnership"));
const AdminCampaignSpotlightInvite = lazy(() => import("./pages/AdminCampaignSpotlightInvite"));
const AdminCampaignFeatureYourListing = lazy(() => import("./pages/AdminCampaignFeatureYourListing"));
const AdminSpotlights = lazy(() => import("./pages/AdminSpotlights"));
const CommunitySpotlight = lazy(() => import("./pages/CommunitySpotlight"));
const FinancingEnable = lazy(() => import("./pages/FinancingEnable"));
const FinancingApprove = lazy(() => import("./pages/FinancingApprove"));
const Subscribe = lazy(() => import("./pages/Subscribe"));
const UpdateConfirmation = lazy(() => import("./pages/UpdateConfirmation"));
const MarketplaceUpdatesTerms = lazy(() => import("./pages/legal/MarketplaceUpdatesTerms"));
const EmailFeedbackThanks = lazy(() => import("./pages/EmailFeedbackThanks"));
const CategoryCityPage = lazy(() => import("./pages/CategoryCityPage"));
const CategoryIndex = lazy(() => import("./pages/CategoryIndex"));
const FoodTruckPrices = lazy(() => import("./pages/FoodTruckPrices"));
const BlogShareRedirect = lazy(() => import("./pages/BlogShareRedirect"));
import { CATEGORY_INDEX_CONFIGS } from "./data/categoryIndexConfigs";
import { CITY_CATEGORY_CONFIGS } from "./data/cityCategoryConfigs";
import { SPECIALTY_CATEGORY_CONFIGS } from "./data/specialtyCategoryConfigs";

// City landing pages - direct imports since they're lightweight wrappers
import {
  HoustonList,
  HoustonBrowse,
  CityBrowseBySlug,
  HoustonListFoodTruck,
  HoustonListFoodTrailer,
  HoustonListVendorSpace,
  LosAngelesList,
  LosAngelesBrowse,
  LosAngelesListFoodTruck,
  LosAngelesListFoodTrailer,
  LosAngelesListVendorSpace,
  DallasList,
  DallasBrowse,
  DallasListFoodTruck,
  DallasListFoodTrailer,
  DallasListVendorSpace,
  PhoenixList,
  PhoenixBrowse,
  PhoenixListFoodTruck,
  PhoenixListFoodTrailer,
  PhoenixListVendorSpace,
} from "./pages/city";

const queryClient = new QueryClient();

// Minimal loading fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <Loader2 className="h-8 w-8 animate-spin text-primary" />
  </div>
);

// Share redirect: pretty URL → actual listing page (preserves query + hash so
// UTM attribution from shared links survives the client-side redirect).
const ShareRedirect = () => {
  const pathParts = window.location.pathname.split('/');
  const listingId = pathParts[pathParts.length - 1];
  const { search, hash } = window.location;
  return <Navigate to={`/listing/${listingId}${search}${hash}`} replace />;
};

// Animated Routes wrapper component
const AnimatedRoutes = () => {
  const location = useLocation();

  // Track page views with Google Analytics
  usePageTracking();

  // Process any pending messages after sign-in
  usePendingMessage();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <Suspense fallback={<PageLoader />} key={location.pathname}>
        <ReferralCapture />
        <Routes location={location}>
          <Route path="/" element={<PageTransition><Index /></PageTransition>} />
          <Route path="/browse" element={<PageTransition><Browse /></PageTransition>} />
          <Route path="/search" element={<PageTransition><Search /></PageTransition>} />
          <Route path="/auth" element={<PageTransition><Auth /></PageTransition>} />
          {/* Post-signup intent step → unified workspace */}
          <Route path="/welcome" element={<PageTransition><WorkspaceOnboarding /></PageTransition>} />
          <Route path="/onboarding" element={<PageTransition><WorkspaceOnboarding /></PageTransition>} />
          <Route path="/welcome/classic" element={<PageTransition><Welcome /></PageTransition>} />
          <Route path="/activation" element={<PageTransition><Activation /></PageTransition>} />
          <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />

          {/* Unified workspace — one Vendibook experience for every signed-in user */}
          <Route path="/dashboard" element={<PageTransition><WorkspaceHome /></PageTransition>} />
          <Route path="/dashboard/listings" element={<PageTransition><WorkspaceListings /></PageTransition>} />
          <Route path="/dashboard/listings/new" element={<PageTransition><WorkspaceListingNew /></PageTransition>} />
          <Route path="/dashboard/listings/:listingId/edit" element={<PageTransition><WorkspaceListingEditor /></PageTransition>} />
          <Route path="/dashboard/activity" element={<PageTransition><WorkspaceActivity /></PageTransition>} />
          <Route path="/dashboard/transactions" element={<PageTransition><WorkspaceTransactions /></PageTransition>} />
          <Route path="/dashboard/transactions/:orderId" element={<PageTransition><OrderDetail /></PageTransition>} />
          <Route path="/dashboard/transactions/:orderId/case/:caseId" element={<PageTransition><WorkspaceCases /></PageTransition>} />
          <Route path="/dashboard/cases" element={<PageTransition><WorkspaceCases /></PageTransition>} />
          <Route path="/cases/:caseId" element={<PageTransition><WorkspaceCases /></PageTransition>} />
          <Route path="/dashboard/messages" element={<PageTransition><WorkspaceMessages /></PageTransition>} />
          <Route path="/dashboard/messages/:conversationId" element={<PageTransition><WorkspaceMessages /></PageTransition>} />
          <Route path="/dashboard/inbox" element={<PreserveQueryRedirect to="/dashboard/messages" />} />
          <Route path="/dashboard/notifications" element={<PageTransition><WorkspaceNotifications /></PageTransition>} />
          <Route path="/dashboard/notifications/settings" element={<PageTransition><NotificationPreferences /></PageTransition>} />
          <Route path="/dashboard/saved" element={<PageTransition><WorkspaceSaved /></PageTransition>} />
          <Route path="/dashboard/buyermatch" element={<PageTransition><WorkspaceBuyerMatch /></PageTransition>} />
          <Route path="/dashboard/buyermatch/membership" element={<PageTransition><WorkspaceBuyerMatchMembership /></PageTransition>} />
          <Route path="/dashboard/invoices" element={<PageTransition><WorkspaceInvoices /></PageTransition>} />
          <Route path="/invoices/:invoiceId" element={<PageTransition><InvoiceDetail /></PageTransition>} />
          <Route path="/purchase-request/:listingId" element={<PageTransition><SaleCheckout requestOnly /></PageTransition>} />
          <Route path="/dashboard/offers" element={<PageTransition><WorkspaceOffers /></PageTransition>} />
          <Route path="/dashboard/payments" element={<PageTransition><WorkspacePayments /></PageTransition>} />
          <Route path="/dashboard/payments/setup" element={<PageTransition><WorkspacePaymentSetup /></PageTransition>} />
          <Route path="/dashboard/payments/square/callback" element={<PageTransition><SquareConnectCallback /></PageTransition>} />
          <Route path="/dashboard/seller-setup" element={<PageTransition><WorkspaceSellerOnboarding /></PageTransition>} />
          <Route path="/dashboard/account" element={<PageTransition><WorkspaceAccount /></PageTransition>} />
          <Route path="/dashboard/account/scheduling" element={<PageTransition><WorkspaceAccountSettings /></PageTransition>} />
          <Route path="/dashboard/account/payouts" element={<PageTransition><WorkspaceAccountSettings /></PageTransition>} />
          <Route path="/dashboard/profile" element={<PageTransition><WorkspaceProfile /></PageTransition>} />
          <Route path="/dashboard/bookings" element={<PreserveQueryRedirect to="/dashboard/activity?filter=requests" />} />
          <Route path="/dashboard/bookings/new" element={<PageTransition><WorkspaceBookingNew /></PageTransition>} />
          <Route path="/dashboard/bookings/new/:listingId" element={<PageTransition><WorkspaceBookingNew /></PageTransition>} />
          <Route path="/dashboard/bookings/:bookingId" element={<PageTransition><WorkspaceBookingDetail /></PageTransition>} />
          <Route path="/dashboard/reporting" element={<PageTransition><WorkspaceReporting /></PageTransition>} />
          <Route path="/dashboard/permits" element={<PageTransition><WorkspacePermits /></PageTransition>} />
          <Route path="/dashboard/analytics" element={<PageTransition><WorkspaceAnalytics /></PageTransition>} />
          <Route path="/walkthrough/schedule/:listingId" element={<PageTransition><WalkthroughSchedule /></PageTransition>} />
          <Route path="/walkthrough/next-steps" element={<PageTransition><WalkthroughNextSteps /></PageTransition>} />
          <Route path="/walkthrough/:walkthroughId/next-steps" element={<PageTransition><WalkthroughNextSteps /></PageTransition>} />
          <Route path="/walkthrough/:walkthroughId" element={<PageTransition><WalkthroughDetail /></PageTransition>} />
          <Route path="/dashboard/classic" element={<PreserveQueryRedirect to="/dashboard" />} />
          {/* Legacy workspace aliases */}
          <Route path="/onboarding-v2" element={<Navigate to="/welcome" replace />} />
          <Route path="/dashboard-v2" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard-v2/listings" element={<PreserveQueryRedirect to="/dashboard/listings" />} />
          {/* Legacy "my listings" path used by older emails/links → workspace listings */}
          <Route path="/dashboard/my-listings" element={<PreserveQueryRedirect to="/dashboard/listings" />} />
          <Route path="/dashboard-v2/activity" element={<PreserveQueryRedirect to="/dashboard/activity" />} />
          <Route path="/dashboard-v2/messages" element={<PreserveQueryRedirect to="/dashboard/messages" />} />
          <Route path="/dashboard-v2/payments" element={<Navigate to="/dashboard/payments" replace />} />
          <Route path="/dashboard-v2/account" element={<Navigate to="/dashboard/account" replace />} />
          <Route path="/sale/:transactionId/protection" element={<PageTransition><ProtectedSalePage /></PageTransition>} />
          <Route path="/transaction/:transactionId" element={<PageTransition><TransactionDetail /></PageTransition>} />
          <Route path="/host/bookings" element={<PreserveQueryRedirect to="/dashboard/activity?filter=requests" />} />
          {/* Campaign deep-link alias — keeps ?boost= and UTMs intact */}
          <Route path="/host/listings" element={<PreserveQueryRedirect to="/dashboard/listings" />} />
          <Route path="/host/listings/classic" element={<PreserveQueryRedirect to="/dashboard/listings" />} />
          <Route path="/host/reporting" element={<PreserveQueryRedirect to="/dashboard/reporting" />} />
          <Route path="/host/analytics" element={<PreserveQueryRedirect to="/dashboard/analytics" />} />
          <Route path="/host/dashboard" element={<PreserveQueryRedirect to="/dashboard" />} />
          <Route path="/host/payments" element={<PreserveQueryRedirect to="/dashboard/payments" />} />
          <Route path="/host/messages" element={<PreserveQueryRedirect to="/dashboard/messages" />} />
          <Route path="/host/account" element={<PreserveQueryRedirect to="/dashboard/account" />} />
          {/* Legacy listing-creation entries → canonical opening gateway */}
          <Route path="/create-listing" element={<Navigate to="/list" replace />} />
          <Route path="/new-listing" element={<Navigate to="/list" replace />} />
          <Route path="/listing-wizard" element={<Navigate to="/list" replace />} />

          <Route path="/host" element={<Navigate to="/list" replace />} />
          <Route path="/listing/:id" element={<PageTransition><ListingDetail /></PageTransition>} />
          <Route path="/listings/:listingId/rent-it-out" element={<PageTransition><RentItOut /></PageTransition>} />
          {/* Common typo/plural alias — redirect to canonical singular route */}
          <Route path="/listings/:id" element={<ListingPluralRedirect />} />
          {/* Share route: pretty URL for social sharing, redirects to /listing/:id */}
          <Route path="/share/listing/:id" element={<ShareRedirect />} />
          <Route path="/share/:source/:slug" element={<BlogShareRedirect />} />
          {/* Profile routes */}
          <Route path="/profile" element={<Navigate to="/dashboard/account" replace />} />
          <Route path="/profile/edit" element={<Navigate to="/dashboard/account" replace />} />
          <Route path="/settings" element={<Navigate to="/dashboard/account" replace />} />
          <Route path="/profile/:id" element={<Navigate to={`/u/${window.location.pathname.split('/').pop()}`} replace />} />
          {/* Private account routes — consolidated into the dashboard workspace */}
          <Route path="/account" element={<PreserveQueryRedirect to="/dashboard/account" />} />
          <Route path="/account/classic" element={<PageTransition><Account /></PageTransition>} />
          <Route path="/favorites" element={<PreserveQueryRedirect to="/dashboard/saved" />} />
          <Route path="/favorites/classic" element={<PageTransition><Favorites /></PageTransition>} />
          <Route path="/account/profile" element={<Navigate to="/dashboard/account" replace />} />
          {/* Public profile route - accessible to all */}
          <Route path="/u/:userId" element={<PageTransition><PublicProfile /></PageTransition>} />
          <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
          <Route path="/terms" element={<PageTransition><Terms /></PageTransition>} />
          <Route path="/insurance" element={<PageTransition><Insurance /></PageTransition>} />
          {/* Static legal pages take precedence over the /legal/:slug DB catch-all */}
          <Route path="/legal/sms" element={<PageTransition><SmsTerms /></PageTransition>} />
          <Route path="/legal/sms-opt-in-proof" element={<PageTransition><SmsOptInProof /></PageTransition>} />
          <Route path="/legal/video-walkthrough-terms" element={<PageTransition><VideoWalkthroughTerms /></PageTransition>} />
          <Route path="/legal/device-permissions-privacy" element={<PageTransition><DevicePermissionsPrivacy /></PageTransition>} />
          <Route path="/legal/location-tracking" element={<PageTransition><LocationTracking /></PageTransition>} />
          <Route path="/legal/handoff-terms" element={<PageTransition><HandoffTerms /></PageTransition>} />
          <Route path="/legal/payments-terms" element={<PageTransition><PaymentsTermsPage /></PageTransition>} />
          <Route path="/legal/financing-disclosure" element={<PageTransition><FinancingDisclosure /></PageTransition>} />
          <Route path="/legal/seller-payment-terms" element={<PageTransition><SellerPaymentTerms /></PageTransition>} />
          <Route path="/legal/esign" element={<PageTransition><EsignConsent /></PageTransition>} />
          <Route path="/legal/recording-consent" element={<PageTransition><RecordingConsent /></PageTransition>} />
          <Route path="/admin/legal" element={<PageTransition><AdminLegalAcceptances /></PageTransition>} />
          <Route path="/admin/paypal/api-samples" element={<PageTransition><AdminPayPalApiSamples /></PageTransition>} />
          <Route path="/sms" element={<PageTransition><SmsEnrollment /></PageTransition>} />
          <Route path="/sms-opt-in" element={<PageTransition><SmsOptIn /></PageTransition>} />
          <Route path="/legal" element={<PageTransition><LegalCenter /></PageTransition>} />
          {/* Legacy path redirects to canonical URLs (Phase 1 legal architecture) */}
          <Route path="/legal/terms" element={<Navigate to="/terms" replace />} />
          <Route path="/legal/privacy" element={<Navigate to="/privacy" replace />} />
          <Route path="/support" element={<Navigate to="/help" replace />} />
          <Route path="/legal/:slug" element={<PageTransition><LegalDocumentPage /></PageTransition>} />
          <Route path="/how-it-works" element={<PageTransition><HowItWorks /></PageTransition>} />
          <Route path="/how-purchasing-works" element={<PageTransition><HowPurchasingWorks /></PageTransition>} />
          <Route path="/buy-on-vendibook" element={<PageTransition><BuyOnVendibook /></PageTransition>} />
          <Route path="/guides/meetup-inspection" element={<PageTransition><MeetupInspectionGuide /></PageTransition>} />
          <Route path="/vendibook-freight" element={<PageTransition><VendibookFreight /></PageTransition>} />
          <Route path="/atlas" element={<PageTransition><AtlasAgentPage /></PageTransition>} />
          <Route path="/agent" element={<Navigate to="/atlas" replace />} />
          <Route path="/ship-your-food-truck" element={<PageTransition><ShipYourFoodTruck /></PageTransition>} />
          <Route path="/how-it-works-host" element={<PageTransition><HowItWorksHost /></PageTransition>} />
          <Route path="/how-it-works-seller" element={<PageTransition><HowItWorksSeller /></PageTransition>} />
          {/* Legacy inbound-link redirects — external sites/emails may have linked the slash forms */}
          <Route path="/how-it-works/host" element={<Navigate to="/how-it-works-host" replace />} />
          <Route path="/how-it-works/seller" element={<Navigate to="/how-it-works-seller" replace />} />
          <Route path="/tools/permit-path" element={<Navigate to="/tools/permitpath" replace />} />
          <Route path="/become-a-host" element={<PageTransition><BecomeAHost /></PageTransition>} />
          <Route path="/contact" element={<PageTransition><Contact /></PageTransition>} />
          <Route path="/verify-identity" element={<PageTransition><IdentityVerification /></PageTransition>} />
          <Route path="/verification-complete" element={<PageTransition><VerificationComplete /></PageTransition>} />
          <Route path="/booking-confirmation" element={<PageTransition><BookingConfirmation /></PageTransition>} />
          <Route path="/receipt/:reference" element={<PageTransition><OrderReceipt /></PageTransition>} />
          <Route path="/receipt" element={<PageTransition><OrderReceipt /></PageTransition>} />
          <Route path="/order-confirmation" element={<PageTransition><OrderReceipt /></PageTransition>} />
          <Route path="/order-confirmation/:reference" element={<PageTransition><OrderReceipt /></PageTransition>} />
          <Route path="/payment/return" element={<PageTransition><PaymentReturn /></PageTransition>} />
          <Route path="/payment/cancelled" element={<PageTransition><PaymentCancelled /></PageTransition>} />
          <Route path="/payment-success" element={<PageTransition><PaymentSuccess /></PageTransition>} />
          <Route path="/payment-cancelled" element={<PageTransition><PaymentCancelled /></PageTransition>} />
          <Route path="/messages" element={<PreserveQueryRedirect to="/dashboard/messages" />} />
          <Route path="/messages/classic" element={<PageTransition><Messages /></PageTransition>} />
          <Route path="/messages/:conversationId" element={<LegacyMessageThreadRedirect />} />
          <Route path="/admin" element={<PageTransition><AdminOperations /></PageTransition>} />
          <Route path="/admin/legacy" element={<PageTransition><AdminDashboard /></PageTransition>} />
          <Route path="/admin/operations" element={<PageTransition><AdminOperations /></PageTransition>} />
          <Route path="/admin/outbound-growth" element={<PageTransition><AdminOutboundGrowth /></PageTransition>} />
          <Route path="/admin/callback-dialer" element={<PageTransition><AdminCallbackDialer /></PageTransition>} />
          <Route path="/admin/reddit" element={<PageTransition><AdminReddit /></PageTransition>} />
          <Route path="/admin/texts" element={<PageTransition><AdminTexts /></PageTransition>} />
          <Route path="/admin/metrics" element={<PageTransition><AdminMetrics /></PageTransition>} />
          <Route path="/admin/listings" element={<PageTransition><AdminListings /></PageTransition>} />
          <Route path="/admin/meta-muse" element={<PageTransition><AdminMetaMuse /></PageTransition>} />
          <Route path="/admin/risk" element={<PageTransition><AdminRisk /></PageTransition>} />
          <Route path="/admin/finance" element={<PageTransition><AdminFinance /></PageTransition>} />
          <Route path="/admin/invoices" element={<PageTransition><AdminInvoices /></PageTransition>} />
          <Route path="/orders/:orderId" element={<PageTransition><OrderDetail /></PageTransition>} />
          <Route path="/orders/:orderId/payment" element={<PageTransition><OrderDetail /></PageTransition>} />
          <Route path="/handoff/:kind/:id" element={<PageTransition><HandoffPage /></PageTransition>} />
          <Route path="/driver/:token" element={<PageTransition><DriverHandoff /></PageTransition>} />
          <Route path="/delivery/:kind/:id" element={<PageTransition><DeliveryMode /></PageTransition>} />

          <Route path="/admin/payouts" element={<PageTransition><AdminPayouts /></PageTransition>} />
          <Route path="/admin/disputes" element={<PageTransition><AdminDisputes /></PageTransition>} />
          <Route path="/admin/freight" element={<PageTransition><AdminFreightRequests /></PageTransition>} />
          <Route path="/admin/users" element={<PageTransition><AdminUsers /></PageTransition>} />
          <Route path="/inquiries/:id" element={<ManagedInquiry />} />
          <Route path="/offer/respond" element={<OfferResponse />} />
          <Route path="/admin/managed-messaging" element={<AdminManagedMessaging />} />
          <Route path="/admin/messages" element={<PageTransition><AdminMessages /></PageTransition>} />
          <Route path="/admin/verified-sellers" element={<PageTransition><AdminVerifiedSellers /></PageTransition>} />


          <Route path="/admin/digest" element={<PageTransition><AdminDigest /></PageTransition>} />
          <Route path="/admin/authority" element={<PageTransition><AdminAuthority /></PageTransition>} />
          <Route path="/admin/orchestration" element={<PageTransition><AdminOrchestration /></PageTransition>} />
          <Route path="/admin/errors" element={<PageTransition><AdminErrors /></PageTransition>} />
          <Route path="/admin/qa" element={<PageTransition><AdminQA /></PageTransition>} />
          <Route path="/admin/support" element={<PageTransition><AdminSupportTickets /></PageTransition>} />
          <Route path="/admin/revenue" element={<PageTransition><AdminRevenue /></PageTransition>} />
          <Route path="/admin/campus-partners" element={<PageTransition><AdminCampusPartners /></PageTransition>} />
          <Route path="/admin/build-studio" element={<PageTransition><AdminBuildStudio /></PageTransition>} />
          <Route path="/partner/build-studio" element={<PageTransition><PartnerBuildStudio /></PageTransition>} />
          <Route path="/partner/login" element={<PageTransition><PartnerLogin /></PageTransition>} />
          <Route path="/build-studio/my-builds" element={<PageTransition><BuildStudioMyBuilds /></PageTransition>} />
          <Route path="/admin/monetization-ops" element={<PageTransition><AdminMonetizationOps /></PageTransition>} />
          <Route path="/admin/billing" element={<PageTransition><AdminBilling /></PageTransition>} />
          <Route path="/services" element={<PageTransition><ServicesHub /></PageTransition>} />
          <Route path="/buyer" element={<PreserveQueryRedirect to="/dashboard" />} />
          <Route path="/buyer/classic" element={<PageTransition><BuyerDashboard /></PageTransition>} />
          <Route path="/buyer/services" element={<PageTransition><BuyerServicesHub /></PageTransition>} />
          <Route path="/buyer/services/review/:listingId" element={<PageTransition><ListingPurchaseReviewIntake /></PageTransition>} />
          <Route path="/host/plans" element={<Navigate to="/pricing" replace />} />
          <Route path="/checkout/product/:slug" element={<PageTransition><ProductCheckout /></PageTransition>} />
          <Route path="/checkout/pay" element={<PageTransition><HostedPayment /></PageTransition>} />
          <Route path="/account/subscription" element={<PageTransition><AccountSubscription /></PageTransition>} />
          <Route path="/pricing" element={<PageTransition><Pricing /></PageTransition>} />
          <Route path="/plans" element={<PageTransition><Pricing /></PageTransition>} />
          <Route path="/purchases" element={<PageTransition><Purchases /></PageTransition>} />
          <Route path="/account/purchases" element={<PageTransition><Purchases /></PageTransition>} />
          <Route path="/tools/permitpath/upgrades" element={<PageTransition><PermitPathUpgrades /></PageTransition>} />
          <Route path="/partners" element={<PageTransition><Partners /></PageTransition>} />
          <Route path="/press" element={<PageTransition><Press /></PageTransition>} />
          <Route path="/financing" element={<PageTransition><Financing /></PageTransition>} />
          <Route path="/financing/enable" element={<PageTransition><FinancingEnable /></PageTransition>} />
          <Route path="/financing/approve" element={<PageTransition><FinancingApprove /></PageTransition>} />

          <Route path="/admin/email/dashboard" element={<PageTransition><AdminEmailDashboard /></PageTransition>} />
          <Route path="/admin/campaigns/new-exit-plan" element={<PageTransition><AdminCampaignNewExitPlan /></PageTransition>} />
          <Route path="/admin/campaigns/equinox-partnership" element={<PageTransition><AdminCampaignEquinoxPartnership /></PageTransition>} />
          <Route path="/admin/campaigns/feature-your-listing" element={<PageTransition><AdminCampaignFeatureYourListing /></PageTransition>} />
          <Route path="/email/thanks" element={<PageTransition><EmailFeedbackThanks /></PageTransition>} />
          <Route path="/notification-preferences" element={<PreserveQueryRedirect to="/dashboard/notifications/settings" />} />
          <Route path="/notifications" element={<PreserveQueryRedirect to="/dashboard/notifications" />} />
          <Route path="/account/support" element={<PageTransition><MyTickets /></PageTransition>} />
          <Route path="/help" element={<PageTransition><HelpCenter /></PageTransition>} />
          <Route path="/help/:slug" element={<PageTransition><HelpArticle /></PageTransition>} />
          <Route path="/california-privacy" element={<PageTransition><CaliforniaPrivacy /></PageTransition>} />
          
          {/* Tools - /tools is the canonical hub */}
          <Route path="/food-truck-union" element={<OwnerUniversity />} />
          <Route path="/food-truck-owner-university" element={<OwnerUniversity />} />
          <Route path="/build-studio" element={<BuildStudio />} />
          <Route path="/tools" element={<PageTransition><ToolsIndex /></PageTransition>} />
          {/* PricePilot is a public product page — the access wall lives at the appraisal entry point inside the page, not on the route. */}
          <Route path="/tools/pricepilot" element={<PageTransition><PricePilot /></PageTransition>} />
          <Route path="/pricepilot" element={<Navigate to="/tools/pricepilot" replace />} />
          <Route path="/tools/pricepilot/preview" element={<Navigate to="/tools/pricepilot" replace />} />
          <Route path="/tools/:slug/preview" element={<PageTransition><ToolPreview /></PageTransition>} />
          <Route path="/tools/permitpath" element={<PageTransition><ToolAccessGate slug="permitpath"><PermitPath /></ToolAccessGate></PageTransition>} />
          {/* PARKED tools — routes disabled; direct visits fall through to NotFound.
          <Route path="/tools/buildkit" element={<PageTransition><ToolAccessGate slug="buildkit"><BuildKit /></ToolAccessGate></PageTransition>} />
          <Route path="/tools/listing-studio" element={<PageTransition><ToolAccessGate slug="listing-studio"><ListingStudio /></ToolAccessGate></PageTransition>} />
          <Route path="/tools/concept-lab" element={<PageTransition><ToolAccessGate slug="concept-lab"><ConceptLab /></ToolAccessGate></PageTransition>} />
          <Route path="/tools/market-radar" element={<PageTransition><ToolAccessGate slug="market-radar"><MarketRadar /></ToolAccessGate></PageTransition>} />
          <Route path="/tools/marketing-studio" element={<PageTransition><ToolAccessGate slug="marketing-studio"><MarketingStudio /></ToolAccessGate></PageTransition>} />
          */}
          <Route path="/tools/startup-guide" element={<PageTransition><StartupGuide /></PageTransition>} />
          <Route path="/tools/food-truck-startup-costs-2026" element={<PageTransition><FoodTruckStartupCosts2026 /></PageTransition>} />
          <Route path="/tools/regulations-hub" element={<PageTransition><RegulationsHub /></PageTransition>} />
          
          {/* Redirect old /ai-tools route to /tools */}
          <Route path="/ai-tools" element={<Navigate to="/tools" replace />} />
          
          {/* Supply flow: /list entry page, /list/start quick start, then /create-listing/:id for publish wizard */}
          <Route path="/list" element={<PageTransition><ListingStart /></PageTransition>} />
          <Route path="/list/start" element={<PageTransition><ListStart /></PageTransition>} />
          {/* Listing Concierge retired (owner request 2026-10-13): old links go to the free self-serve flow. */}
          <Route path="/list/concierge" element={<Navigate to="/list" replace />} />
          <Route path="/list/finish/:listingId" element={<PageTransition><ListingFinish /></PageTransition>} />
          <Route path="/list/concierge/:orderId" element={<Navigate to="/list" replace />} />


          {/* AI chat listing creator retired: /list keeps ?listing= draft links working. */}
          <Route path="/list/ai" element={<PreserveQueryRedirect to="/list" />} />
          <Route path="/list-with-vendi" element={<PageTransition><ListWithVendi /></PageTransition>} />
          <Route path="/list/vendi" element={<PageTransition><ListWithVendi /></PageTransition>} />
          <Route path="/create-listing/:listingId" element={<PageTransition><EditListing /></PageTransition>} />
          <Route path="/edit-listing/:listingId" element={<PageTransition><EditListing /></PageTransition>} />
          <Route path="/listings/:listingId/payments-financing" element={<PageTransition><ListingPaymentsFinancing /></PageTransition>} />

          <Route path="/listing-published" element={<PageTransition><ListingPublished /></PageTransition>} />
          <Route path="/listing-published/:listingId" element={<PageTransition><ListingPublished /></PageTransition>} />
          <Route path="/listings/:listingId/improve" element={<PageTransition><ListingImprove /></PageTransition>} />
          <Route path="/meta-checkout" element={<PageTransition><MetaCheckout /></PageTransition>} />
          <Route path="/checkout/:listingId" element={<PageTransition><SaleCheckout /></PageTransition>} />
          <Route path="/book/:listingId" element={<PageTransition><BookingCheckout /></PageTransition>} />

          {/* Referral program */}
          <Route path="/r/:code" element={<RHandler />} />
          <Route path="/referral" element={<PageTransition><ReferralLanding /></PageTransition>} />
          <Route path="/referral/dashboard" element={<PageTransition><ReferralDashboard /></PageTransition>} />
          <Route path="/referral/terms" element={<PageTransition><ReferralTerms /></PageTransition>} />
          <Route path="/referral/admin" element={<PageTransition><ReferralAdmin /></PageTransition>} />

          
          <Route path="/order-tracking/:transactionId" element={<PageTransition><OrderTracking /></PageTransition>} />
          <Route path="/transactions" element={<PreserveQueryRedirect to="/dashboard/transactions" />} />
          <Route path="/transactions/classic" element={<PageTransition><Transactions /></PageTransition>} />
          
          <Route path="/install" element={<PageTransition><Install /></PageTransition>} />
          <Route path="/vendor-lots" element={<PageTransition><VendorLots /></PageTransition>} />
          <Route path="/wanted" element={<PageTransition><Wanted /></PageTransition>} />
          <Route path="/faq" element={<PageTransition><FAQ /></PageTransition>} />
          <Route path="/signage-request" element={<PageTransition><SignageRequest /></PageTransition>} />
          <Route path="/updates/confirm" element={<PageTransition><UpdateConfirmation /></PageTransition>} />
          <Route path="/legal/marketplace-updates" element={<PageTransition><MarketplaceUpdatesTerms /></PageTransition>} />
          <Route path="/unsubscribe" element={<PageTransition><Unsubscribe /></PageTransition>} />
          <Route path="/email-unsubscribe" element={<Navigate to="/unsubscribe" replace />} />
          <Route path="/feedback" element={<PageTransition><Feedback /></PageTransition>} />
          <Route path="/community/spotlight" element={<PageTransition><CommunitySpotlight /></PageTransition>} />
          <Route path="/spotlight" element={<PageTransition><CommunitySpotlight /></PageTransition>} />
          <Route path="/admin/spotlights" element={<PageTransition><AdminSpotlights /></PageTransition>} />
          <Route path="/admin/campaigns/business-spotlight" element={<PageTransition><AdminCampaignSpotlightInvite /></PageTransition>} />
          
          {/* SEO article page - separate purpose from tools hub */}
          <Route path="/vendi-ai-suite" element={<PageTransition><VendiAISuite /></PageTransition>} />
          
          {/* Seller landing pages */}
          <Route path="/sell-my-food-truck" element={<PageTransition><SellMyFoodTruck /></PageTransition>} />
          {/* Consolidated: /sell-food-truck redirects to the canonical seller page.
              public/_redirects also declares a server 301; this keeps campaign/
              search query strings intact when the SPA handles the hop. */}
          <Route path="/sell-food-truck" element={<PreserveQueryRedirect to="/sell-my-food-truck" />} />
          <Route path="/sell-food-trailer" element={<PageTransition><SellFoodTrailer /></PageTransition>} />
          <Route path="/sell-concession-trailer" element={<PageTransition><SellConcessionTrailer /></PageTransition>} />

          {/* AI-search content pages */}
          <Route path="/what-is-vendibook" element={<PageTransition><WhatIsVendibook /></PageTransition>} />
          <Route path="/why-list-on-vendibook" element={<PageTransition><WhyListOnVendibook /></PageTransition>} />
          <Route path="/best-place-to-sell-a-food-truck" element={<PageTransition><BestPlaceToSellAFoodTruck /></PageTransition>} />
          <Route path="/how-to-buy-a-food-truck" element={<PageTransition><HowToBuyAFoodTruck /></PageTransition>} />
          <Route path="/list-food-truck-for-sale" element={<PageTransition><ListFoodTruckForSale /></PageTransition>} />
          <Route path="/rent-out-my-food-truck" element={<PageTransition><RentOutMyFoodTruck /></PageTransition>} />
          <Route path="/resources/mobile-food-marketplace-glossary" element={<PageTransition><MobileFoodMarketplaceGlossary /></PageTransition>} />
          <Route path="/resources/food-truck-selling-faq" element={<PageTransition><FoodTruckSellingFaq /></PageTransition>} />

          {/* Commercial kitchen rental landing page */}
          <Route path="/rent-my-commercial-kitchen" element={<PageTransition><RentMyCommercialKitchen /></PageTransition>} />
          
          {/* Enterprise onboarding for multi-kitchen operators */}
          <Route path="/enterprise-onboarding" element={<PageTransition><EnterpriseOnboarding /></PageTransition>} />
          
          {/* Pricing Calculator */}
          <Route path="/pricing-calculator" element={<PageTransition><PricingCalculator /></PageTransition>} />
          
          {/* Kitchen Earnings Calculator - Google Ads Landing Page */}
          <Route path="/kitchen-earnings-calculator" element={<PageTransition><KitchenEarningsCalculator /></PageTransition>} />
          
          {/* Payments & Protection */}
          <Route path="/payments" element={<PageTransition><Payments /></PageTransition>} />
          <Route path="/identity-verification" element={<PageTransition><IdentityVerificationInfo /></PageTransition>} />
          
          
          {/* Renter Landing Page */}
          <Route path="/start" element={<PageTransition><StartFoodBusiness /></PageTransition>} />
          <Route path="/homepage2" element={<PageTransition><Homepage2 /></PageTransition>} />
          
          {/* Rental Manager */}
          <Route path="/rentals" element={<PageTransition><Rentals /></PageTransition>} />
          
          {/* Blog */}
          <Route path="/blog" element={<PageTransition><Blog /></PageTransition>} />
          <Route path="/blog/:slug" element={<PageTransition><BlogPost /></PageTransition>} />
          <Route path="/blog/category/:category" element={<PageTransition><BlogCategory /></PageTransition>} />
          <Route path="/subscribe" element={<PageTransition><Subscribe /></PageTransition>} />
          
          {/* Programmatic SEO: category + city + mode pages */}
          <Route path="/rent/:categorySlug/:cityStateSlug" element={<PageTransition><CategoryCityPage mode="rent" /></PageTransition>} />
          {/* Legacy duplicate rental path → canonical city rental page */}
          <Route path="/houston/food-trucks-for-rent" element={<Navigate to="/rent/food-trucks/houston-tx" replace />} />
          <Route path="/buy/:categorySlug/:cityStateSlug" element={<PageTransition><CategoryCityPage mode="buy" /></PageTransition>} />

          {/* Food truck prices data hub — evergreen buyer research asset */}
          <Route path="/food-truck-prices" element={<PageTransition><FoodTruckPrices /></PageTransition>} />

          {/* SEO category index pages — crawlable listing grids */}
          {CATEGORY_INDEX_CONFIGS.map((cfg) => (
            <Route
              key={cfg.path}
              path={cfg.path}
              element={<PageTransition><CategoryIndex config={cfg} /></PageTransition>}
            />
          ))}

          {/* SEO specialty category hubs (coffee / ice cream) */}
          {SPECIALTY_CATEGORY_CONFIGS.map((cfg) => (
            <Route
              key={cfg.path}
              path={cfg.path}
              element={<PageTransition><CategoryIndex config={cfg} /></PageTransition>}
            />
          ))}

          {/* SEO city/category landing pages — crawlable, city-filtered listing grids */}
          {CITY_CATEGORY_CONFIGS.map((cfg) => (
            <Route
              key={cfg.path}
              path={cfg.path}
              element={<PageTransition><CategoryIndex config={cfg} /></PageTransition>}
            />
          ))}

          {/* Fallbacks for old/unknown location links: send to the closest real page instead of a 404 */}
          <Route path="/food-trailers-for-sale/:slug" element={<Navigate to="/food-trailers-for-sale" replace />} />
          <Route path="/food-trucks-for-sale/:slug" element={<Navigate to="/food-trucks-for-sale" replace />} />
          <Route path="/:citySlug/list" element={<Navigate to="/list" replace />} />
          <Route path="/dashboard/home" element={<Navigate to="/dashboard" replace />} />

          {/* Cities hub page */}
          <Route path="/cities" element={<PageTransition><Cities /></PageTransition>} />
          
          {/* City landing pages - must come BEFORE the dynamic :citySlug route */}
          <Route path="/houston/list" element={<PageTransition><HoustonList /></PageTransition>} />
          <Route path="/houston/browse" element={<PageTransition><HoustonBrowse /></PageTransition>} />
          <Route path="/houston/list-food-truck" element={<PageTransition><HoustonListFoodTruck /></PageTransition>} />
          <Route path="/houston/list-food-trailer" element={<PageTransition><HoustonListFoodTrailer /></PageTransition>} />
          <Route path="/houston/list-vendor-space" element={<PageTransition><HoustonListVendorSpace /></PageTransition>} />
          <Route path="/los-angeles/list" element={<PageTransition><LosAngelesList /></PageTransition>} />
          <Route path="/los-angeles/browse" element={<PageTransition><LosAngelesBrowse /></PageTransition>} />
          <Route path="/los-angeles/list-food-truck" element={<PageTransition><LosAngelesListFoodTruck /></PageTransition>} />
          <Route path="/los-angeles/list-food-trailer" element={<PageTransition><LosAngelesListFoodTrailer /></PageTransition>} />
          <Route path="/los-angeles/list-vendor-space" element={<PageTransition><LosAngelesListVendorSpace /></PageTransition>} />
          <Route path="/dallas/list" element={<PageTransition><DallasList /></PageTransition>} />
          <Route path="/dallas/browse" element={<PageTransition><DallasBrowse /></PageTransition>} />
          <Route path="/dallas/list-food-truck" element={<PageTransition><DallasListFoodTruck /></PageTransition>} />
          <Route path="/dallas/list-food-trailer" element={<PageTransition><DallasListFoodTrailer /></PageTransition>} />
          <Route path="/dallas/list-vendor-space" element={<PageTransition><DallasListVendorSpace /></PageTransition>} />
          <Route path="/phoenix/list" element={<PageTransition><PhoenixList /></PageTransition>} />
          <Route path="/phoenix/browse" element={<PageTransition><PhoenixBrowse /></PageTransition>} />
          <Route path="/phoenix/list-food-truck" element={<PageTransition><PhoenixListFoodTruck /></PageTransition>} />
          <Route path="/phoenix/list-food-trailer" element={<PageTransition><PhoenixListFoodTrailer /></PageTransition>} />
          <Route path="/phoenix/list-vendor-space" element={<PageTransition><PhoenixListVendorSpace /></PageTransition>} />
          
          {/* Dynamic city SEO pages - catches valid city slugs like /houston, /dallas */}
          <Route path="/:citySlug/browse" element={<PageTransition><CityBrowseBySlug /></PageTransition>} />
          <Route path="/:citySlug" element={<PageTransition><DynamicCityPage /></PageTransition>} />
          
          {/* MCP OAuth consent — must be routable so external clients complete authorization */}
          <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />

          {/* Explicit 404 route */}
          <Route path="/404" element={<PageTransition><NotFound /></PageTransition>} />

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

// Global unhandled rejection handler
const useGlobalErrorHandler = () => {
  useEffect(() => {
    const handleRejection = (event: PromiseRejectionEvent) => {
      console.error("Unhandled rejection:", event.reason);
      
      // Don't show toast for chunk loading errors (handled by vite:preloadError)
      const message = event.reason?.message || String(event.reason);
      if (message.includes('Loading chunk') || message.includes('module script')) {
        return;
      }
      
      toast.error("An error occurred. Please try again.");
      event.preventDefault();
    };

    window.addEventListener("unhandledrejection", handleRejection);
    return () => window.removeEventListener("unhandledrejection", handleRejection);
  }, []);
};

const AppContent = () => {
  const { pathname } = useLocation();
  const isBuildStudio = pathname.startsWith('/build-studio');
  // Keep the same Atlas instance mounted while it helps a visitor navigate.
  const showAtlas = atlasOn;
  useGlobalErrorHandler();
  useOfflineQueueSync();
  useListingsLiveSync();
  useNativeNavigation();


  return (
    <>
      <NativePushLifecycle />
      <ScrollToTop />
      <BuyerMatchAttribution />
      <OfflineBanner />
      <Toaster />
      <Sonner />
      <CookieConsent />

      {!isBuildStudio && <GoogleOneTap />}
      
      
      <AnimatedRoutes />
      {!isBuildStudio && <MobileBottomNav />}
      <Suspense fallback={null}>
        {!isBuildStudio && showAtlas && <AtlasAgent />}
        {!isBuildStudio && <AllisonAgent />}
      </Suspense>
    </>
  );
};

const App = () => (
  <ErrorBoundary>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthProvider>
            <PhoneVerificationPrompt><LegalNamePrompt><AppContent /></LegalNamePrompt></PhoneVerificationPrompt>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </ErrorBoundary>
);

export default App;
