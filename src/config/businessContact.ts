/**
 * Public Frontend Business Contact Configuration
 *
 * All values in this module are intentionally public-facing business contact details
 * displayed on the website (Navbar, Footer, Contact page, Floating Contact, WhatsApp CTAs).
 * Do NOT store private API keys or confidential credentials in this file, and do NOT
 * register public contact strings as secret environment variables in Netlify.
 */
export const businessContact = {
  businessName: 'Krishna Enterprises',
  brandName: 'Krishna Carpet',
  whatsappNumber: '919319106111',
  phone: '+919319106111',
  phoneDisplay: '+91 93191 06111',
  email: 'jhakrishna2711@gmail.com',
  cityLabel: 'New Delhi',
  shortAddress: 'Sangam Vihar, New Delhi',
  address: 'G/F, House No. I-311/B, Sangam Vihar, South Delhi, New Delhi – 110062',
  fullAddress: 'G/F, House No. I-311/B, Sangam Vihar, South Delhi, New Delhi – 110062, India',
  mapsUrl: 'https://maps.google.com/?q=Sangam+Vihar+New+Delhi+110062',
  indiamartUrl: 'https://showroom.indiamart.com/D0073_2448_krishnaenterprises-193393399/',
  workingHours: 'Monday – Saturday, 9:00 AM – 6:00 PM',
  workingHoursShort: 'Mon – Sat, 9:00 AM – 6:00 PM',
  gstin: '07CMEPT6862R1ZY',
} as const;

export function createPhoneHref(phone: string = businessContact.phone): string {
  return `tel:${phone}`;
}

export function createMailtoHref(subject?: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  // URLSearchParams encodes spaces as '+'; mailto clients expect '%20'
  const mailtoQuery = query.replace(/\+/g, '%20');
  return mailtoQuery
    ? `mailto:${businessContact.email}?${mailtoQuery}`
    : `mailto:${businessContact.email}`;
}

export function createWhatsAppLink(
  message: string,
  product?: { id: number | string; name: string }
): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const productContext = product
    ? `\nProduct: ${product.name}${origin ? `\nProduct link: ${origin}/collections#collection-${product.id}` : ''}`
    : '';
  const text = `${message}${productContext}`;

  return `https://wa.me/${businessContact.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
