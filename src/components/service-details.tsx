import { BookingButton } from './appointment-provider';

// Service names are drawn from the approved salon menu; no prices are implied.
const categories = [
  { id: 'women', label: 'Women', title: 'Care, your way.', service: 'Hair',
    description: 'Explore hair, skin and body care from the AVIRAY menu. Discuss your preferences with the team before choosing your service.',
    items: ['Haircuts, shampoo & styling', 'Hair colour, highlights, balayage & ombre', 'Hair spa & scalp care', 'Threading, waxing, facials & body care'] },
  { id: 'nails', label: 'Nails', title: 'The finishing details.', service: 'Nails',
    description: 'From a neat nail finish to time for your hands and feet. Choose from the salon’s manicure and pedicure menu.',
    items: ['Nail cutting & filing', 'Nail polish', 'Express & aroma manicures and pedicures', 'Candle, Lotus & Bombshell manicures and pedicures'] },
  { id: 'bridal', label: 'Bridal', title: 'For your occasion.', service: 'Bridal & occasions',
    description: 'Talk through your bridal or occasion look with the salon, including makeup, hair styling and preparation for your date.',
    items: ['Bridal & occasion look enquiries', 'Hair styling for your occasion', 'Bridal facial: Hydrate & Glow', 'Bridal facial: Radiant & Glowing Skin'] },
  { id: 'pmu', label: 'PMU', title: 'Start with a conversation.', service: 'PMU',
    description: 'Enquire about permanent makeup (PMU). Ask the salon about available options, suitability, preparation and aftercare before deciding on an appointment.',
    items: [] },
] as const;

export function ServiceDetails() {
  return <section className="service-details section-pad" id="service-details" aria-labelledby="service-details-title">
    <div className="section-heading"><div><p className="eyebrow">EXPLORE YOUR OPTIONS</p><h2 id="service-details-title">A little more <em>detail.</em></h2></div><p>Find your service, then talk it through.<br />The team will confirm options, pricing and availability.</p></div>
    <div className="detail-grid">{categories.map(category => <article className="detail-card" id={category.id} key={category.id} aria-labelledby={`${category.id}-title`} tabIndex={-1}>
      <p className="detail-category">{category.label}</p><h3 id={`${category.id}-title`}>{category.title}</h3><p>{category.description}</p>
      {category.items.length > 0 && <ul>{category.items.map(item => <li key={item}>{item}</li>)}</ul>}
      <BookingButton service={category.service} className="text-link dark">Enquire about {category.label === 'Women' ? 'women’s services' : category.label.toLowerCase()} <span aria-hidden="true">↗</span></BookingButton>
    </article>)}</div>
  </section>;
}
