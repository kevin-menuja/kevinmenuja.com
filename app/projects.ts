import {verifiedRepository} from "./github/catalog.ts";
export type Project = {
 slug:string; name:string; number:string; kind:string; summary:string; problem:string; implementation:string; evidence:string; limitations:string; stack:string[]; doc?:string; image?:string; imageAlt?:string; imageNote?:string; live?:string; diagram?:string[]; publicSource?:boolean; development?:boolean; device?:"desktop";
};
const legacyProjects: Project[] = [
 {slug:"rice-and-kottu-hut-pos",name:"Rice & Kottu Hut POS",number:"01",kind:"Independent · Business application",summary:"A point-of-sale and back-office system independently developed for my restaurant.",problem:"A single restaurant needs reliable order, payment and operational workflows.",implementation:"Next.js and TypeScript application backed by Prisma and PostgreSQL, with role-aware operations and release validation.",evidence:"Released v1.1.0; the cloud evaluation deployment has passed its public smoke checks. The owner reports successful shop operation.",limitations:"Public evaluation uses isolated data. Independent physical printer and operational acceptance are not claimed.",stack:["Next.js","TypeScript","Prisma","PostgreSQL"],doc:"docs/PORTFOLIO_CASE_STUDY.md",live:"https://rice-and-kottu-hut-pos.netlify.app",image:"/images/rice-kottu-hut-pos.webp",imageAlt:"Actual Rice and Kottu Hut POS billing screen with demo menu items and shopping cart",imageNote:"Actual POS screenshot · synthetic demonstration data"},
 {slug:"serviceops-group-project",name:"ServiceOps",number:"02",kind:"Collaborative · Academic final project",summary:"Role-based service operations, ticket handling, dispatch and inventory coordination.",problem:"Service teams need shared visibility over customer requests, technician assignments and stock.",implementation:"Next.js client, ASP.NET Core Web API and PostgreSQL. My allocated role was project manager, solution architect and backend integration developer within a five-person group.",evidence:"Source-backed application previews, team attribution, documented architecture and successful build checks.",limitations:"Completed group coursework, not an individual solo project. No implemented AI copilot or RAG features.",stack:["Next.js","ASP.NET Core","PostgreSQL"],doc:"docs/CASE_STUDY.md",image:"/images/serviceops.webp",imageAlt:"ServiceOps operations dashboard from the project's existing application previews",imageNote:"Existing application preview · group project"},
 {slug:"startek-print-hub-pos",name:"Startek Print Hub POS",number:"03",kind:"Business operations",summary:"A print-shop operations system spanning print jobs and financial workflows.",problem:"Print operations require coordination of jobs, customers and financial records.",implementation:"TypeScript and Next.js application with Prisma and PostgreSQL-backed workflows.",evidence:"Repository source and automated test coverage demonstrate operational software development.",limitations:"Production acceptance and financial outcomes are not independently asserted.",stack:["Next.js","TypeScript","Prisma","PostgreSQL"],image:"/images/startek-print-hub-pos.webp",imageAlt:"Actual Startek Print Hub POS administrator dashboard showing operational metrics, order status and financial reporting, with sensitive amounts redacted",imageNote:"Actual administrator dashboard · financial data redacted",live:"https://startek-print-hub-pos.vercel.app"},
 {slug:"nwsdb-smart-water-billing-system",name:"NWSDB Smart Water Billing",number:"04",kind:"Academic · Backend architecture",summary:"A service-oriented billing system modeling customers, meters, tariffs and payments.",problem:"Utility billing workflows need consistent customer, connection, reading and billing records.",implementation:"ASP.NET Core API and MVC client, application/domain/infrastructure layers, Entity Framework Core and relational persistence.",evidence:"36 automated unit tests passed during repository preparation. The screenshot is from the original project report.",limitations:"Educational case study, not an official NWSDB deployment.",stack:["C#",".NET","EF Core","SQL"],doc:"docs/CASE_STUDY.md",image:"/images/nwsdb.webp",imageAlt:"NWSDB billing administrator analytics interface from the project report",imageNote:"Historical report screenshot"},
 {slug:"printxpress",name:"PrintXpress",number:"05",kind:"Academic · Android application",summary:"An Android application for print product discovery and local order workflows.",problem:"Customers need a convenient mobile interface for browsing printing services and managing orders.",implementation:"Native Java and XML Android application with Room and SQLite local data storage.",evidence:"Application screenshots and report-backed workflow evidence are published in the repository.",limitations:"Local academic demonstration; no live payment gateway claimed.",stack:["Java","Android","Room","SQLite"],doc:"docs/screenshots/README.md",image:"/images/printxpress.webp",imageAlt:"PrintXpress Android app home screen from the published project screenshots",imageNote:"Historical application screenshot"},
 {slug:"swiftdrive-rentals",name:"SwiftDrive Rentals",number:"06",kind:"Portfolio · Full-stack web application",summary:"Vehicle reservations, pricing, staff operations and fleet management.",problem:"Rental operations need availability checks, booking requests and fleet records.",implementation:"Server-rendered PHP with PDO, MySQL and role-aware sessions, reservation pricing and operational views.",evidence:"Published source, synthetic demonstration data, passing PHP syntax-validation workflow, and homepage rendered successfully using an isolated local MySQL database.",limitations:"No completed database-backed browser acceptance or external payment settlement claimed.",stack:["PHP","MySQL","Bootstrap","JavaScript"],doc:"docs/CASE_STUDY.md",image:"/images/swiftdrive.webp",imageAlt:"Actual SwiftDrive Rentals homepage and availability search rendered with synthetic vehicle fixtures",imageNote:"Actual application · isolated local demo"}
];
export const github = "https://github.com/kevin-menuja";

