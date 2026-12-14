export type ProjectCategory =
  | "ecommerce"
  | "erp-crm"
  | "ai-saas"
  | "mobile-apps"
  | "web-platforms";

export type DemoMode =
  | "live-iframe"
  | "interactive-sandbox"
  | "guided-viewport"
  | "mobile-showcase";

export type SandboxId =
  | "himalaya"
  | "organic-hills"
  | "mel-ayurveda"
  | "penta-pure"
  | "convoza"
  | "pulsedm"
  | "talknex";

export interface PortfolioProject {
  id: string;
  name: string;
  category: ProjectCategory;
  featured: boolean;
  sector: string;
  tagline: string;
  problemSolved: string;
  whatWeEngineered: string;
  deliverables: string[];
  liveUrl?: string;
  storeUrl?: string;
  demoMode: DemoMode;
  sandboxId?: SandboxId;
  screenshot?: string;
  secondaryScreenshot?: string;
  appIcon?: string;
  inHouse?: boolean;
}

export interface CategoryMeta {
  id: ProjectCategory;
  index: string;
  label: string;
  shortLabel: string;
  headline: string;
  summary: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "ecommerce",
    index: "01",
    label: "E-Commerce & D2C",
    shortLabel: "E-COM",
    headline: "Conversion-Engineered Storefronts.",
    summary:
      "Fast D2C shopping experiences built around product discovery, trust clarity, wishlists, and low-friction mobile checkout.",
  },
  {
    id: "erp-crm",
    index: "02",
    label: "Enterprise ERP & CRM",
    shortLabel: "ERP & CRM",
    headline: "Custom Operational Software.",
    summary:
      "Role-based business command centers unifying sales pipelines, daily delivery routes, billing reconciliation, and field operations.",
  },
  {
    id: "ai-saas",
    index: "03",
    label: "AI & In-House SaaS",
    shortLabel: "AI & SAAS",
    headline: "Autonomous Messaging, Voice & Intelligence.",
    summary:
      "Production software we build and run ourselves alongside client AI products for WhatsApp, Instagram, multilingual voice, and learning.",
  },
  {
    id: "mobile-apps",
    index: "04",
    label: "Mobile Applications",
    shortLabel: "MOBILE",
    headline: "Published Android & Cross-Platform Apps.",
    summary:
      "Live mobile applications spanning real-time 3D multiplayer gameplay, hostel operations, field sales administration, education, and community directories.",
  },
  {
    id: "web-platforms",
    index: "05",
    label: "Futuristic & Web Platforms",
    shortLabel: "WEB",
    headline: "Interactive Corporate, EV & Digital Platforms.",
    summary:
      "High-velocity corporate platforms, interactive calculators, real estate portals, event launchpads, and global advisory hubs.",
  },
];

