export const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, '') || '';
export const asset = (path: string) => `${basePath}${path}`;
export const siteURL = 'https://aviraysalon.com';
export const salon = {
  name: 'AVIRAY Unisex Salon',
  phone: '+91 96632 12469',
  telephone: 'tel:+919663212469',
  whatsapp: '919663212469',
  secondaryPhone: '+91 99805 31469',
  secondaryTelephone: 'tel:+919980531469',
  services: ['Hair', 'Skin', 'Nails', 'Bridal & occasions', 'PMU', "Men's grooming", 'Grooming', 'Help me choose'],
} as const;

// Instagram was verified in the owner's Meta Accounts Center on 26 Dec 2026.
// Facebook stays unavailable until legacy Page control and its public URL are verified.
export const social = { instagram: 'https://www.instagram.com/aviray_salon/' } as const;