const additions: Project[] = [
  {
    "slug": "tavriq-pos",
    "name": "Tavriq POS",
    "kind": "Independent · Restaurant SaaS",
    "summary": "A modular multi-restaurant operations platform designed around tenant isolation, outlet workflows and reliable point-of-sale transactions.",
    "problem": "Restaurant operators need separated workspaces, reliable checkout and visibility into outlet operations.",
    "implementation": "Next.js, TypeScript, Prisma and PostgreSQL. Local development includes tenant-scoped checkout, staff access, reporting and inventory workflows.",
    "evidence": "December 1 development records show guarded M1.15/16 security and recovery acceptance, with M1.13 live authority integration still open. Separate preview and historical UI evidence.",
    "limitations": "Under active development; private source, local-only prototype and no public production or demo availability claimed.",
    "stack": [
      "Next.js",
      "TypeScript",
      "Prisma",
      "PostgreSQL"
    ],
    "publicSource": false,
    "development": true,
    "image": "/images/tavriq-pos.webp",
    "imageAlt": "Tavriq POS authenticated outlet point-of-sale with synthetic menu items",
    "imageNote": "Historical local POS capture · synthetic data",
    "number": "00"
  },
  {
    "slug": "startek-nexus",
    "name": "Startek Nexus CRM",
    "kind": "Business operations · CRM",
    "summary": "A CRM for coordinating clients, projects, tasks and staff within a business operations workspace.",
    "problem": "Business teams need a shared place to manage client relationships, projects and work assignments.",
    "implementation": "Next.js application with Prisma and PostgreSQL, server-side authentication and authorization, and audit events.",
    "evidence": "SAAS-06.4 source and recorded disposable QA: 60 tests across unit, integration and Chromium; tenant identity/discovery remains an unmounted candidate.",
    "limitations": "Publication approval and current production acceptance are not established. Source and live demo links are withheld until available.",
    "stack": [
      "Next.js",
      "TypeScript",
      "Prisma",
      "PostgreSQL"
    ],
    "publicSource": false,
    "development": true,
    "image": "/images/startek-nexus.webp",
    "imageAlt": "Startek Nexus CRM dashboard from the SAAS-06.4 synthetic QA visual matrix",
    "imageNote": "Actual CRM dashboard · SAAS-06.4 synthetic QA",
    "number": "00"
  },
  {
    "slug": "globetrek-adventures",
    "name": "GlobeTrek Adventures",
    "kind": "Academic · Travel booking",
    "summary": "A travel-package discovery and booking application with customer, staff and administrative workflows.",
    "problem": "Travel packages and booking requests need coordinated discovery and management.",
    "implementation": "PHP and MySQL with HTML, CSS, JavaScript, sessions and PDO.",
    "evidence": "Published coursework source, README and historical application screenshots.",
    "limitations": "Academic demonstration only; payment simulation, not a real gateway. Some standalone pages remain placeholders.",
    "stack": [
      "PHP",
      "MySQL",
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "doc": "README.md",
    "image": "/images/globetrek.webp",
    "imageAlt": "Historical GlobeTrek Adventures homepage screenshot",
    "imageNote": "Original coursework screenshot",
    "number": "00"
  },
  {
    "slug": "the-green-basket",
    "name": "The Green Basket",
    "kind": "Academic · Java desktop",
    "summary": "A Java Swing desktop application modeling grocery product and inventory workflows.",
    "problem": "A classroom retail scenario requires basic product records and inventory views.",
    "implementation": "Java, Swing and NetBeans form-based interfaces with local text-file persistence.",
    "evidence": "Published source and historical coursework screenshots.",
    "limitations": "Classroom demonstration with basic insecure demo authentication and file-based persistence; not a production retail application.",
    "stack": [
      "Java",
      "Swing"
    ],
    "doc": "docs/CASE_STUDY.md",
    "image": "/images/green-basket.webp",
    "imageAlt": "Historical Java Swing Add Product form",
    "imageNote": "Original coursework screenshot",
    "device": "desktop",
    "number": "00"
  },
  {
    "slug": "kmc-event-management",
    "name": "KMC Event Management",
    "kind": "Academic · Service-oriented application",
    "summary": "A two-application event management system for browsing, publishing and registering for events.",
    "problem": "Event organizers and participants need coordinated event publication and registration.",
    "implementation": "ASP.NET Core MVC client and REST API with EF Core, SQL Server and JWT-based authentication.",
    "evidence": "Published source documentation records a successful .NET Release build.",
    "limitations": "Educational simulation, not an official municipal deployment; live database and end-to-end acceptance are not established.",
    "stack": [
      "C#",
      "ASP.NET Core",
      "EF Core",
      "SQL Server"
    ],
    "doc": "docs/CASE_STUDY.md",
    "image": "/images/kmc-event-management.webp",
    "imageAlt": "KMC Event Management MVC client login screen",
    "imageNote": "Actual local MVC login · API and SQL Server not connected",
    "number": "00"
  },
  {
    "slug": "ecosprout-plant-nursery",
    "name": "EcoSprout",
    "kind": "Portfolio · Nursery operations",
    "summary": "A plant nursery and gardening-services application with catalog, orders, workshops and staff tools.",
    "problem": "Nursery operations need catalog, stock and customer-service workflows.",
    "implementation": "PHP, MySQL, PDO, Bootstrap and JavaScript with role-aware sessions.",
    "evidence": "Published source and README document synthetic demonstration data and PHP syntax validation.",
    "limitations": "Portfolio demo only; no live nursery or payment service, and end-to-end acceptance is not established.",
    "stack": [
      "PHP",
      "MySQL",
      "Bootstrap",
      "JavaScript"
    ],
    "doc": "docs/CASE_STUDY.md",
    "image": "/images/ecosprout.webp",
    "imageAlt": "EcoSprout plant nursery homepage running with sample database",
    "imageNote": "Actual local PHP application · synthetic database",
    "number": "00"
  },
  {
    "slug": "startek-corporate-website",
    "name": "Startek Corporate Website",
    "kind": "Business · Corporate website",
    "summary": "The corporate website presenting Startek Digital, Startek Web Hub and Startek Print Hub.",
    "problem": "A multi-division company needs a coherent digital presence and service discovery.",
    "implementation": "React, TypeScript, Tailwind CSS and vinext with Vite/Nitro tooling.",
    "evidence": "Public repository README documents the site structure and build workflow.",
    "limitations": "Live deployment and complete browser acceptance have not been independently verified.",
    "stack": [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Vite"
    ],
    "doc": "README.md",
    "image": "/images/startek-corporate.webp",
    "imageAlt": "Startek corporate website homepage from the published source",
    "imageNote": "Actual local production build · published source",
    "number": "00"
  },
  {
    "slug": "startek-socials",
    "name": "Startek Socials",
    "kind": "Business · Links hub",
    "summary": "A lightweight responsive landing page connecting visitors to Startek and its specialist brand profiles.",
    "problem": "Visitors need a single entry point to discover the company's social profiles.",
    "implementation": "Static HTML, CSS and local image assets; GitHub Pages configuration.",
    "evidence": "Public source README and repository homepage metadata.",
    "limitations": "Static links page; destination and hosting availability are not freshly verified.",
    "stack": [
      "HTML",
      "CSS"
    ],
    "doc": "README.md",
    "image": "/images/startek-socials.webp",
    "imageAlt": "Startek Socials official brand links landing page",
    "imageNote": "Actual locally served GitHub source",
    "number": "00"
  },
  {
    "slug": "kevinmenuja.com",
    "name": "Kevin Menuja Portfolio",
    "kind": "Portfolio · Personal website",
    "summary": "A professional engineering portfolio with source-backed project case studies, technical insights and recruitment information.",
    "problem": "Present engineering experience and project evidence in a clear, responsive professional website.",
    "implementation": "Next.js, React and TypeScript with responsive assets, accessible UI and browser regression tests.",
    "evidence": "Existing portfolio source and local development verification.",
    "limitations": "Current local refinements are not claimed to be deployed to the public website.",
    "stack": [
      "Next.js",
      "React",
      "TypeScript"
    ],
    "image": "/images/kevin-portfolio.webp",
    "imageAlt": "Kevin Menuja portfolio homepage from local production build",
    "imageNote": "Actual local production build · portfolio preview",
    "number": "00"
  },
  {
    "slug": "opspilot-ai",
    "name": "OpsPilot AI",
    "kind": "Portfolio · Applied AI prototype",
    "summary": "A local operations copilot demonstration with ticket classification, optional LLM integration and approval-gated actions.",
    "problem": "Operations teams need assistance with ticket classification and controlled workflow actions.",
    "implementation": "Node.js, SQLite, optional OpenAI API integration and n8n webhooks. Includes a rule-based fallback.",
    "evidence": "Reviewed the local prototype README and source structure.",
    "limitations": "Local demonstration only, not an authenticated production SaaS. No public repository or live service verified.",
    "stack": [
      "Node.js",
      "SQLite",
      "OpenAI",
      "n8n"
    ],
    "publicSource": false,
    "image": "/images/opspilot-ai.webp",
    "imageAlt": "OpsPilot AI dashboard with fictional operations tickets",
    "imageNote": "Actual local prototype · rule-based demo and synthetic tickets",
    "number": "00"
  }
];

// The homepage is curated independently of the complete, source-backed catalog.
const homeOrder = ["tavriq-pos","startek-nexus","startek-print-hub-pos","serviceops-group-project","opspilot-ai"] as const;
const inventory = [...additions,...legacyProjects];
export const projects: Project[] = [
 ...homeOrder.map(slug=>{
  const project=inventory.find(p=>p.slug===slug);
  if(!project)throw new Error("Missing featured project: "+slug);
  return project;
 }),
 ...inventory.filter(p=>!homeOrder.some(slug=>slug===p.slug))
].map((p,i)=>({...p,number:String(i+1).padStart(2,"0")}));
export const featuredProjects = projects.slice(0,homeOrder.length);
export function projectRepository(p:Project){return p.publicSource===false||!verifiedRepository(p.slug)?undefined:github+"/"+p.slug;}

// Account-level repository, not a software project. Verified in the owner GitHub inventory.
export const profileRepository = {name:"GitHub profile README",url:github+"/kevin-menuja"} as const;
