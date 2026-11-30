/** Curated public-safe engineering evidence. Never expose private repository paths or credentials. */
export type FlagshipEvidence = {
 overview:string; architecture:{title:string;tech:string;detail:string}[];
 data:{entity:string;relationship:string;invariant:string}[];
 interfaces:{boundary:string;operation:string;control:string}[];
 decisions:{challenge:string;approach:string;tradeoff:string}[];
 verification:{label:string;kind:"Fresh check"|"Historical record"|"Open gate";detail:string}[];
 milestones:{date:string;title:string;detail:string}[];
 video:{file:string;poster:string;kind:string;steps:string[]};
 interfaceReel?:{file:string;poster:string;description:string};
};
export const flagshipEvidence:Record<string,FlagshipEvidence>={
 "tavriq-pos":{
 overview:"An independently developed restaurant SaaS prototype. Alpha 4 separates restaurant and outlet operations from the earlier single-restaurant system. The focus is correct tenant authorization, recorded checkout and operational traceability before commercial release. As of 1 December 2026, M1 security and recovery acceptance remains open; the latest committed source is 3ad3de8 with uncommitted authority-protocol candidate work.",
 architecture:[
 {title:"Restaurant workspace",tech:"Next.js / React",detail:"Authenticated outlet discovery, menu, POS, order history, shifts and reporting."},
 {title:"Tenant authorization",tech:"Auth.js / TypeScript",detail:"Resolve active account, organization membership, outlet assignment and module grants on the server."},
 {title:"Domain services",tech:"TypeScript / Prisma",detail:"Re-read menu prices, validate checkout requests and persist order, lines and tender atomically."},
 {title:"Relational storage",tech:"PostgreSQL",detail:"Tenant-aware composite relationships, scoped unique keys, immutable operational history and inventory movement records."}],
 data:[
 {entity:"Organization → Location",relationship:"One restaurant organization owns many outlets.",invariant:"An outlet belongs to exactly one organization."},
 {entity:"User → Membership → Organization",relationship:"Membership and outlet grants determine scope.",invariant:"Active account, membership and organization are required."},
 {entity:"OutletOrder → OutletOrderLine → OutletPayment",relationship:"An order has item snapshots and recorded tender.",invariant:"Tenant-scoped checkout token and matching request fingerprint prevent duplicate writes."},
 {entity:"OutletStockItem → OutletInventoryMovement",relationship:"Stock changes are recorded in an outlet-owned ledger.",invariant:"Movement request tokens are scoped to organization and outlet."}],
 interfaces:[
 {boundary:"Workspace discovery",operation:"Read accessible organizations and outlets",control:"Authenticated active platform membership"},
 {boundary:"Checkout",operation:"Submit menu quantities and recorded tender",control:"Server pricing, module authorization and atomic transaction"},
 {boundary:"Orders / reports",operation:"Read scoped history and local-date tender summaries",control:"Outlet membership plus appropriate module grant"},
 {boundary:"Inventory",operation:"Create stock items and record adjustment history",control:"Explicit module permissions and scoped records"}],
 decisions:[
 {challenge:"Prevent cross-restaurant access",approach:"Use persistent platform/legacy account scope, active memberships and outlet grants on the server.",tradeoff:"Every service requires explicit scope; a guessed outlet ID must not bypass the boundary."},
 {challenge:"Prevent repeated checkout and incorrect pricing",approach:"Re-read outlet menu prices and persist snapshots with a tenant-scoped token and request fingerprint.",tradeoff:"Manual card and QR records do not settle external payments."},
 {challenge:"Keep operational history auditable",approach:"Append inventory movements, void evidence and cash adjustments rather than rewriting financial history.",tradeoff:"Reconciliation and recipe consumption are separate release concerns."}],
 verification:[
 {label:"Inventory and low-stock regression",kind:"Historical record",detail:"November 28 supervisor record: 163 application tests, four bridge-policy tests, disposable migrations and signed-in stock isolation and threshold checks passed."},
 {label:"M1.15 and M1.16 guarded acceptance",kind:"Historical record",detail:"December 1 records show successful MFA/recovery, scoped access, restricted service suites, signed release checks, restored browser suites and 42 restored table digests/counts. These were disposable runs against the 3ad3de8 working tree, not a production release."},
 {label:"Authenticated local POS walkthrough",kind:"Fresh check",detail:"Synthetic owner, outlet and menu; real browser views of POS, order history and menu. No production transaction was made."},
 {label:"Release gates",kind:"Open gate",detail:"M1.13 live authority integration, independent rollback/recovery and final M1.17 closure remain open. Physical hardware and external payment acceptance are not established."}],
 milestones:[
 {date:"Alpha 4 · increments 5–9",title:"Tenant-native foundations",detail:"Checkout, invitation onboarding, staff grants, menu and outlet audit."},
 {date:"Alpha 4 · increments 10–11",title:"Reporting and cash operations",detail:"Daily tender summaries, shift reconciliation and recorded voids."},
 {date:"2026-11-28",title:"Inventory ledger",detail:"Source history records stock ledger and low-stock threshold development; supervisor-verified low-stock checks recorded."},
 {date:"2026-11-29",title:"Guarded restore refinement",detail:"Current private source history records restore preflight and error-handling changes; not a release."},
 {date:"2026-12-01",title:"MFA and restricted-runtime security",detail:"Guarded M1.15/16 passed; independent authority protocol rehearsal passed. Live auth-store coordination and final closure are still open."}],
 interfaceReel:{file:"tavriq-interface",poster:"/images/gallery/phase14/tavriq-invitation.webp",description:"New screenshot reel of invitation-only entry and responsive sign-in on local preview 2efda5f; form values visually concealed. Historical authenticated POS footage below is retained separately."},
 video:{file:"tavriq-pos",poster:"/images/tavriq-pos.webp",kind:"Historical local browser recording · synthetic data",steps:["Inspect an authenticated outlet POS with the demonstration menu.","Open the outlet order history.","Inspect tenant-native menu administration."]}
 },
 "startek-nexus":{
 overview:"A CRM development candidate for client relationships, projects, task coordination and staff management. The existing CRM supports dashboard, clients, projects, staff and accessible task/Kanban workflows. SAAS-06.4 (04a4c36, 1 December 2026) adds a separate disposable-only tenant identity and discovery candidate; commercial login and signup are not active.",
 architecture:[
 {title:"CRM dashboard",tech:"Next.js / React",detail:"Client and project lists, task boards, staff and activity views."},
 {title:"Authenticated routes",tech:"Next.js route handlers / Zod",detail:"Validate sessions, operational permissions and request data before mutations."},
 {title:"Record services",tech:"TypeScript / Prisma",detail:"Check links between records, scope list queries, archive records and append audit events."},
 {title:"Database safeguards",tech:"PostgreSQL",detail:"Relational constraints, restricted runtime roles, session invalidation and authentication admission functions."},
 {title:"Tenant foundation candidate",tech:"PostgreSQL / TypeScript",detail:"Sealed runtime configuration, guarded workspace adapters and separate tenant identity/discovery, tested only in disposable QA; not mounted in production."}],
 data:[
 {entity:"Client → Project → Task",relationship:"A project may link to a client; tasks may link to a project.",invariant:"Links are validated and archive state is preserved."},
 {entity:"Staff → Task",relationship:"A staff profile may be assigned tasks.",invariant:"Assignment references an eligible staff record."},
 {entity:"User → Staff / Client",relationship:"Optional unique identity links associate a user with a profile.",invariant:"Role and active-session checks run on the server."},
 {entity:"AuditEvent",relationship:"Business mutations record actor and entity.",invariant:"Audit history records actions rather than replacing them silently."}],
 interfaces:[
 {boundary:"Authentication",operation:"Login / logout",control:"Server session checks and database-backed admission safeguards"},
 {boundary:"Clients / projects",operation:"List and create/update records",control:"Private route wrapper, input schema and valid links"},
 {boundary:"Tasks / assignees",operation:"Create tasks and manage assignments",control:"Operational role checks and record validation"},
 {boundary:"Staff / dashboard",operation:"Review staff and CRM summaries",control:"Role-specific server authorization"}],
 decisions:[
 {challenge:"Keep authentication separate from UI",approach:"Apply private route wrappers, session invalidation and restricted runtime database roles.",tradeoff:"Requires independently provisioned database privileges."},
 {challenge:"Retain business relationships",approach:"Use foreign keys, explicit archive state and validated record links.",tradeoff:"Archiving and recovery need deliberate policies rather than destructive deletion."},
 {challenge:"Prevent premature release",approach:"Separate reproducible QA from signed review and publication approval.",tradeoff:"A successful build or browser capture does not establish authorization to publish."}],
 verification:[
 {label:"SAAS-06.4 guarded QA",kind:"Historical record",detail:"December 1 saved acceptance reports 14 gates, 16 unit, 22 integration and 22 Chromium tests passing (60 total). This is recorded disposable QA evidence, not a new run or commercial release."},
 {label:"UX visual matrix",kind:"Historical record",detail:"New gallery images originate from the signed-in synthetic QA visual matrix: dashboard, projects, clients, Kanban and mobile screens."},
 {label:"Tenant boundary design",kind:"Historical record",detail:"Distinct restricted authentication identity, signed cookie and membership-filtered workspace discovery. Runtime and migration credentials are separate in the disposable contract; the legacy CRM connection is unchanged."},
 {label:"Production and publication",kind:"Open gate",detail:"Identity-to-workspace integration, shared quotas, TLS, tenant CRUD, restore and independent release approval remain open. Public signup is disabled."}],
 milestones:[
 {date:"2026-11-27",title:"Clean-install source candidate",detail:"Reviewed initial local commit includes CRM routes, database baseline, auth safeguards and QA scripts."},
 {date:"2026-11-29",title:"Portfolio walkthrough",detail:"Captured synthetic project and staff views from an authenticated local candidate."},
 {date:"2026-12-01",title:"SAAS-06.2–06.4",detail:"Restricted connection factory, guarded workspace HTTP adapters and separate tenant identity/discovery candidate; no commercial activation."},
 {date:"Pending",title:"Release acceptance",detail:"Complete independent review, approved publication and production validation."}],
 interfaceReel:{file:"nexus-interface",poster:"/images/gallery/phase14/nexus-dashboard.webp",description:"New screenshot reel from the SAAS-06.4 synthetic Chromium QA visual matrix; existing CRM interfaces, not the unmounted tenant login candidate."},
 video:{file:"startek-nexus",poster:"/images/startek-nexus.webp",kind:"Historical local browser recording · isolated synthetic data",steps:["Review dashboard counts populated with synthetic records.","Inspect the projects workspace.","Inspect the staff workspace."]}
 },
 "startek-print-hub-pos":{
 overview:"A touch-first business POS for print-job operations. Its V1 design deliberately uses manually described invoice and quotation lines rather than product or SKU catalogues. Payment records, print jobs and cash reconciliation share authoritative transactional data.",
 architecture:[
 {title:"Windows POS browser",tech:"Next.js / React",detail:"Touch billing, quotation and job workflow interfaces."},
 {title:"Server-side operations",tech:"TypeScript / Zod",detail:"Server Actions and route handlers authenticate, authorize and validate input."},
 {title:"Financial domain",tech:"Prisma / PostgreSQL",detail:"Decimal totals, atomic invoice and payment writes, cash register and append-only audit records."},
 {title:"Receipt output",tech:"Browser / Windows driver",detail:"Persisted 80 mm receipt opens the browser print dialog; driver owns physical output."}],
 data:[
 {entity:"Quotation → Order → Invoice",relationship:"Accepted quotation snapshots convert into a job; the invoice bridge preserves one financial source of truth.",invariant:"Conversion cannot occur twice."},
 {entity:"Invoice → Payment / PaymentReversal",relationship:"Payments and reversals preserve financial history.",invariant:"No silent edits or deletion of finalized invoices."},
 {entity:"CashSession → drawer activity",relationship:"Eligible cash payments, expenses and movements reference an open drawer.",invariant:"Database controls serialize closing with activity."}],
 interfaces:[
 {boundary:"Billing server actions",operation:"Finalize invoice and record tender",control:"Server Decimal calculation, permissions and atomic numbering"},
 {boundary:"Quotation / order services",operation:"Convert quote and transition production status",control:"Role-aware transition policy and history"},
 {boundary:"Reports",operation:"Read operational totals and export CSV",control:"Authorized read model, date validation and CSV escaping"},
 {boundary:"Receipt / backup",operation:"Render persisted receipt; create portable backup",control:"Browser print boundary; administrator-only backup access"}],
 decisions:[
 {challenge:"Model print work without a product catalogue",approach:"Use free-text description, quantity and unit price snapshots.",tradeoff:"Raw-material inventory is outside V1 billing."},
 {challenge:"Keep payment and order history consistent",approach:"Share invoice transaction helpers and preserve append-only financial records.",tradeoff:"Voiding is not an automatic refund."},
 {challenge:"Support physical receipt printing",approach:"Use a persisted 80 mm document and the Windows browser print dialog.",tradeoff:"USB hardware and cutter behavior remain driver responsibilities."}],
 verification:[
 {label:"V1.0.1 acceptance record",kind:"Historical record",detail:"Pinned README records September 24–25 migration, authenticated smoke and owner-confirmed touchscreen/printer acceptance."},
 {label:"Financial safeguards",kind:"Historical record",detail:"Pinned business rules and architecture document serializable payments, archive cutoff and immutable history."},
 {label:"Current operating environment",kind:"Open gate",detail:"No fresh production database, workstation, hardware or customer-data tests were performed in Phase 8."}],
 milestones:[
 {date:"2026-09-13–14",title:"V1 workstation release",detail:"Historical owner-confirmed browser print and Windows touch acceptance; initial production deployment recorded."},
 {date:"2026-09-19",title:"Regional deployment refinement",detail:"Source README records function/database regional alignment and loading-state refinement."},
 {date:"2026-09-24–25",title:"V1.0.1 maintenance",detail:"Historical release acceptance documents username sign-in, staff administration and archive boundary."}],
 video:{file:"startek-print-hub-pos",poster:"/images/startek-print-hub-pos.webp",kind:"Annotated historical screenshot walkthrough · not a live transaction",steps:["Review the redacted administrator interface.","Understand free-text invoice and quotation lines.","Review the documented financial, reporting and print boundaries."]}
 },
 "serviceops-group-project":{
 overview:"Completed five-person Higher Diploma final group application. The project models field service coordination across five roles. My proposal-defined responsibilities were project management, solution architecture and backend integration; the implementation and screenshots are collaborative evidence.",
 architecture:[
 {title:"Role-aware web client",tech:"Next.js / React",detail:"Administrator, manager, technician, inventory and customer workspaces."},
 {title:"Backend proxy",tech:"Next.js route handler",detail:"Browser-facing proxy forwards configured API requests and handles session/token refresh."},
 {title:"Service API",tech:"ASP.NET Core / JWT",detail:"Controllers and services apply role and business workflow policies."},
 {title:"Data and files",tech:"EF Core / PostgreSQL",detail:"Relational requests, work orders, checklists, parts, notifications and attachment handling."}],
 data:[
 {entity:"Service request → Work order",relationship:"A request becomes assigned operational work.",invariant:"Assignments and status changes follow role-specific workflows."},
 {entity:"Technician → Work order / Checklist",relationship:"Technicians receive work and update tasks.",invariant:"Role-restricted endpoint operations govern updates."},
 {entity:"Spare part → Inventory transaction",relationship:"Stock movements support work-order handoff.",invariant:"Inventory changes are represented through backend operations."}],
 interfaces:[
 {boundary:"Next.js backend proxy",operation:"Forward authenticated browser requests",control:"Server-side token handling and configured API target"},
 {boundary:"Operations controller",operation:"Create requests, assign work, update checklists",control:"Endpoint role authorization"},
 {boundary:"Inventory controller",operation:"Read parts and record stock operations",control:"Backend role policies"},
 {boundary:"Reports / analytics",operation:"Read operational summaries",control:"Authenticated backend service boundaries"}],
 decisions:[
 {challenge:"Coordinate distinct operational roles",approach:"Design role-specific UI and API permission boundaries.",tradeoff:"Deployment acceptance still requires a security review."},
 {challenge:"Separate frontend from operational logic",approach:"Use a Next.js API proxy over ASP.NET Core services.",tradeoff:"Requires consistent configuration and integration contracts."},
 {challenge:"Model connected operational records",approach:"Use EF Core relationships and PostgreSQL migrations.",tradeoff:"Build success is not full workflow acceptance."}],
 verification:[
 {label:"Frontend and backend builds",kind:"Historical record",detail:"Pinned case study records backend build with zero warnings/errors, frontend lint and production build, and both GitHub build jobs."},
 {label:"Screenshot provenance",kind:"Historical record",detail:"Original checked-in group frontend previews show operations, inventory and customer history."},
 {label:"End-to-end and AI scope",kind:"Open gate",detail:"No fresh full workflow acceptance or production audit. AI Copilot and RAG are not implemented in the completed group project."}],
 milestones:[
 {date:"Semester 4",title:"Collaborative Computing Project",detail:"Five-member group developed the documented service operations system."},
 {date:"2026-11-17",title:"Curated archive",detail:"Source history records documentation, dependency and build verification, team attribution and authentic UI previews."}],
 video:{file:"serviceops-group-project",poster:"/images/serviceops.webp",kind:"Historical application screenshot walkthrough · group coursework",steps:["Review the operations workspace.","Inspect the inventory overview.","Review the customer service history."]}
 },
 "opspilot-ai":{
 overview:"A local applied-AI prototype demonstrating operations ticket classification and controlled tool execution. A deterministic fallback keeps demonstrations reproducible without an API key. The optional OpenAI integration is real source code, but this walkthrough deliberately uses rules-only mode.",
 architecture:[
 {title:"Operations dashboard",tech:"HTML / CSS / JavaScript",detail:"Ticket queue, assistant workspace, approval center and audit activity."},
 {title:"Local HTTP API",tech:"Node.js",detail:"Receives bounded JSON and controls ticket and approval mutations."},
 {title:"Assistant planner",tech:"Rules / optional OpenAI",detail:"Validates one proposed tool against a narrow allowlist; no approval-decision tool."},
 {title:"Persistence and events",tech:"SQLite / optional n8n",detail:"Stores tickets and approval history; best-effort webhook delivery of limited event metadata."}],
 data:[
 {entity:"Ticket",relationship:"Stores title, classification, priority and status.",invariant:"Rule or configured model output is identified; errors are not reported as successful AI results."},
 {entity:"Approval → Ticket",relationship:"A requested status-changing action references a ticket.",invariant:"A pending action does not change status until a local human decision."},
 {entity:"Audit",relationship:"Records local ticket and approval events.",invariant:"Demonstration audit is not identity-backed."}],
 interfaces:[
 {boundary:"GET /api/state",operation:"Read tickets, approvals and audit",control:"Local-only demo; no production identity authorization"},
 {boundary:"POST /api/analyze",operation:"Classify a request",control:"Bounded JSON and rule-based or configured model mode"},
 {boundary:"POST /api/assistant",operation:"Plan and execute a validated allowlisted tool",control:"Tool schema validation; approval-decision tool excluded"},
 {boundary:"Approval endpoints",operation:"Request and decide local actions",control:"Pending action validation and transaction"},
 {boundary:"Optional n8n webhook",operation:"Deliver limited event metadata",control:"Best-effort timeout; authenticated production webhook is future work"}],
 decisions:[
 {challenge:"Make AI behavior inspectable",approach:"Validate structured single-step tool plans against an allowlist; show rules-only mode when no key exists.",tradeoff:"No evaluation suite or autonomous multi-agent behavior is established."},
 {challenge:"Prevent silent status changes",approach:"Require explicit local approval for assignment, resolve and close actions.",tradeoff:"Local approvals lack authenticated actor identity."},
 {challenge:"Demonstrate automation without external exposure",approach:"Use SQLite fixtures and optional bounded event metadata to n8n.",tradeoff:"No durable retry queue or public-service security."}],
 verification:[
 {label:"11/11 source unit tests",kind:"Fresh check",detail:"Classification, bounded tool arguments and approval helpers passed in a local source archive."},
 {label:"Local walkthrough",kind:"Fresh check",detail:"Rules-only dashboard and synthetic ticket/approval demonstration; no OpenAI or n8n credentials loaded."},
 {label:"AI and production security",kind:"Open gate",detail:"Live LLM evaluation, webhook authentication, RBAC, rate limits and identity-backed approvals remain future work."}],
 milestones:[
 {date:"2026-11-16",title:"Working local MVP",detail:"Committed baseline operations demo."},
 {date:"2026-11-16",title:"Assistant and automation",detail:"Committed tool handling, responsive UI and n8n event workflow."},
 {date:"2026-11-29",title:"Portfolio evidence",detail:"Local tests and synthetic browser demonstration."}],
 video:{file:"opspilot-ai",poster:"/images/opspilot-ai.webp",kind:"Live local browser recording · rules only",steps:["Review the seeded operations ticket dashboard.","Inspect the copilot interface and rule-based fallback.","Inspect the pending synthetic approval; no live model or external automation is claimed."]}
 }
};
