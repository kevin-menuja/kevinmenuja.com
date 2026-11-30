import siteConfig from "./site-config.json";

// Match structured data and metadata to the deployment environment.
export function siteOrigin(){
 const host=process.env.VERCEL_ENV==="production"?process.env.VERCEL_PROJECT_PRODUCTION_URL:process.env.VERCEL_URL;
 return host?"https://"+host:siteConfig.publicOrigin;
}
