"use client";

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/site';
import { BookingButton } from './appointment-provider';
import { SocialLinks } from './social-links';

const links = [
  ['women', 'Women'], ['mens-grooming', 'Men’s grooming'], ['nails', 'Nails'],
  ['bridal', 'Bridal'], ['pmu', 'PMU'], ['inspiration', 'Gallery'],
  ['service-details', 'Service details'], ['about', 'Our story'], ['visit', 'Visit us'],
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('');
  const toggle = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) { setOpen(false); toggle.current?.focus(); }
    };
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    };
    window.addEventListener('keydown', escape);
    window.addEventListener('pointerdown', outside);
    return () => { window.removeEventListener('keydown', escape); window.removeEventListener('pointerdown', outside); };
  }, [open]);

  useEffect(() => {
    if (open) navigation.current?.querySelector<HTMLAnchorElement>('a')?.focus();
  }, [open]);

  useEffect(() => {
    const syncHash = () => setActive(window.location.hash.slice(1));
    syncHash();
    window.addEventListener('hashchange', syncHash);
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      const chosenId = window.location.hash.slice(1);
      const chosen = links.some(([id]) => id === chosenId) ? document.getElementById(chosenId) : null;
      const chosenBounds = chosen?.getBoundingClientRect();
      // Adjacent cards can share a row: keep the explicitly selected destination active.
      if (chosenBounds && chosenBounds.top >= 0 && chosenBounds.top < window.innerHeight * .55 && chosenBounds.bottom > 150) { setActive(chosenId); return; }
      if (visible[0]) setActive(visible[0].target.id);
    }, { rootMargin: '-150px 0px -50% 0px', threshold: 0 });
    links.forEach(([id]) => { const section = document.getElementById(id); if (section) observer.observe(section); });
    return () => { observer.disconnect(); window.removeEventListener('hashchange', syncHash); };
  }, []);

  return <header className="header" ref={header} onBlur={event => {
    if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <div className="header-main">
      <a className="brand" href="#home" aria-label="AVIRAY home" onClick={() => setOpen(false)}><Image src={asset('/assets/logo.png')} width={1602} height={594} alt="AVIRAY Unisex Salon" sizes="180px" /></a>
      <div className="header-actions"><SocialLinks /><BookingButton className="button small header-booking" onClick={() => setOpen(false)} aria-label="Make an appointment"><span className="booking-full">Make an appointment</span><span className="booking-short">Book a visit</span><span aria-hidden="true">↗</span></BookingButton>
        <button ref={toggle} className="menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(value => !value)}><span /><span /></button>
      </div>
    </div>
    <nav ref={navigation} id="navigation" className={open ? 'open' : ''} aria-label="Main navigation">
      {links.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => { setActive(id); setOpen(false); }}>{label}</a>)}
      <div className="mobile-social"><SocialLinks /></div>
    </nav>
  </header>;
}
