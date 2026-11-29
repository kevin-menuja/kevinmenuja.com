import { BrandIcon } from "./brand-icon";
import { github } from "../projects";

const platforms = [
  { name: "GitHub", href: github, icon: "github" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/kevin-menuja-st20345403", icon: "linkedin" },
  { name: "YouTube", href: "https://youtube.com/@kevinmenuja", icon: "youtube" },
  { name: "Facebook", href: "https://www.facebook.com/share/18S9foYUWq/?mibextid=wwXIfr", icon: "facebook" },
  { name: "Instagram", href: "https://www.instagram.com/kevsss_11", icon: "instagram" },
  { name: "TikTok", href: "https://www.tiktok.com/@kevsss_410", icon: "tiktok" },
] as const;

export function SocialLinks() {
  return <ul className="social-links" aria-label="Social media">
    {platforms.map(({ name, href, icon }) => <li key={name}>
      <a target="_blank" rel="noopener noreferrer" aria-describedby="external-new-tab-note" className="social-link" href={href} aria-label={name} title={name}>
        <span className="social-icon-frame"><BrandIcon icon={icon}/></span>
      </a>
    </li>)}
  </ul>;
}
