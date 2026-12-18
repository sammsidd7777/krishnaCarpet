import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSubmitContactMutation } from '../../store/api/baseApi';
import { EditorialHero } from '../components/design-system/LuxuryUI';
import {
  businessContact,
  createMailtoHref,
  createPhoneHref,
  createWhatsAppLink,
} from '../../config/businessContact';

export function ContactPage() {
  const [submitContact, { isLoading }] = useSubmitContactMutation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await submitContact({ name, email, phone, subject, message }).unwrap();
      setSuccessMsg(
        res?.message || 'Thank you for reaching out. Our team will contact you shortly.'
      );
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Unable to send your message. Please try again.');
    }
  };

  const whatsappHref = createWhatsAppLink(
    'Hello Krishna Enterprises, I would like to enquire about carpets and flooring.'
  );

  return (
    <div className="bg-[#F7F5EF] text-[#24231F] min-h-screen">
      <EditorialHero
        eyebrow="ENQUIRY DESK · NEW DELHI"
        title="CONTACT US"
        description="Reach out with your product category, approximate square footage, delivery location, and expected timeline for tailored swatch and quotation support."
        backgroundImage="/serviceImg/room2.jpeg"
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]}
      />

      <div className="max-w-[1440px] mx-auto px-2 sm:px-3 py-4 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-1.5">
          {/* LEFT 5 cols: #434D5B Slate Contact Details Panel */}
          <div className="lg:col-span-5 bg-[#434D5B] text-white p-8 sm:p-12 rounded-tr-[48px] md:rounded-tr-[64px] flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-white/75">
                KRISHNA ENTERPRISES
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                SPEAK WITH OUR TEAM
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                Product enquiries, physical sample requests, bulk corporate supply, and project quotations.
              </p>
            </div>

            <div className="space-y-4 text-xs sm:text-sm border-t border-white/20 pt-6">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-white/80" />
                <span>{businessContact.fullAddress}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0 text-white/80" />
                <a href={createPhoneHref()} className="hover:underline">
                  {businessContact.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 shrink-0 text-white/80" />
                <a href={createMailtoHref()} className="hover:underline">
                  {businessContact.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock3 className="w-4 h-4 shrink-0 text-white/80" />
                <span>{businessContact.workingHours}</span>
              </div>
            </div>

            {whatsappHref && (
              <div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-white px-6 py-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#24231F] hover:bg-[#929082] hover:text-white transition"
                >
                  <MessageCircle className="w-4 h-4" /> WHATSAPP OUR TEAM
                </a>
              </div>
            )}
          </div>

          {/* RIGHT 7 cols: Crisp White Enquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#E4E0D6] p-8 sm:p-12 rounded-br-[48px] md:rounded-br-[64px] space-y-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#77746D]">
                SEND AN ENQUIRY
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold uppercase tracking-[0.05em]">
                REQUEST A QUOTE OR SAMPLE
              </h2>
            </div>

            {successMsg && (
              <div className="border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div className="border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-[#D4D1C7] bg-[#F7F5EF] px-4 py-3 text-sm text-[#24231F] focus:border-[#434D5B] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-[#D4D1C7] bg-[#F7F5EF] px-4 py-3 text-sm text-[#24231F] focus:border-[#434D5B] focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  required
                  placeholder="Email Address *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-[#D4D1C7] bg-[#F7F5EF] px-4 py-3 text-sm text-[#24231F] focus:border-[#434D5B] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Product / Category Interest"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full border border-[#D4D1C7] bg-[#F7F5EF] px-4 py-3 text-sm text-[#24231F] focus:border-[#434D5B] focus:outline-none"
                />
              </div>

              <textarea
                rows={4}
                required
                placeholder="Tell us about your space, approximate area (sq ft), city, and timeline *"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border border-[#D4D1C7] bg-[#F7F5EF] px-4 py-3 text-sm text-[#24231F] focus:border-[#434D5B] focus:outline-none"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="bg-[#434D5B] px-8 py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white hover:bg-[#24231F] disabled:opacity-60 transition"
              >
                {isLoading ? 'SENDING...' : 'SUBMIT ENQUIRY'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
