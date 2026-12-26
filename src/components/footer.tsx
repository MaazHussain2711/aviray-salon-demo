import Image from 'next/image';
import { asset, salon } from '@/lib/site';
import Link from 'next/link';
import { SocialLinks } from './social-links';

export function Footer() {
  return <footer className="footer">
    <div className="footer-top"><a className="brand footer-brand" href="#home" aria-label="Back to AVIRAY home"><Image src={asset('/assets/logo.png')} width={1602} height={594} alt="AVIRAY Unisex Salon" sizes="180px" /></a><p>Beauty, in your own light.</p><a href="#home" className="back-top">Back to top <span aria-hidden="true">↑</span></a></div>
    <div className="footer-connect"><div><p className="eyebrow">LET’S KEEP IN TOUCH</p><SocialLinks /><p className="social-note">Facebook link pending verification.</p></div><div><p>Primary: <a href={salon.telephone}>{salon.phone}</a></p><p>Secondary: <a href={salon.secondaryTelephone}>{salon.secondaryPhone}</a></p><a className="text-link dark" href={`https://wa.me/${salon.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp AVIRAY <span aria-hidden="true">↗</span></a></div></div>
    <div className="footer-bottom"><span>© <span id="year">2026</span> AVIRAY Unisex Salon</span><span>Hair · Skin · Bridal · Nails · PMU</span><Link className="privacy-button" href="/privacy/">Privacy Policy</Link></div>
  </footer>;
}
