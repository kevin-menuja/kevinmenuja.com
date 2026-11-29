type Example={language:string;code:string;caption:string;steps:string[]};
export const examples:Record<string,Example>={
 "reliable-pos-checkout":{language:"TypeScript",code:`// Within a transaction; unique constraint handles concurrent inserts.
const existing = await tx.order.findUnique({ where: { checkoutToken } });
if (existing) {
  if (existing.fingerprint !== fingerprint) throw new Error("Conflict");
  return existing;
}
// Recompute prices from server-owned menu data before writing.
return tx.order.create({ data: validatedOrder });`,caption:"Illustrative transaction fragment. The surrounding transaction, scoped uniqueness, conflict handling and pricing service are intentionally omitted.",steps:["Validated checkout request","Server-priced order snapshot","Atomic order and tender write","Retry returns prior result"]},
 "service-oriented-architecture":{language:"C#",code:`public interface IBillingService
{
    Task<BillResult> GenerateAsync(
        ReadingId reading, CancellationToken ct);
}
// Controller authenticates and validates the request.
// Application service owns the billing rule.
// Infrastructure implements persistence.`,caption:"Illustrative interface contract; these type names are placeholders, not copied source.",steps:["MVC client","Authenticated Web API","Application and domain rules","EF Core persistence"]},
 "preserving-financial-history":{language:"SQL",code:`-- Illustrative reporting view, not a deletion or migration.
SELECT id, issued_at, total
FROM invoices
WHERE issued_at >= :approved_cutoff
ORDER BY issued_at, id;`,caption:"The cutoff is an authorized server-supplied parameter. Earlier rows remain stored; auditing uses a separate authorized view.",steps:["Authorized reporting period","Read-only cutoff filter","Current report","Retained historical records"]},
 "ai-assisted-engineering":{language:"Shell",code:`git diff --check
npm run lint
npm run typecheck
npm run test:assistant
npm run test:e2e`,caption:"Example review checklist for this portfolio. Build first if browser tests use the production server; these checks do not deploy.",steps:["Bounded change request","Review source diff","Execute acceptance checks","Human release decision"]},
 "multi-tenant-saas-boundaries":{language:"JavaScript",code:`function canAccess(scope, outlet, action) {
  return scope.active === true &&
    scope.organizationId === outlet.organizationId &&
    scope.outletIds.includes(outlet.id) &&
    scope.permissions.includes(action);
}`,caption:"Teaching predicate over trusted server-resolved facts. The production policy needs additional checks and transactional enforcement.",steps:["Authenticated account","Organization membership","Outlet and module grant","Scoped service and database"]},
 "secure-role-based-access":{language:"JavaScript",code:`function canUpdateProject(session, project) {
  return session.active === true &&
    session.permissions.includes("project:update") &&
    session.workspaceId === project.workspaceId &&
    project.archived === false;
}`,caption:"Illustrative resource policy, not the Nexus production implementation. Server-side identity and database reads are prerequisites.",steps:["Validated session","Action permission","Resource relationship","Authorized mutation and audit"]},
 "grounded-retrieval-assistants":{language:"JavaScript",code:`function resolveEvidence(ids, candidates) {
  if (!Array.isArray(ids) || ids.length > 3) return null;
  if (new Set(ids).size !== ids.length) return null;
  if (ids.some(id => !candidates.some(p => p.id === id))) return null;
  return ids.map(id => candidates.find(p => p.id === id));
}`,caption:"Simplified ID allowlist: return original approved objects, never arbitrary generated text. Full schema checks and ranking live elsewhere.",steps:["Bounded question","Retrieve approved passages","Validate selected source IDs","Stream original text and citations"]},
 "approval-gated-ai-workflows":{language:"JavaScript",code:`function decide(state, decision) {
  if (state !== "pending") return state;
  if (decision === "approve") return "approved";
  if (decision === "reject") return "rejected";
  return state;
}`,caption:"Pure teaching transition. Persist decisions atomically and independently authorize execution in a real system.",steps:["Proposed action","Pending approval","Human decision","Separate authorized execution"]},
 "deployment-evidence-release-gates":{language:"Shell",code:`set -e
npm run lint
npm run build
npm run typecheck
npm run test:lab
npm run test:assistant
npm run test:e2e
# Deployment requires a separate approval.`,caption:"Illustrative fail-fast local gate using the existing commands. It does not deploy or establish production acceptance.",steps:["Pinned source revision","Build and automated checks","Environment acceptance","Explicit release approval"]},
 "backup-restore-acceptance":{language:"JavaScript",code:`function mayRehearse(manifest, target) {
  return target.isolated === true &&
    target.production === false &&
    manifest.schemaVersion === target.schemaVersion &&
    manifest.checksumVerified === true;
}`,caption:"Illustrative manifest policy only. Trusted destination identity and actual post-restore integrity tests are required.",steps:["Backup manifest","Verified isolated destination","Restore rehearsal","Integrity and workflow checks"]}
};
