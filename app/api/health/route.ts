// Liveness only: no dependencies, secrets, version identifiers or readiness claims.
export const dynamic="force-dynamic";
export function GET(){return Response.json({status:"ok"},{headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});}
