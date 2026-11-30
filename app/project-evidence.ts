type Screenshot={src:string;alt:string;note:string;width:number;height:number};
export const primaryDimensions:Record<string,[number,number]>={
"tavriq-pos":[1280,800],
"startek-nexus":[1280,800],
"opspilot-ai":[1280,800],
"kmc-event-management":[1280,800],
"ecosprout-plant-nursery":[1280,800],
"startek-corporate-website":[1280,800],
"startek-socials":[1280,800],
"kevinmenuja.com":[1280,800],
"the-green-basket":[603, 538],
"globetrek-adventures":[1100, 525],
  "rice-and-kottu-hut-pos": [
    1440,
    1000
  ],
  "serviceops-group-project": [
    1280,
    889
  ],
  "startek-print-hub-pos": [
    1440,
    811
  ],
  "nwsdb-smart-water-billing-system": [
    1000,
    586
  ],
  "printxpress": [
    450,
    919
  ],
  "swiftdrive-rentals": [
    1440,
    960
  ]
};
export const additionalScreenshots:Record<string,Screenshot[]>={
"startek-print-hub-pos":[
  {
    "src": "/images/gallery/phase8/print-navigation.webp",
    "alt": "Detail of the redacted Print Hub application navigation",
    "note": "Detail crop of historical redacted screenshot, not a separate live screen",
    "width": 270,
    "height": 811
  },
  {
    "src": "/images/gallery/phase8/print-overview.webp",
    "alt": "Detail of redacted operational reporting cards",
    "note": "Detail crop of historical redacted screenshot, financial values hidden",
    "width": 1130,
    "height": 535
  }
],
"opspilot-ai":[
  {
    "src": "/images/gallery/phase8/ops-overview.webp",
    "alt": "OpsPilot dashboard with seeded fictional tickets",
    "note": "Actual local browser capture · rules-only mode",
    "width": 1280,
    "height": 800
  },
  {
    "src": "/images/gallery/phase8/ops-copilot.webp",
    "alt": "OpsPilot copilot interface and fallback response",
    "note": "Actual local browser capture · no live LLM",
    "width": 1280,
    "height": 800
  },
  {
    "src": "/images/gallery/phase8/ops-approval.webp",
    "alt": "Pending synthetic resolution approval",
    "note": "Actual local browser capture · local approval only",
    "width": 1280,
    "height": 800
  }
],
"startek-nexus":[
{"src": "/images/gallery/phase14/nexus-dashboard.webp", "alt": "CRM dashboard, dark theme", "note": "SAAS-06.4 · actual synthetic Chromium QA capture", "width": 1280, "height": 800},
{"src": "/images/gallery/phase14/nexus-projects.webp", "alt": "Projects directory, dark theme", "note": "SAAS-06.4 · actual synthetic Chromium QA capture", "width": 1280, "height": 800},
{"src": "/images/gallery/phase14/nexus-kanban.webp", "alt": "Task Kanban board, light theme", "note": "SAAS-06.4 · actual synthetic Chromium QA capture", "width": 1280, "height": 800},
{"src": "/images/gallery/phase14/nexus-clients.webp", "alt": "Client directory, light theme", "note": "SAAS-06.4 · actual synthetic Chromium QA capture", "width": 1280, "height": 800},
{"src": "/images/gallery/phase14/nexus-mobile.webp", "alt": "Mobile Kanban board", "note": "SAAS-06.4 · actual synthetic Chromium QA capture", "width": 390, "height": 844},
{"src": "/images/gallery/phase14/nexus-login.webp", "alt": "Responsive sign-in, dark theme", "note": "SAAS-06.4 · actual synthetic Chromium QA capture", "width": 1280, "height": 800},
  {
    "src": "/images/gallery/phase8/nexus-dashboard.webp",
    "alt": "CRM dashboard with synthetic project and staff records",
    "note": "Actual local browser capture · isolated QA schema",
    "width": 1280,
    "height": 800
  },
  {
    "src": "/images/gallery/phase8/nexus-projects.webp",
    "alt": "CRM projects workspace with a synthetic project",
    "note": "Actual local browser capture · synthetic records",
    "width": 1280,
    "height": 800
  },
  {
    "src": "/images/gallery/phase8/nexus-staff.webp",
    "alt": "CRM staff workspace with synthetic staff",
    "note": "Actual local browser capture · fictional identity",
    "width": 1280,
    "height": 800
  }
],
"tavriq-pos":[
{"src": "/images/gallery/phase14/tavriq-invitation.webp", "alt": "Invitation-only onboarding form", "note": "Local preview 2efda5f · form text concealed", "width": 1280, "height": 800},
{"src": "/images/gallery/phase14/tavriq-signin.webp", "alt": "Tavriq sign-in interface", "note": "Local preview 2efda5f · form text concealed", "width": 1280, "height": 800},
{"src": "/images/gallery/phase14/tavriq-mobile.webp", "alt": "Mobile sign-in interface", "note": "Local preview 2efda5f · form text concealed", "width": 390, "height": 844},
  {
    "src": "/images/gallery/phase8/tavriq-checkout.webp",
    "alt": "Outlet POS with synthetic menu",
    "note": "Actual local browser capture",
    "width": 1280,
    "height": 800
  },
  {
    "src": "/images/gallery/phase8/tavriq-orders.webp",
    "alt": "Tenant-scoped outlet order history",
    "note": "Actual local browser capture · synthetic outlet",
    "width": 1280,
    "height": 800
  },
  {
    "src": "/images/gallery/phase8/tavriq-menu.webp",
    "alt": "Outlet menu administration",
    "note": "Actual local browser capture · synthetic menu",
    "width": 1280,
    "height": 800
  }
],
  "rice-and-kottu-hut-pos": [
    {
      "src": "/images/gallery/rice-mobile.webp",
      "alt": "Real mobile POS billing interface showing demo menu items",
      "note": "Mobile billing \u00b7 synthetic demonstration data",
      "width": 369,
      "height": 800
    }
  ],
  "serviceops-group-project": [
    {
      "src": "/images/gallery/serviceops-inventory.webp",
      "alt": "Actual ServiceOps inventory overview with demonstration stock data",
      "note": "Inventory overview \u00b7 existing application preview",
      "width": 800,
      "height": 555
    },
    {
      "src": "/images/gallery/serviceops-history.webp",
      "alt": "Actual ServiceOps customer service history with demonstration records",
      "note": "Service history \u00b7 existing demonstration preview",
      "width": 800,
      "height": 555
    },
{
        "src": "/images/gallery/phase8/serviceops-operations-dark.webp",
        "alt": "ServiceOps dark operations preview",
        "note": "Original checked-in group project preview · dark theme",
        "width": 1280,
        "height": 889
    },
    {
        "src": "/images/gallery/phase8/serviceops-inventory-dark.webp",
        "alt": "ServiceOps dark inventory preview",
        "note": "Original checked-in group project preview · dark theme",
        "width": 1280,
        "height": 889
    },
    {
        "src": "/images/gallery/phase8/serviceops-history-dark.webp",
        "alt": "ServiceOps dark service history preview",
        "note": "Original checked-in group project preview · dark theme",
        "width": 1280,
        "height": 889
    }
  ],
  "nwsdb-smart-water-billing-system": [
    {
      "src": "/images/gallery/nwsdb-staff.webp",
      "alt": "NWSDB staff operations portal with identifiable records redacted",
      "note": "Staff operations \u00b7 redacted academic report screenshot",
      "width": 800,
      "height": 429
    }
  ],
  "printxpress": [
    {
      "src": "/images/gallery/printxpress-catalogue.webp",
      "alt": "PrintXpress Android business card product catalogue",
      "note": "Product catalogue \u00b7 original academic application screenshot",
      "width": 390,
      "height": 800
    },
    {
      "src": "/images/gallery/printxpress-search.webp",
      "alt": "PrintXpress Android banner product search results",
      "note": "Product search \u00b7 original academic application screenshot",
      "width": 388,
      "height": 800
    }
  ]
};
type Node={title:string;tech:string;detail:string};
export const projectArchitecture:Record<string,Node[]>={
 "rice-and-kottu-hut-pos":[{title:"Restaurant UI",tech:"Next.js / React",detail:"Role-aware point-of-sale screens and back-office workflows."},{title:"Application services",tech:"TypeScript",detail:"Server-side business operations, order and payment validation."},{title:"Persistence",tech:"Prisma / PostgreSQL",detail:"Relational models and transactional persistence."}],
 "serviceops-group-project":[{title:"Role-based client",tech:"Next.js / React",detail:"Interfaces for service requests, dispatch, inventory and operational roles."},{title:"Service API",tech:"ASP.NET Core",detail:"Backend endpoints for application workflows and business logic."},{title:"Persistence",tech:"PostgreSQL / EF Core",detail:"Relational data storage accessed through Entity Framework Core."}],
 "startek-print-hub-pos":[{title:"Print operations UI",tech:"Next.js",detail:"POS billing, print jobs and operational reporting interfaces."},{title:"Business operations",tech:"TypeScript",detail:"Server-side order, invoice and financial workflow logic."},{title:"Persistence",tech:"Prisma / PostgreSQL",detail:"Relational persistence for operational records."}],
 "nwsdb-smart-water-billing-system":[{title:"Web client",tech:"ASP.NET Core MVC",detail:"Educational utility operations interfaces."},{title:"Service API",tech:"ASP.NET Core",detail:"API endpoints and application/domain logic for customers, meter readings and billing."},{title:"Infrastructure",tech:"EF Core / SQL",detail:"Relational persistence via the infrastructure layer."}],
 "printxpress":[{title:"Native interface",tech:"Android / XML",detail:"Mobile product discovery and ordering screens."},{title:"Application logic",tech:"Java",detail:"Local application workflows and input handling."},{title:"Local persistence",tech:"Room / SQLite",detail:"On-device relational storage for demonstration data."}],
 "swiftdrive-rentals":[{title:"Web interface",tech:"PHP / Bootstrap",detail:"Vehicle discovery, availability and staff management screens."},{title:"Server logic",tech:"PHP / PDO",detail:"Reservation pricing, availability and role-aware workflows."},{title:"Persistence",tech:"MySQL",detail:"Relational storage for fleet, reservation and synthetic demo records."}]
};
