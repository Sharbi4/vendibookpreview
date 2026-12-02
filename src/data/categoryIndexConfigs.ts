import type { CategoryIndexConfig } from '@/pages/CategoryIndex';
import { BUYER_HUB_CONTENT } from '../../supabase/functions/_shared/buyerSeoContent';
import { USED_CONDITION_VALUES } from '@/lib/listings/condition';

const truckFaqs = [
  {
    q: 'How do I find food trucks for sale on Vendibook?',
    a: 'Browse listings on this page or use the advanced search to filter by city, price, and equipment. Each listing shows the photos, specs, and details its seller provided — confirm anything important with the seller before you commit.',
  },
  {
    q: 'Can I rent a food truck before buying one?',
    a: 'Yes. Many operators rent a truck first to validate their concept before committing to a purchase. Vendibook supports daily, weekly, and monthly rentals.',
  },
  {
    q: 'What should I check before buying a used food truck?',
    a: 'Inspect the generator, refrigeration, propane lines, and kitchen equipment. Ask for service records and confirm the truck meets your local health department code.',
  },
  {
    q: 'Can I list my food truck on Vendibook?',
    a: 'Yes — listing is free. Add photos, price, and availability and start receiving inquiries within minutes.',
  },
  {
    q: 'Are food trailers cheaper than food trucks?',
    a: 'Generally yes. Food trailers cost less to buy and insure than self-propelled trucks, though you need a tow vehicle and a parking arrangement.',
  },
];

const trailerFaqs = [
  {
    q: 'What size food trailer should I get?',
    a: 'Most operators start with a 14–20 ft trailer for a focused menu, and step up to 24–32 ft for full kitchens or multi-station concepts.',
  },
  {
    q: 'Do I need a special license to tow a food trailer?',
    a: 'In most states a standard driver license covers trailers under 10,000 lbs GVWR. Heavier or commercial use may require additional endorsements — check your state DMV.',
  },
  {
    q: 'Can I rent a food trailer for a single weekend event?',
    a: 'Yes. Many Vendibook hosts offer 1–3 day rentals for festivals, weddings, and pop-ups, with optional delivery.',
  },
  {
    q: 'How much does a food trailer cost?',
    a: 'Used trailers start around $10,000. Fully built-out new trailers run $30,000–$80,000+ depending on size and equipment.',
  },
];

const kitchenFaqs = [
  {
    q: 'What is a shared kitchen?',
    a: 'A licensed commercial kitchen rented by multiple food businesses by the hour, day, or month. Ideal for caterers, delivery-only brands, packaged food producers, and food trucks needing commissary space.',
  },
  {
    q: 'Do I need a shared kitchen to run a food truck?',
    a: 'Most cities require food trucks to use a commissary kitchen for prep, water fill, and waste disposal. Vendibook helps you find compliant kitchens nearby.',
  },
  {
    q: 'How much does shared kitchen rental cost?',
    a: 'Hourly rates run $15–$45/hour in most US markets. Monthly memberships range from $300 to $2,500 depending on hours and storage included.',
  },
  {
    q: 'Can I store equipment and ingredients at a shared kitchen?',
    a: 'Most shared kitchens offer dry, refrigerated, and frozen storage as add-ons. Confirm storage availability and pricing with the host before booking.',
  },
];

