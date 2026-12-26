import { social } from '@/lib/site';

export function SocialLinks() {
  return <div className="social-links" role="group" aria-label="AVIRAY social accounts">
    <a className="social-icon" href={social.instagram} target="_blank" rel="noopener noreferrer" aria-label="AVIRAY on Instagram (opens in a new tab)">
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" /><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" /></svg>
    </a>
    <button className="social-icon social-unavailable" type="button" disabled aria-label="Facebook unavailable: official page link pending verification" title="Facebook link pending verification">
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.2 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.4 0-4 1.4-4 4.1v2.3H8.3V13H11v8h3.2Z" /></svg>
    </button>
  </div>;
}