export const PROJECTS: PortfolioProject[] = [
  // ===========================================================================
  // 01 · E-COMMERCE & D2C (6 Projects)
  // ===========================================================================
  {
    id: "dr-kinjal",
    name: "Dr. Kinjal",
    category: "ecommerce",
    featured: true,
    sector: "Clinical Skincare D2C",
    tagline: "Concern-based skincare discovery and friction-free mobile commerce.",
    problemSolved:
      "Shoppers hesitated to buy clinical skincare online when ingredient breakdowns and skin-concern guidance were buried across cluttered pages.",
    whatWeEngineered:
      "A clean direct-to-consumer storefront structured around skin concerns, transparent formulation details, streamlined cart controls, and fast mobile checkout.",
    deliverables: [
      "Concern-Based Filtering",
      "Ingredient Clarity",
      "Mobile Checkout Flow",
      "Catalog Management",
    ],
    liveUrl: "https://drkinjal.in/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-drkinjal.png",
  },
  {
    id: "fylex-watches",
    name: "Fylex Watches",
    category: "ecommerce",
    featured: true,
    sector: "Timepiece Brand D2C",
    tagline: "Editorial luxury watch showcase paired with clean wishlist and cart conversion.",
    problemSolved:
      "Watch buyers expect tactile brand presentation rather than generic discount grids — flat templates diluted brand equity and cart completion.",
    whatWeEngineered:
      "A visual-first timepiece storefront pairing moody editorial merchandising with quick variant selection, wishlist persistence, and direct checkout.",
    deliverables: [
      "Editorial Product Showcase",
      "Wishlist & Quick Cart",
      "Responsive Merchandising",
      "Order Flow",
    ],
    liveUrl: "https://fylexwatches.com/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-fylex.png",
  },
  {
    id: "my-apiqo-jewel",
    name: "My Apiqo Jewel",
    category: "ecommerce",
    featured: true,
    sector: "Fine Jewellery Retail",
    tagline: "Full-catalog jewellery commerce with seasonal lookbooks and structured filters.",
    problemSolved:
      "Large multi-category jewellery collections became slow and overwhelming on mobile screens, causing buyers to drop off before exploring seasonal lines.",
    whatWeEngineered:
      "A visual jewellery storefront with clean category architecture, seasonal collection showcases, crisp product imagery, and streamlined purchase flows.",
    deliverables: [
      "Seasonal Collections",
      "Category Filters",
      "Visual Product Grid",
      "Smooth Checkout",
    ],
    liveUrl: "https://myapiqojewel.com/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-apiqo.png",
  },
  {
    id: "nuts-and-nutrition",
    name: "Nuts and Nutrition",
    category: "ecommerce",
    featured: false,
    sector: "Health & Dry Fruits D2C",
    tagline: "Direct pantry commerce for dry fruits, seeds, and daily nutrition blends.",
    problemSolved:
      "Repeat wellness buyers needed a faster way to browse pack weights, compare nutrition items, and reorder staples online without phone coordination.",
    whatWeEngineered:
      "An intuitive specialty food storefront supporting pack-size variants, structured category browsing, and straightforward online checkout.",
    deliverables: [
      "Pack-Size Variants",
      "Nutrition Catalog",
      "Mobile Shopping UX",
      "Online Ordering",
    ],
    liveUrl: "https://nutsandnutrition.shop/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-nutsandnutrition.png",
  },
  {
    id: "knotelle-india",
    name: "Knotelle India",
    category: "ecommerce",
    featured: false,
    sector: "Artisan Gifting Store",
    tagline: "Boutique storefront for handcrafted crochet bouquets, bags, and custom gifts.",
    problemSolved:
      "Handcrafted gift makers struggled to capture customization preferences and showcase intricate product details through manual chat orders alone.",
    whatWeEngineered:
      "A tailored boutique e-commerce experience organized around gifting categories, handcrafted item galleries, and direct online checkout.",
    deliverables: [
      "Gifting Categories",
      "Artisan Product Galleries",
      "Custom Order Capture",
      "Direct Checkout",
    ],
    liveUrl: "https://knotelleindia.com/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-knotelle.png",
  },
  {
    id: "hoodifo-demo",
    name: "Hoodifo Demo",
    category: "ecommerce",
    featured: false,
    sector: "Streetwear Concept Store",
    tagline: "High-motion streetwear apparel retail experience built for visual engagement.",
    problemSolved:
      "Modern apparel brands needed an immersive storefront demonstration showcasing fluid navigation and bold editorial layout pacing.",
    whatWeEngineered:
      "A smooth-scrolling streetwear store experience designed around high-contrast apparel lookbooks and quick size/item exploration.",
    deliverables: [
      "Interactive Lookbook",
      "Editorial Apparel UX",
      "Motion Transitions",
      "Mobile Ready",
    ],
    liveUrl: "https://vardaansmartsolutions.com/hoodifo-demo",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-hoodifo.png",
  },

  // ===========================================================================
  // 02 · ENTERPRISE ERP & CUSTOM CRM (4 Flagship Systems)
  // ===========================================================================
  {
    id: "himalaya-crm",
    name: "Himalaya — Sales & Production CRM",
    category: "erp-crm",
    featured: true,
    sector: "Industrial B2B Manufacturing",
    tagline:
      "Eight-stage B2B commercial ERP connecting enquiries, lab samples, quotations, factory production, dispatch, and payment recovery.",
    problemSolved:
      "Industrial sales teams tracked enquiries, sample runs, quotations, factory production, deliveries, and pending receivables across disconnected spreadsheets — delaying quotes and hiding payment dues.",
    whatWeEngineered:
      "A unified eight-stage workflow platform (Leads → Follow-ups → Samples → Quotations → Orders → Production → Dispatch → Delivered) with return adjustments, live receivable ledgers, and 6-month conversion analytics.",
    deliverables: [
      "8-Stage Sales Pipeline",
      "Sample & Quote Tracking",
      "Production & Dispatch Sync",
      "Payment Recovery Ledger",
    ],
    demoMode: "interactive-sandbox",
    sandboxId: "himalaya",
    screenshot: "/media/crm/crm-himalaya-pipeline.jpg",
    secondaryScreenshot: "/media/crm/crm-himalaya-analytics.jpg",
  },
  {
    id: "organic-hills-erp",
    name: "Organic HILLS™ (Milk Mania) ERP",
    category: "erp-crm",
    featured: true,
    sector: "Daily Subscription Logistics",
    tagline:
      "Automated doorstep dairy ERP managing route demand, leave-day exclusions, vendor supply, COD cash, and leakage tickets.",
    problemSolved:
      "Daily doorstep delivery operators suffered billing disputes whenever subscribers paused deliveries on leave days, alongside cash-collection mismatches with riders and slow complaint resolution.",
    whatWeEngineered:
      "A real-time daily operations control center that automatically excludes customer leave days from route demand and monthly billing, reconciles incoming vendor supply against margin, tracks rider COD cash, and flags urgent pouch tickets.",
    deliverables: [
      "Auto Leave-Day Billing",
      "Vendor Supply vs. Margin",
      "Rider COD Reconciliation",
      "Leakage Support Queue",
    ],
    demoMode: "interactive-sandbox",
    sandboxId: "organic-hills",
    screenshot: "/media/crm/crm-organic-hills.jpg",
  },
  {
    id: "mel-ayurveda-crm",
    name: "Mel Ayurveda — Tele-Sales CRM",
    category: "erp-crm",
    featured: true,
    sector: "Wellness & Tele-Sales Ops",
    tagline:
      "Multi-panel commercial deck connecting paid-ad lead ingestion, clinical product verification, approvals, and live consultant leaderboards.",
    problemSolved:
      "High-volume wellness tele-sales teams lacked campaign-to-order attribution across paid social channels, faced handoff delays between consultants and verification staff, and had no live view of daily booked billing.",
    whatWeEngineered:
      "A multi-panel executive control deck uniting ad-source ingestion, automated lead distribution, patient history, clinical product verification queues, final approvals, reselling allocation, and a real-time sales leaderboard.",
    deliverables: [
      "Ad-Source Attribution",
      "Lead Distribution Engine",
      "Clinical Verification Queue",
      "Live Sales Leaderboard",
    ],
    demoMode: "interactive-sandbox",
    sandboxId: "mel-ayurveda",
    screenshot: "/media/crm/crm-mel-ayurveda.jpg",
  },
  {
    id: "penta-pure-ops",
    name: "Penta Pure — Field Sales & Admin ERP",
    category: "erp-crm",
    featured: false,
    sector: "Field Distribution & Admin",
    tagline:
      "Centralized order management and field sales tracking system backed by a live Android executive companion app.",
    problemSolved:
      "Distributors and regional managers relied on error-prone phone orders and end-of-day paper reports with zero real-time visibility into field activity or order fulfillment.",
    whatWeEngineered:
      "A connected operations backend and mobile admin application allowing managers to monitor live incoming orders, daily sales movement, dealer activity, and dispatch updates from anywhere.",
    deliverables: [
      "Live Order Tracking",
      "Field Sales Visibility",
      "Mobile Admin Companion",
      "Role-Based Approvals",
    ],
    storeUrl: "https://play.google.com/store/apps/details?id=com.pentapure.admin",
    demoMode: "interactive-sandbox",
    sandboxId: "penta-pure",
    appIcon: "/media/apps/pentapure.png",
  },

  // ===========================================================================
  // 03 · AI & IN-HOUSE SAAS PLATFORMS (6 Platforms)
  // ===========================================================================
  {
    id: "convoza",
    name: "Convoza",
    category: "ai-saas",
    featured: true,
    inHouse: true,
    sector: "In-House SaaS · Messaging",
    tagline:
      "Official WhatsApp Business automation platform with shared multi-agent team inbox, broadcasts, and 24/7 flows.",
    problemSolved:
      "Sales teams lose warm leads when customer WhatsApp chats stay scattered across personal phones with slow manual responses and zero management visibility.",
    whatWeEngineered:
      "An in-house multi-tenant SaaS built on official Meta WhatsApp Business workflows featuring instant onboarding, interactive template builders, campaign broadcasts, automated 24/7 response flows, and a unified team inbox.",
    deliverables: [
      "Multi-Agent Team Inbox",
      "Broadcast Campaigns",
      "24/7 Automated Flows",
      "Template Builder",
    ],
    liveUrl: "https://convoza.emperorsmartsolutions.com/",
    demoMode: "interactive-sandbox",
    sandboxId: "convoza",
    screenshot: "/media/saas/inhouse-convoza.png",
  },
  {
    id: "pulsedm",
    name: "PulseDM",
    category: "ai-saas",
    featured: true,
    inHouse: true,
    sector: "In-House SaaS · Social AI",
    tagline:
      "Instagram Comment-to-DM automation engine with Follow-First gating and 24/7 AI lead qualification.",
    problemSolved:
      "Creators and D2C brands lose high-intent buyers on viral Reels because manually replying to hundreds of comments and qualifying every DM takes hours.",
    whatWeEngineered:
      "An official Instagram automation engine that triggers instant private link cards on Reel comments, applies a Follow-First gate, qualifies prospects with conversational AI, and hands warm buyers directly into Convoza.",
    deliverables: [
      "Instant Comment-to-DM",
      "Follow-First Growth Gate",
      "24/7 AI Lead Setter",
      "WhatsApp CRM Handoff",
    ],
    liveUrl: "https://pulsedm.emperorsmartsolutions.com/",
    demoMode: "interactive-sandbox",
    sandboxId: "pulsedm",
    screenshot: "/media/saas/inhouse-pulsedm.png",
  },
  {
    id: "talknex",
    name: "TalkNex",
    category: "ai-saas",
    featured: true,
    inHouse: true,
    sector: "In-House SaaS · Voice AI",
    tagline:
      "Multilingual AI voice agents operating on phone lines and WhatsApp Voice to qualify incoming leads in seconds.",
    problemSolved:
      "Human call centers cannot dial every new portal enquiry within seconds, leading to cold prospects, missed appointments, and inconsistent follow-ups across regional languages.",
    whatWeEngineered:
      "An in-house AI voice platform running natural English, Hindi, and Gujarati conversations across phone and WhatsApp calling — dialing leads immediately, qualifying intent, booking visits, and syncing call outcomes.",
    deliverables: [
      "Instant Lead Callback",
      "Multilingual Voice AI",
      "Phone + WhatsApp Calling",
      "Automated Appointment Sync",
    ],
    liveUrl: "https://talknex.emperorsmartsolutions.com/",
    demoMode: "interactive-sandbox",
    sandboxId: "talknex",
    screenshot: "/media/saas/inhouse-talknex.png",
  },
  {
    id: "emperor-nexus",
    name: "Emperor Nexus",
    category: "ai-saas",
    featured: false,
    sector: "Multi-Tenant AI Support",
    tagline: "AI customer support and sales assistant platform tailored for digital businesses.",
    problemSolved:
      "Growing teams needed a centralized showcase and deployment hub for branded AI assistants across sales and support touchpoints.",
    whatWeEngineered:
      "A clear product platform presenting multi-tenant AI assistant workflows, onboarding steps, and business integration capabilities.",
    deliverables: [
      "AI Assistant Hub",
      "Multi-Tenant Architecture",
      "Support Automation",
      "Product Showcase",
    ],
    liveUrl: "https://emperornexus.com/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-emperornexus.png",
  },
  {
    id: "fluently",
    name: "Fluently",
    category: "ai-saas",
    featured: false,
    sector: "AI Spoken-Language Coach",
    tagline: "Interactive spoken-English coaching platform with voice shadowing and structured study paths.",
    problemSolved:
      "Learners struggled with speaking hesitation because traditional grammar apps lacked interactive daily voice practice and supportive feedback.",
    whatWeEngineered:
      "A web-based voice coaching platform pairing daily shadowing drills, guided AI conversation practice, and structured proficiency levels.",
    deliverables: [
      "Daily Voice Shadowing",
      "AI Conversation Practice",
      "Level Progression",
      "Web Audio UX",
    ],
    liveUrl: "https://fluently.emperorsmartsolutions.com/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-fluently.png",
  },
  {
    id: "stock-predictor",
    name: "Stock Predictor",
    category: "ai-saas",
    featured: false,
    sector: "Market Intelligence Platform",
    tagline: "Real-time trading signals, transparent historical accuracy logs, and tiered member dashboards.",
    problemSolved:
      "Retail market participants lacked a structured platform displaying signal alerts alongside clear historical tracking and membership access.",
    whatWeEngineered:
      "A focused web intelligence dashboard centralizing live signal updates, transparent past-performance logs, and tiered subscriber plans.",
    deliverables: [
      "Live Signal Feed",
      "Performance History",
      "Tiered Memberships",
      "Responsive Dashboard",
    ],
    liveUrl: "https://stockpredictor.in/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-stockpredictor.png",
  },

  // ===========================================================================
  // 04 · PUBLISHED MOBILE APPS (5 Play Store Applications)
  // ===========================================================================
  {
    id: "carrom-clash",
    name: "Carrom Clash",
    category: "mobile-apps",
    featured: true,
    sector: "Real-Time 3D Multiplayer Game",
    tagline:
      "Physics-driven 3D carrom game featuring online 1v1, 2v2 Pairs, offline Pass & Play, and AI Club matches.",
    problemSolved:
      "Casual board players wanted authentic striker physics and responsive multiplayer rooms alongside seamless offline play with friends on one device.",
    whatWeEngineered:
      "A published Android game engine with realistic 3D board collisions, fluid striker aiming, real-time online 1v1 and 2v2 matchmaking, offline Pass & Play, and competitive AI Clubs.",
    deliverables: [
      "3D Board Physics",
      "Online 1v1 & 2v2 Pairs",
      "Offline Pass & Play",
      "Google Play Live",
    ],
    storeUrl:
      "https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.carromclash",
    demoMode: "mobile-showcase",
    appIcon: "/media/apps/carromclash.png",
  },
  {
    id: "rudra-pg-app",
    name: "Rudra PG",
    category: "mobile-apps",
    featured: true,
    sector: "Property & Hostel Operations",
    tagline:
      "End-to-end PG resident app unifying room allocation, digital rent tracking, and transparent electricity meter audits.",
    problemSolved:
      "Hostel operators wasted days reconciling paper tenant registers, chasing rent due dates, and settling disputes over room electricity sub-meter bills.",
    whatWeEngineered:
      "A dedicated Android resident and management application providing room allocation visibility, automated rent tracking, transparent meter audit trails, and self-service updates.",
    deliverables: [
      "Room Allocation",
      "Digital Rent Ledger",
      "Sub-Meter Audits",
      "Resident Self-Service",
    ],
    storeUrl:
      "https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.rudrapg",
    demoMode: "mobile-showcase",
    appIcon: "/media/apps/rudrapg.png",
  },
  {
    id: "gujju-scholar",
    name: "Gujju Scholar",
    category: "mobile-apps",
    featured: true,
    sector: "EdTech & Exam Practice",
    tagline:
      "Structured chapter notes, timed quizzes, and interactive practice tests built for students across Gujarat.",
    problemSolved:
      "Students struggled with scattered PDFs and unstructured messaging groups while preparing for competitive and academic exams.",
    whatWeEngineered:
      "A clean, mobile-first learning application organizing curriculum-aligned notes, interactive MCQs, timed practice rounds, and personal progress tracking.",
    deliverables: [
      "Structured Notes",
      "Interactive MCQs",
      "Timed Exam Quizzes",
      "Progress Tracking",
    ],
    storeUrl:
      "https://play.google.com/store/apps/details?id=com.emperorsmartsolutions.gujjuscholar",
    demoMode: "mobile-showcase",
    appIcon: "/media/apps/gujjuscholar.png",
  },
  {
    id: "penta-pure-app",
    name: "Penta pure Admin",
    category: "mobile-apps",
    featured: false,
    sector: "Field Operations Companion",
    tagline:
      "Mobile executive portal tracking incoming orders, daily sales velocity, and field team operations on the go.",
    problemSolved:
      "Operations managers away from their desks had no live mobile tool to verify incoming orders or monitor daily sales movement.",
    whatWeEngineered:
      "A focused Android executive app connected directly to company operations for live order monitoring, sales visibility, and admin approvals.",
    deliverables: [
      "Order Monitoring",
      "Daily Sales Pulse",
      "Executive Controls",
      "Google Play Live",
    ],
    storeUrl: "https://play.google.com/store/apps/details?id=com.pentapure.admin",
    demoMode: "mobile-showcase",
    appIcon: "/media/apps/pentapure.png",
  },
  {
    id: "vankar-samaj-app",
    name: "All Gujarat Vankar Samaj",
    category: "mobile-apps",
    featured: false,
    sector: "Community Matrimony App",
    tagline:
      "Official statewide community directory making verified family profile discovery safe and mobile-first.",
    problemSolved:
      "Families relied on outdated print directories and unverified messaging forwards to search compatible profiles across the state.",
    whatWeEngineered:
      "A verified Android matrimonial application synced with its companion web portal for structured filtering, secure profile discovery, and community announcements.",
    deliverables: [
      "Verified Profiles",
      "Structured Search",
      "Web Portal Sync",
      "Mobile-First Directory",
    ],
    storeUrl:
      "https://play.google.com/store/apps/details?id=com.emperorsmartsolutions",
    demoMode: "mobile-showcase",
    appIcon: "/media/apps/vankarsamaj.png",
  },

  // ===========================================================================
  // 05 · FUTURISTIC, CORPORATE & DIGITAL WEB PLATFORMS (21 Live Websites)
  // ===========================================================================
  {
    id: "axion-charge",
    name: "Axion Charge",
    category: "web-platforms",
    featured: true,
    sector: "EV Charging Infrastructure",
    tagline:
      "High-velocity EV charging network showcase featuring interactive ROI & multi-charger calculators and franchise capture.",
    problemSolved:
      "Commercial property owners and franchise investors needed transparent payback projections before committing to ultra-fast EV charging stations.",
    whatWeEngineered:
      "A modern digital platform pairing visual EV hardware showcases with interactive ROI calculators and direct franchise partner quote capture.",
    deliverables: [
      "Interactive ROI Calculator",
      "Charger Product Suite",
      "Franchise Lead Flow",
      "Responsive Performance",
    ],
    liveUrl: "https://axioncharge.com/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-axion.png",
  },
  {
    id: "the-lighthouse-spaces",
    name: "The Lighthouse Spaces",
    category: "web-platforms",
    featured: true,
    sector: "Managed Offices & Co-Working",
    tagline:
      "Architectural workspace showcase with visual tour previews, transparent amenities, and instant visit booking.",
    problemSolved:
      "Growing teams searching for managed offices had to call multiple brokers just to inspect space layouts, amenities, and flexible seat plans.",
    whatWeEngineered:
      "An editorial co-working and managed office platform presenting high-resolution spaces, amenity breakdowns, flexible workspace options, and instant tour scheduling.",
    deliverables: [
      "Visual Space Showcase",
      "Amenity Architecture",
      "Instant Tour Booking",
      "Lead Qualification",
    ],
    liveUrl: "https://thelighthousespaces.com/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-lighthouse.png",
  },
  {
    id: "safedsheri",
    name: "Safedsheri",
    category: "web-platforms",
    featured: true,
    sector: "Immersive Cultural Event Platform",
    tagline:
      "High-craft event launchpad featuring online pass booking, dress-code guidance, gazebo lounges, and sponsor tiers.",
    problemSolved:
      "Large-scale cultural festivals needed a single digital destination handling attendee excitement, ticketing rules, lounge bookings, and brand sponsors smoothly.",
    whatWeEngineered:
      "An atmospheric, interactive web launchpad built for Safed Sheri 2026 with online pass flows, visual dress-code storytelling, VIP lounge highlights, and sponsor showcases.",
    deliverables: [
      "Online Pass Journey",
      "Immersive Visual Identity",
      "Gazebo & VIP Showcases",
      "Sponsor Highlights",
    ],
    liveUrl: "https://safedsheri.com/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-safedsheri.png",
  },
  {
    id: "viva-engineering",
    name: "Viva Engineering",
    category: "web-platforms",
    featured: true,
    sector: "Export Industrial Machinery",
    tagline:
      "Technical machinery catalog and B2B export quote system for precision slitter-rewinder manufacturing.",
    problemSolved:
      "Industrial buyers across domestic and international markets needed clear machine specifications and direct enquiry routes without hunting through heavy brochures.",
    whatWeEngineered:
      "A structured industrial corporate platform presenting engineering specs, product lines, manufacturing credibility, and direct B2B export quote requests.",
    deliverables: [
      "Technical Machine Catalog",
      "Export B2B Quote Flow",
      "Industrial Authority UX",
      "Global Lead Capture",
    ],
    liveUrl: "https://vivaengineering.co.in/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-viva.png",
  },
  {
    id: "infidell-technology",
    name: "Infidell Technology",
    category: "web-platforms",
    featured: false,
    sector: "US Executive Tech Recruitment",
    tagline: "Focused US technology recruiting platform connecting enterprises with AI and engineering leaders.",
    problemSolved:
      "US recruiting specialists needed a crisp, credible corporate presence capable of winning trust with enterprise hiring leaders and senior candidates.",
    whatWeEngineered:
      "A clean, modern web presence highlighting executive AI and engineering hiring capabilities with streamlined consultation booking.",
    deliverables: [
      "US Market Positioning",
      "Enterprise Hiring Flow",
      "Fast Static Delivery",
      "Clean Editorial UI",
    ],
    liveUrl: "https://infidell.vercel.app/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-infidell.png",
  },
  {
    id: "zarvion-technologies",
    name: "Zarvion Technologies",
    category: "web-platforms",
    featured: false,
    sector: "Global IT Staffing & Advisory",
    tagline: "Global IT talent and career advisory portal streamlining role discovery and candidate intake.",
    problemSolved:
      "Candidates and global hiring partners struggled with fragmented onboarding across mentorship tracks and open engineering specializations.",
    whatWeEngineered:
      "A high-clarity IT staffing web portal showcasing high-demand tech roles, career mentorship pathways, and direct recruiter contact.",
    deliverables: [
      "Role Pathways",
      "Candidate Intake",
      "Global Staffing UX",
      "Direct Advisory CTA",
    ],
    liveUrl: "https://zarviontechnologies.com/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-zarvion.png",
  },
  {
    id: "radhe-group",
    name: "Radhe Group",
    category: "web-platforms",
    featured: false,
    sector: "Renewable Energy & Biomass",
    tagline: "Industrial corporate showcase presenting biomass gasification and clean-energy manufacturing.",
    problemSolved:
      "An established energy engineering group needed an updated web presence communicating decades of industrial capability clearly to commercial buyers.",
    whatWeEngineered:
      "A structured industrial showcase organizing renewable energy divisions, plant solutions, and direct project enquiry paths.",
    deliverables: [
      "Industrial Division Hub",
      "Technical Overview",
      "B2B Enquiry Capture",
      "Responsive Architecture",
    ],
    liveUrl: "https://radhegroup.com/radhe",
    demoMode: "live-iframe",
  },
  {
    id: "financial-usa",
    name: "Financial USA",
    category: "web-platforms",
    featured: false,
    sector: "US Financial Intelligence Hub",
    tagline: "Clean market analysis and wealth-insights editorial platform built for US readers.",
    problemSolved:
      "Financial readers wanted fast, legible access to structured market insights without cluttered ad-heavy layouts.",
    whatWeEngineered:
      "An editorial financial web portal prioritizing content hierarchy, reading comfort, category navigation, and rapid page load times.",
    deliverables: [
      "Editorial Publishing UX",
      "Market Category Index",
      "Reader-First Layout",
      "Fast Performance",
    ],
    liveUrl: "https://financialusa.org/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-financialusa.png",
  },
  {
    id: "you-are-mine",
    name: "You Are Mine",
    category: "web-platforms",
    featured: false,
    sector: "Bespoke Digital Invitations",
    tagline: "Animated wedding and milestone event websites featuring countdowns, itineraries, and venue maps.",
    problemSolved:
      "Hosts wanted memorable interactive event microsites to replace static paper and PDF invitations shared over messaging apps.",
    whatWeEngineered:
      "A boutique invitation platform offering animated milestone templates, live countdown timers, event schedules, and one-tap venue directions.",
    deliverables: [
      "Animated Microsites",
      "Live Event Countdowns",
      "Venue Map Integration",
      "Mobile Guest UX",
    ],
    liveUrl: "https://youaremine.online/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-youaremine.png",
  },
  {
    id: "admafia-marketing",
    name: "Admafia Marketing",
    category: "web-platforms",
    featured: false,
    sector: "B2B Performance Agency",
    tagline: "High-conviction commercial lead-generation website built to turn visitors into sales briefs.",
    problemSolved:
      "Performance marketing teams needed sharp positioning that immediately communicates commercial focus and captures qualified prospect briefs.",
    whatWeEngineered:
      "A bold, conversion-focused agency storefront structured around clear value messaging and streamlined discovery-call booking.",
    deliverables: [
      "Conversion Messaging",
      "Agency Showcase",
      "Sales Brief Capture",
      "High-Contrast UI",
    ],
    liveUrl: "https://admafia.marketing/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-admafia.png",
  },
  {
    id: "pranavi-homes",
    name: "Pranavi Homes",
    category: "web-platforms",
    featured: false,
    sector: "Residential Real Estate",
    tagline: "Property discovery showcase enabling homebuyers to inspect floor layouts and book developer visits.",
    problemSolved:
      "Homebuyers comparing residential communities needed trustworthy developer project details and direct site-visit booking without intermediary friction.",
    whatWeEngineered:
      "A visual residential real estate platform highlighting project specs, location advantages, and direct developer site-visit scheduling.",
    deliverables: [
      "Project Showcases",
      "Location Highlights",
      "Direct Visit Booking",
      "Mobile Property UX",
    ],
    liveUrl: "https://pranavihomes.com/index.php",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-pranavi.png",
  },
  {
    id: "samyak-immigration",
    name: "Samyak Immigration",
    category: "web-platforms",
    featured: false,
    sector: "Global Mobility & Visa Advisory",
    tagline: "Structured multi-country visa consultation hub spanning Canada, USA, UK, Australia, and Germany.",
    problemSolved:
      "Applicants navigating complex international study and work visas needed clear country-specific pathways and straightforward assessment booking.",
    whatWeEngineered:
      "A multi-country immigration web portal organizing visa pathways cleanly and guiding prospective applicants directly into advisor consultations.",
    deliverables: [
      "Country Visa Pathways",
      "Consultation Funnel",
      "Clear Eligibility Guides",
      "Responsive Web Portal",
    ],
    liveUrl: "https://samyakimmigration.com/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-samyak.png",
  },
  {
    id: "creative-fish",
    name: "Creative Fish",
    category: "web-platforms",
    featured: false,
    sector: "Interactive Branding Studio",
    tagline: "Expressive creative studio showcase built to spotlight bold visual identity work.",
    problemSolved:
      "Design-led agencies require kinetic, memorable presentation surfaces rather than flat corporate grids to win brand identity clients.",
    whatWeEngineered:
      "An expressive interactive studio showcase emphasizing typographic rhythm, visual case highlights, and engaging scroll interaction.",
    deliverables: [
      "Interactive Showcase",
      "Visual Identity Focus",
      "Fluid Motion",
      "Client Enquiry Flow",
    ],
    liveUrl: "https://vardaansmartsolutions.com/creativefish",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-creativefish.png",
  },
  {
    id: "vibe-tribe",
    name: "Vibe Tribe",
    category: "web-platforms",
    featured: false,
    sector: "Lifestyle Carnival Launchpad",
    tagline: "Festival experience website featuring artist lineups, sponsor showcases, tickets, and waitlist capture.",
    problemSolved:
      "Large regional carnivals needed an energetic launch site to build anticipation, feature performing artists, and capture early ticket demand.",
    whatWeEngineered:
      "A vibrant festival web experience unifying artist lineups, partner tiers, ticket interest capture, and mobile attendee discovery.",
    deliverables: [
      "Artist Lineup Showcase",
      "Ticket & Waitlist Flow",
      "Sponsor Presentation",
      "Mobile Event UX",
    ],
    liveUrl: "https://vardaansmartsolutions.com/vibetribe/vibetribe/",
    demoMode: "live-iframe",
    screenshot: "/media/sites/site-vibetribe.png",
  },
  {
    id: "rudra-pg-web",
    name: "Rudra PG Web Portal",
    category: "web-platforms",
    featured: false,
    sector: "Student Accommodation Portal",
    tagline: "Online student hostel admission and resident onboarding portal paired with the mobile app.",
    problemSolved:
      "Manual paper admission forms slowed seasonal student check-ins and created administrative rework for hostel staff.",
    whatWeEngineered:
      "A fast web onboarding portal enabling students and parents to inspect accommodations and submit digital applications online.",
    deliverables: [
      "Online Admission Forms",
      "Facility Overview",
      "Resident Onboarding",
      "App Ecosystem Sync",
    ],
    liveUrl: "https://rudrapg.emperorsmartsolutions.com/",
    demoMode: "guided-viewport",
  },
  {
    id: "elite-matrix-pro",
    name: "Elite Matrix Pro",
    category: "web-platforms",
    featured: false,
    sector: "Member Network Portal",
    tagline: "Structured multi-tier member portal simplifying plan exploration and participant onboarding.",
    problemSolved:
      "Multi-tier member networks needed transparent visual breakdowns of membership levels and frictionless digital onboarding.",
    whatWeEngineered:
      "A clean digital membership platform outlining tier structure, participant steps, and responsive account access.",
    deliverables: [
      "Multi-Tier Overview",
      "Participant Onboarding",
      "Responsive Portal",
      "Clean Navigation",
    ],
    liveUrl: "https://elitematrixpro.com/",
    demoMode: "live-iframe",
  },
  {
    id: "nexora-career",
    name: "Nexora Career",
    category: "web-platforms",
    featured: false,
    sector: "US Career & Placement Advisory",
    tagline: "Career positioning and US job-market readiness portal guiding professionals into placement tracks.",
    problemSolved:
      "Professionals entering the US tech market lacked structured guidance connecting resume optimization, coaching, and active job placement.",
    whatWeEngineered:
      "A conversion-focused advisory platform clearly laying out career acceleration services and direct candidate consultations.",
    deliverables: [
      "US Career Tracks",
      "Resume & Placement Flow",
      "Advisor Booking",
      "Clear Service Tiers",
    ],
    liveUrl: "https://nexoracareer.com/",
    demoMode: "live-iframe",
  },
  {
    id: "yours-next-makeup",
    name: "Yours Next Makeup Academy",
    category: "web-platforms",
    featured: false,
    sector: "Beauty Education & Admissions",
    tagline: "Academy showcase presenting training curriculums, student portfolios, and online admissions.",
    problemSolved:
      "Aspiring beauty professionals needed transparent course breakdowns and real portfolio proof before enrolling in hands-on studio batches.",
    whatWeEngineered:
      "A visual academy website combining curriculum schedules, student lookbooks, and online admission enquiries.",
    deliverables: [
      "Course Curriculums",
      "Student Lookbooks",
      "Admission Enquiries",
      "Mobile Portfolio UX",
    ],
    liveUrl: "https://yoursnextmakeupacademy.com/",
    demoMode: "live-iframe",
  },
  {
    id: "khabar-online",
    name: "Khabar Online",
    category: "web-platforms",
    featured: false,
    sector: "Digital News & Media Publishing",
    tagline: "Fast digital news and entertainment publishing portal engineered for daily editorial velocity.",
    problemSolved:
      "High-frequency digital newsrooms needed a lightweight publishing surface capable of serving daily stories smoothly on mobile networks.",
    whatWeEngineered:
      "A clean editorial news web portal designed for rapid article discovery, structured categories, and effortless mobile reading.",
    deliverables: [
      "Editorial Publishing",
      "Category Streams",
      "Mobile Readability",
      "Fast Load Times",
    ],
    liveUrl: "https://khabaronline.co.in/",
    demoMode: "live-iframe",
  },
  {
    id: "jain-samaj",
    name: "Digambar Jain Parichay",
    category: "web-platforms",
    featured: false,
    sector: "Community Matrimony Portal",
    tagline: "Trusted online matrimonial directory simplifying structured partner discovery for families.",
    problemSolved:
      "Families needed a respectful, organized online directory replacing scattered paper books and manual introductions.",
    whatWeEngineered:
      "A structured community web directory enabling verified family registrations and straightforward search filters.",
    deliverables: [
      "Community Directory",
      "Profile Filtering",
      "Family Registration",
      "Mobile Accessible",
    ],
    liveUrl: "https://digambarjainparichay.com/",
    demoMode: "guided-viewport",
    screenshot: "/media/sites/site-jainsamaj.png",
  },
  {
    id: "vankar-samaj-web",
    name: "All Gujarat Vankar Samaj Web",
    category: "web-platforms",
    featured: false,
    sector: "Statewide Community Platform",
    tagline: "Official web matrimony portal synchronized with the live Google Play companion application.",
    problemSolved:
      "Statewide community members needed desktop and browser access matching the official mobile app directory.",
    whatWeEngineered:
      "A unified community web platform connecting seamlessly with the Android app so profiles stay synchronized everywhere.",
    deliverables: [
      "Unified Web Portal",
      "Mobile App Sync",
      "Searchable Profiles",
      "Community Notices",
    ],
    liveUrl: "https://allgujaratvankarsamaj.com/",
    demoMode: "live-iframe",
  },
];

export const FEATURED_LAB_IDS = [
  "axion-charge",
  "himalaya-crm",
  "dr-kinjal",
  "organic-hills-erp",
  "the-lighthouse-spaces",
  "mel-ayurveda-crm",
  "fylex-watches",
  "convoza",
  "safedsheri",
  "pulsedm",
  "talknex",
  "penta-pure-ops",
  "my-apiqo-jewel",
  "viva-engineering",
  "infidell-technology",
  "carrom-clash",
];
