import type { NextConfig } from "next";
const config: NextConfig = {
 // Keep dependency tracing and bundling inside this standalone repository.
 turbopack:{root:__dirname},
 outputFileTracingRoot:__dirname,
 poweredByHeader:false,
 images:{unoptimized:true},
 async headers(){return [{source:"/:path*",headers:[
  {key:"X-Content-Type-Options",value:"nosniff"},
  {key:"X-DNS-Prefetch-Control",value:"off"},
  {key:"X-Frame-Options",value:"DENY"},
  {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
  {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"},
  ...(process.env.PORTFOLIO_CSP_REPORT_ONLY==="1"?[{key:"Content-Security-Policy-Report-Only",value:"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'"}]:[]),
  {key:"Content-Security-Policy",value:"default-src 'self'; script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self' blob:; connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self' mailto:"}
 ]}];}
};
export default config;