export const CATEGORY_INDEX_CONFIGS: CategoryIndexConfig[] = [
  // FOOD TRUCKS
  {
    path: '/food-trucks',
    category: 'food_truck',
    mode: 'any',
    businessTypeNav: true,
    h1: 'Food Trucks for Sale & Rent',
    title: 'Food Trucks for Sale & Rent | Vendibook',
    description:
      'Browse food trucks for sale and rent on Vendibook. Compare prices, photos, locations, and mobile food business assets from verified marketplace listings.',
    intro:
      'Browse food trucks available for rent or sale through Vendibook. Compare listings by location, price, photos, and business use case, whether you are launching a new food business, expanding operations, or selling an existing truck.',
    faqs: truckFaqs,
    related: [
      { href: '/food-trucks-for-sale', label: 'Food trucks for sale' },
      { href: '/food-trucks-for-rent', label: 'Food trucks for rent' },
      { href: '/food-trailers', label: 'Food trailers' },
      { href: '/shared-kitchens', label: 'Shared kitchens' },
      { href: '/sell-my-food-truck', label: 'Sell my food truck' },
      { href: '/tools/startup-guide', label: 'Food truck startup guide' },
    ],
  },
  {
    path: '/food-trucks-for-sale',
    ...BUYER_HUB_CONTENT['/food-trucks-for-sale'],
    category: 'food_truck',
    mode: 'sale',
    businessTypeNav: true,
    related: [
      { href: '/food-trucks', label: 'All food trucks' },
      { href: '/food-trucks-for-rent', label: 'Rent before you buy' },
      { href: '/food-trailers-for-sale', label: 'Food trailers for sale' },
      { href: '/coffee-trucks-trailers-for-sale', label: 'Coffee trucks & trailers for sale' },
      { href: '/ice-cream-trucks-trailers-for-sale', label: 'Ice cream trucks & trailers for sale' },
      { href: '/sell-my-food-truck', label: 'Sell my food truck' },
      { href: '/food-truck-prices', label: 'Food truck prices & cost calculator' },
      { href: '/how-to-buy-a-food-truck', label: 'How to buy a food truck' },
      { href: '/used-food-trucks-for-sale', label: 'Used food trucks for sale' },
      { href: '/tools/food-truck-startup-costs-2026', label: '2026 startup costs' },
    ],
  },
  {
    path: '/food-trucks-for-rent',
    category: 'food_truck',
    categories: ['food_truck', 'food_trailer'],
    mode: 'rent',
    h1: 'Food Trucks & Food Trailers for Rent',
    title: 'Food Trucks for Rent to Operate | Compare Rentals | Vendibook',
    description:
      'Find a food truck for rent to operate your business. Compare owner-listed trucks and trailers, equipment, locations and rental rates. Check terms for your dates.',
    intro:
      'Looking to rent a food truck to sell food? Compare owner-listed food trucks and concession trailers for your own business, pop-up or seasonal operation. Start with location and kitchen equipment, then check the listed rates and ask the host to confirm availability, minimum rental period and requirements for your dates.',
    clarification:
      'This is equipment rental: you rent the truck or trailer and operate it yourself for your own food business. Looking to hire a truck to cater an event instead? Contact the owner through any listing to ask about staffed services.',
    sections: [
      {
        heading: 'Food trucks for rent',
        paragraphs: [
          'A self-propelled food truck combines a vehicle and mobile kitchen. Before renting, compare the listed cooking equipment with your menu and confirm refrigeration, power, water, driving requirements and maintenance responsibilities with the host. Renting equipment does not include permission to operate at a particular site.',
        ],
        links: [
          { href: '/search?category=food_truck&mode=rent', label: 'Search food trucks for rent' },
          { href: '/rent/food-trucks/houston-tx', label: 'Food trucks for rent in Houston' },
          { href: '/rent/food-trucks/los-angeles-ca', label: 'Food trucks for rent in Los Angeles' },
          { href: '/rent/food-trucks/miami-fl', label: 'Food trucks for rent in Miami' },
        ],
      },
      {
        heading: 'Food trailers for rent',
        paragraphs: [
          'Compare food trailers and concession trailers when you have a suitable tow vehicle or can arrange delivery. Confirm loaded trailer weight, hitch compatibility, braking requirements, equipment, and the pickup or delivery plan with the owner. Compare the complete rental cost with a self-propelled truck for the same dates.',
        ],
        links: [
          { href: '/food-trailers-for-rent', label: 'Browse food trailers for rent' },
          { href: '/rent/food-trailers/miami-fl', label: 'Food trailers for rent in Miami' },
          { href: '/rent/food-trailers/houston-tx', label: 'Food trailers for rent in Houston' },
        ],
      },
      {
        heading: 'Daily, weekly, or monthly: compare the full rental cost',
        paragraphs: [
          'Compare rates for the same rental period: a daily asking rate is not a monthly quote. Daily rentals can fit a short event; weekly or monthly arrangements can fit a concept test or seasonal schedule. Check the available dates and minimum rental period on the listing, then ask the owner to confirm the full cost for your dates.',
          'Before reserving, confirm included equipment, pickup and return times, delivery availability and charges, cleaning, fuel, mileage, insurance requirements, and any security deposit. These vary by listing. Review the booking total and cancellation terms before paying; a message about dates is not a confirmed reservation.',
        ],
      },
      {
        heading: 'Long-term rentals & leasing',
        paragraphs: [
          'Need a food truck for a full season or longer? Ask the host whether the listing supports your rental period and request terms for mileage, maintenance, insurance and early return. Do not assume a daily rate can be multiplied into a monthly quote. A rental does not transfer ownership or imply a rent-to-own agreement; compare purchase and financing options if ownership is your goal.',
        ],
      },
      {
        heading: 'Food truck rentals for businesses',
        paragraphs: [
          'Entrepreneurs and operators rent commercial food trucks and trailers on Vendibook for practical reasons: testing a food truck concept before buying, expanding an existing food business into new events, covering temporary replacement equipment, running seasonal operations, trying a market before committing, or operating while a permanent build is completed. Filter by location and message owners directly about your use case.',
        ],
        links: [
          { href: '/tools/startup-guide', label: 'Food truck startup guide' },
          { href: '/tools/permitpath', label: 'Permit & licensing checklist' },
        ],
      },
      {
        heading: 'Should you rent or buy a food truck?',
        paragraphs: [
          'Renting may make sense when you are testing a concept, need equipment temporarily, want to reduce upfront investment, or operate seasonally. Buying may make sense when you operate long term, want to customize the equipment, prefer building equity in the asset, or need consistent permanent availability. Many Vendibook operators rent first and buy once the concept is proven.',
        ],
        links: [
          { href: '/food-trucks-for-sale', label: 'Food trucks for sale' },
          { href: '/food-trailers-for-sale', label: 'Food trailers for sale' },
        ],
      },
      {
        heading: 'Thinking about buying instead?',
        paragraphs: [
          'Explore food trucks and trailers for sale and view available financing options for qualifying purchases. Financing is provided by third-party lending partners, is subject to approval, and is not available on every listing.',
        ],
        links: [
          { href: 'https://financing.approvepayments.com/vendibook', label: 'Explore financing options' },
          { href: '/tools/pricepilot', label: 'Check equipment value with PricePilot' },
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I rent a food truck for my business?',
        a: 'Yes. Vendibook is a marketplace where owners list food trucks and food trailers for rent. You browse available equipment, compare rates and terms, and book directly with the owner for your own business use.',
      },
      {
        q: 'Can I rent a food trailer instead of a truck?',
        a: 'Yes. Compare the food trailers and concession trailers listed here with trucks for the same dates. Confirm loaded weight, tow-vehicle capacity, hitch and brake requirements, or ask the host whether delivery is available. Neither delivery nor towing compatibility is guaranteed.',
      },
      {
        q: 'Can I rent a food truck monthly?',
        a: 'Monthly availability depends on the listing and your dates. Check any listed monthly rate, minimum rental period and cancellation terms, then ask the host to confirm the complete quote and responsibilities. A daily rate is not a monthly quote.',
      },
      {
        q: 'How much does it cost to rent a food truck?',
        a: 'Cost depends on the vehicle or trailer type, location, rental term, equipment, condition, and included amenities. Each listing shows the owner\'s current rates, so you can compare real options side by side rather than relying on generic averages.',
      },
      {
        q: 'Can I rent a food truck for a startup business?',
        a: 'Yes — renting is a common way to launch. Availability and owner requirements vary by listing; some owners ask for proof of permits or insurance before handing over the keys. Message the owner through the listing to confirm their requirements.',
      },
      {
        q: 'Are these catering food trucks?',
        a: 'The listings on this page are equipment rentals for business use — you rent the truck or trailer and operate it yourself. If you want a staffed truck to cater an event, message an owner through their listing to ask whether they offer staffed services.',
      },
      {
        q: 'Can I buy a truck instead of renting?',
        a: 'Yes. Vendibook lists food trucks and food trailers for sale nationwide, and financing options are available for qualifying purchases through third-party lending partners, subject to approval.',
      },
    ],
    related: [
      { href: '/food-trucks-for-rent/texas', label: 'Food trucks for rent in Texas' },
      { href: '/food-trucks-for-rent/florida', label: 'Food trucks for rent in Florida' },
      { href: '/food-trucks-for-rent/california', label: 'Food trucks for rent in California' },
      { href: '/food-trailers-for-rent', label: 'Food trailers for rent' },
      { href: '/food-trucks-for-sale', label: 'Food trucks for sale' },
      { href: '/shared-kitchens-for-rent', label: 'Shared kitchens for rent' },
      { href: '/rent-out-my-food-truck', label: 'Rent out your food truck' },
    ],
  },
  // FOOD TRAILERS
  {
    path: '/food-trailers',
    category: 'food_trailer',
    mode: 'any',
    businessTypeNav: true,
    h1: 'Food Trailers for Sale & Rent',
    title: 'Food Trailers for Sale & Rent | Vendibook',
    description:
      'Browse food trailers for sale and rent on Vendibook. Concession trailers, BBQ trailers, and full mobile kitchens from verified sellers and hosts.',
    intro:
      'Compare food trailers available for sale or rent across the US. Lower startup costs than food trucks, easier permitting, and ideal for festivals, breweries, and weekend pop-ups.',
    faqs: trailerFaqs,
    related: [
      { href: '/food-trailers-for-sale', label: 'Food trailers for sale' },
      { href: '/food-trailers-for-rent', label: 'Food trailers for rent' },
      { href: '/food-trucks', label: 'Food trucks' },
      { href: '/shared-kitchens', label: 'Shared kitchens' },
      { href: '/tools/startup-guide', label: 'Food truck startup guide' },
    ],
  },
  {
    path: '/food-trailers-for-sale',
    ...BUYER_HUB_CONTENT['/food-trailers-for-sale'],
    category: 'food_trailer',
    mode: 'sale',
    businessTypeNav: true,
    related: [
      { href: '/food-trailers', label: 'All food trailers' },
      { href: '/food-trailers-for-rent', label: 'Rent before you buy' },
      { href: '/food-trucks-for-sale', label: 'Food trucks for sale' },
      { href: '/coffee-trucks-trailers-for-sale', label: 'Coffee trucks & trailers for sale' },
      { href: '/ice-cream-trucks-trailers-for-sale', label: 'Ice cream trucks & trailers for sale' },
      { href: '/food-truck-prices', label: 'Food trailer prices & cost data' },
      { href: '/how-to-buy-a-food-truck', label: 'How to buy a food truck or trailer' },
      { href: '/sell-my-food-truck', label: 'Sell my trailer or truck' },
    ],
  },
  {
    path: '/used-food-trucks-for-sale',
    ...BUYER_HUB_CONTENT['/used-food-trucks-for-sale'],
    category: 'food_truck',
    mode: 'sale',
    conditions: USED_CONDITION_VALUES,
    inventoryNoun: 'used food trucks',
    breadcrumbParent: { name: 'Food Trucks for Sale', href: '/food-trucks-for-sale' },
    searchHrefOverride: '/search?category=food_truck&mode=sale',
    related: [
      { href: '/food-trucks-for-sale', label: 'All food trucks for sale' },
      { href: '/food-trailers-for-sale', label: 'Food trailers for sale' },
      { href: '/how-to-buy-a-food-truck', label: 'How to buy a food truck' },
      { href: '/food-truck-prices', label: 'Food truck prices' },
      { href: '/food-trucks-for-rent', label: 'Rent before you buy' },
    ],
  },
  {
    path: '/food-trailers-for-rent',
    category: 'food_trailer',
    mode: 'rent',
    h1: 'Food Trailers for Rent',
    title: 'Food Trailer Rental: Concession Trailers for Rent | Vendibook',
    description:
      'Compare food trailer rentals and concession trailers for rent from owners. See listed daily, weekly and monthly rates, equipment, photos and pickup or delivery terms.',
    intro:
      'Compare food trailer rentals for a market, festival season, pop-up or full-time operation. Each concession trailer for rent is listed by its owner with photos, kitchen equipment and the owner\'s asking rates, so you can shortlist trailers near you and confirm dates, pickup or delivery and the full booking total before you pay.',
    clarification:
      'This is equipment rental: you rent the trailer and operate it yourself. Rental terms — daily, weekly, or monthly — are set by each owner and shown on the listing.',
    sections: [
      {
        heading: 'Food trailer rental terms: daily, weekly, and monthly',
        paragraphs: [
          'Owners set rental periods and minimum stays. Compare available daily, weekly, or monthly terms for your dates rather than multiplying one advertised rate. Confirm the total with the host, including any delivery, setup, cleaning, or deposit requirements. Availability and included services vary by listing.',
          'Every rate shown on a listing is the owner\'s own asking rate. There is no generic price sheet: compare the live listings on this page rather than an industry average.',
        ],
        links: [
          { href: '/search?category=food_trailer&mode=rent', label: 'Search all food trailers for rent' },
        ],
      },
      {
        heading: 'Rent a food trailer by city',
        paragraphs: [
          'Trailer rental demand concentrates in a handful of markets. Browse city pages for local inventory, or use the listings on this page to compare nationwide options and arrange delivery.',
        ],
        links: [
          { href: '/rent/food-trailers/los-angeles-ca', label: 'Food trailers for rent in Los Angeles' },
          { href: '/rent/food-trailers/houston-tx', label: 'Food trailers for rent in Houston' },
          { href: '/rent/food-trailers/miami-fl', label: 'Food trailers for rent in Miami' },
          { href: '/rent/food-trailers/atlanta-ga', label: 'Food trailers for rent in Atlanta' },
          { href: '/food-trucks-for-rent', label: 'Food trucks for rent nationwide' },
        ],
      },
      {
        heading: 'Food trailer rental prices: what changes the cost',
        paragraphs: [
          'Food trailer rental prices are set by each owner, so compare listings rather than a published average. Size, kitchen equipment (fryers, flat-tops, hood and fire suppression, refrigeration), generator or shore power, condition, location and rental length all change the rate. Longer terms may carry a different rate than a single weekend — check what each listing shows for your dates.',
          'When you book on Vendibook, checkout shows an itemized total before you pay: rent, the renter service fee, any applicable tax and the refundable security deposit. Ask the owner up front about delivery, setup, cleaning, propane and mileage so nothing is a surprise.',
        ],
        links: [
          { href: '/search?category=food_trailer&mode=rent', label: 'Compare listed food trailer rental rates' },
        ],
      },
      {
        heading: 'Concession trailer rentals near you',
        paragraphs: [
          'Searching for food trailer rentals near me? Start with the city pages below or search by your location. If the closest trailer is a few hours away, ask the owner whether they deliver, what delivery costs, and who handles towing, setup and return. Local health departments set their own mobile food rules, so confirm what your county requires before your first event.',
        ],
        links: [
          { href: '/rent/food-trailers/houston-tx', label: 'Concession trailers for rent in Houston' },
          { href: '/rent/food-trailers/miami-fl', label: 'Concession trailers for rent in Miami' },
          { href: '/rent/food-trailers/los-angeles-ca', label: 'Concession trailers for rent in Los Angeles' },
          { href: '/tools/permitpath', label: 'Check local permit requirements' },
        ],
      },
      {
        heading: 'Food trailer leasing and rent-to-own',
        paragraphs: [
          'For a longer food trailer lease, ask the owner whether the listing supports monthly or seasonal terms and agree on maintenance, insurance, mileage and early return in writing. A Vendibook rental does not transfer ownership and is not a rent-to-own agreement. If owning the trailer is the goal, compare food trailers for sale; financing for purchases is available to apply for through APPROVE, where lenders decide any offer and terms.',
        ],
        links: [
          { href: '/food-trailers-for-sale', label: 'Food trailers for sale' },
          { href: '/financing', label: 'Financing for a purchase' },
        ],
      },
      {
        heading: 'What to check before you rent a concession trailer',
        paragraphs: [
          'Confirm the tow requirements against your vehicle — hitch class, weight, and brake controller. Check the power and water setup: generator size, shore-power hookup, fresh and grey tank capacity, and whether a three-compartment sink is fitted. Ask the owner about health-department compliance in your county, insurance expectations, and whether delivery and setup are offered. All of it can be settled in the listing conversation before you book.',
        ],
        links: [
          { href: '/tools/permitpath', label: 'Permit & licensing checklist' },
          { href: '/tools/startup-guide', label: 'Mobile food startup guide' },
        ],
      },
      {
        heading: 'Rent now, or buy instead?',
        paragraphs: [
          'Renting keeps upfront cost low while you validate a concept, cover a season, or wait on a build. Buying makes sense once the concept is proven and you want to customize the equipment and build equity. Many Vendibook operators rent a trailer first and purchase once the numbers work.',
        ],
        links: [
          { href: '/food-trailers-for-sale', label: 'Food trailers for sale' },
          { href: '/food-truck-prices', label: 'Food truck & trailer price data' },
          { href: '/rent-out-my-food-truck', label: 'Rent out your own trailer' },
        ],
      },
    ],
    faqs: [
      ...trailerFaqs,
      {
        q: 'Can I rent a food trailer monthly?',
        a: 'Often, yes. Many owners offer monthly food trailer rental terms alongside daily and weekly rates. Terms are set per listing — review the listing or message the owner to structure a longer arrangement.',
      },
      {
        q: 'How much does it cost to rent a food trailer?',
        a: 'Cost depends on trailer size, location, rental term, equipment, and condition. Each Vendibook listing shows the owner\'s current rates so you can compare real options.',
      },
      {
        q: 'Is there a deposit to rent a food trailer?',
        a: 'Many listings require a refundable security deposit. On Vendibook it is shown as its own line in the checkout total and is reviewed after the trailer is returned, based on the rental terms and return condition.',
      },
      {
        q: 'Can I rent a food trailer and buy it later?',
        a: 'A rental does not transfer ownership or count toward a purchase. If you decide to buy, browse food trailers for sale or ask an owner whether they will list the trailer for sale separately.',
      },
    ],
    related: [
      { href: '/food-trailers', label: 'All food trailers' },
      { href: '/food-trucks-for-rent', label: 'Food trucks for rent' },
      { href: '/food-trailers-for-sale', label: 'Food trailers for sale' },
      { href: '/rent/food-trailers/miami-fl', label: 'Food trailers for rent in Miami' },
      { href: '/rent/food-trailers/houston-tx', label: 'Food trailers for rent in Houston' },
      { href: '/rent-out-my-food-truck', label: 'Rent out your trailer' },
    ],
  },
  // SHARED / GHOST KITCHENS
  {
    path: '/shared-kitchens',
    category: 'ghost_kitchen',
    mode: 'any',
    h1: 'Shared Commercial Kitchens',
    title: 'Shared Commercial Kitchens for Rent | Vendibook',
    description:
      'Find shared commercial kitchens, commissaries, and ghost kitchens for rent on Vendibook. Hourly, daily, and monthly rentals with verified hosts.',
    intro:
      'Browse shared commercial kitchens, ghost kitchens, and commissaries for rent across the US. Ideal for caterers, food trucks needing commissary space, delivery-only brands, and packaged food producers.',
    faqs: kitchenFaqs,
    related: [
      { href: '/shared-kitchens-for-rent', label: 'Shared kitchens for rent' },
      { href: '/ghost-kitchens', label: 'Ghost kitchens' },
      { href: '/food-trucks', label: 'Food trucks' },
      { href: '/food-trailers', label: 'Food trailers' },
      { href: '/rent-my-commercial-kitchen', label: 'Rent out my kitchen' },
      { href: '/tools/permitpath', label: 'Permits & licensing' },
    ],
  },
  {
    path: '/shared-kitchens-for-rent',
    category: 'ghost_kitchen',
    mode: 'rent',
    h1: 'Shared Commercial Kitchens for Rent',
    title: 'Shared Kitchens for Rent — Hourly, Daily, Monthly | Vendibook',
    description:
      'Rent a shared commercial kitchen by the hour, day, or month. Verified commissaries and ghost kitchens with storage, equipment, and licensing in place.',
    intro:
      'Rent a fully-licensed commercial kitchen near you. Filter by hours, equipment, and storage options. Perfect for caterers, food truck commissary needs, and delivery-only brands.',
    faqs: kitchenFaqs,
    related: [
      { href: '/shared-kitchens', label: 'All shared kitchens' },
      { href: '/ghost-kitchens', label: 'Ghost kitchens' },
      { href: '/food-trucks-for-rent', label: 'Food trucks for rent' },
      { href: '/tools/permitpath', label: 'Permits & licensing' },
      { href: '/tools/startup-guide', label: 'Startup guide' },
    ],
  },
  {
    path: '/ghost-kitchens',
    category: 'ghost_kitchen',
    mode: 'any',
    h1: 'Ghost Kitchens for Rent',
    title: 'Ghost Kitchens for Rent | Delivery-Only Kitchen Space | Vendibook',
    description:
      'Find ghost kitchens for rent on Vendibook. Delivery-only commercial kitchen space for cloud restaurant brands, virtual concepts, and catering operations.',
    intro:
      'Launch a delivery-only brand from a ghost kitchen. Browse licensed kitchen space optimized for third-party delivery and pickup, with flexible terms and verified hosts.',
    faqs: kitchenFaqs,
    related: [
      { href: '/shared-kitchens', label: 'All shared kitchens' },
      { href: '/shared-kitchens-for-rent', label: 'Shared kitchens for rent' },
      { href: '/food-trucks', label: 'Food trucks' },
      { href: '/rent-my-commercial-kitchen', label: 'Rent out my kitchen' },
    ],
  },
  // VENDOR SPACES
  {
    path: '/vendor-spaces',
    category: 'vendor_space',
    mode: 'any',
    h1: 'Vendor Spaces for Rent',
    title: 'Vendor Spaces for Rent | Prime Vending Locations | Vendibook',
    description:
      'Find vendor spaces and vending locations for rent on Vendibook. Brewery patios, food parks, event venues, and high-traffic lots from verified property owners.',
    intro:
      'Browse vendor spaces and prime vending locations available for food trucks, trailers, and mobile vendors. Filter by city, availability, and lot features — book directly with verified property owners.',
    faqs: [
      {
        q: 'What is a vendor space on Vendibook?',
        a: 'A vendor space is a pre-approved location where mobile food vendors can park and operate — such as brewery patios, office park lots, food truck parks, and event venues. Hosts list available spots with pricing, hours, and amenities.',
      },
      {
        q: 'How much does a vendor space cost?',
        a: 'Vendor space pricing varies by location and market. Expect $50–$200/day for single-day spots, or $500–$2,000/month for recurring weekly slots in high-traffic areas.',
      },
      {
        q: 'Do I need a permit to use a vendor space?',
        a: 'Most vendor spaces are on private property with pre-approved vending rights, but you still need your city mobile food vendor permit and health certifications. The host can advise on local requirements.',
      },
      {
        q: 'Can I book a vendor space for a single day?',
        a: 'Yes — many Vendibook vendor spaces support daily booking for events, pop-ups, or one-off vending. Look for listings with daily pricing and instant booking.',
      },
    ],
    related: [
      { href: '/food-trucks', label: 'Food trucks' },
      { href: '/food-trailers', label: 'Food trailers' },
      { href: '/shared-kitchens', label: 'Shared kitchens' },
      { href: '/sell-my-food-truck', label: 'Sell my food truck' },
    ],
  },
];
