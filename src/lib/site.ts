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
  services: ['Hair', 'Skin', 'Nails', 'Bridal & occasions', "Men's grooming", 'Grooming', 'Help me choose'],
} as const;
