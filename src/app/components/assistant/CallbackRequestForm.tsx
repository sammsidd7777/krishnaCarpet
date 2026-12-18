import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Mail, MessageCircle, Phone } from 'lucide-react';
import {
  businessContact,
  createMailtoHref,
  createPhoneHref,
  createWhatsAppLink,
} from '../../../config/businessContact';
import { useCreateLeadMutation } from '../../../store/api/baseApi';

interface CallbackDraft {
  name: string;
  phone: string;
  email: string;
  enquiryType: string;
  message: string;
}

interface CallbackRequestFormProps {
  onBack: () => void;
  productContext?: { id: number; name: string };
}

const initialDraft: CallbackDraft = {
  name: '',
  phone: '',
  email: '',
  enquiryType: '',
  message: '',
};

export function CallbackRequestForm({ onBack, productContext }: CallbackRequestFormProps) {
  const [createLead, { isLoading }] = useCreateLeadMutation();
  const [draft, setDraft] = useState(initialDraft);
  const [submittedDraft, setSubmittedDraft] = useState<CallbackDraft | null>(null);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState('');
  const [submitWarning, setSubmitWarning] = useState('');

  const whatsappLink = submittedDraft
    ? createWhatsAppLink(
        [
          'Hello Krishna Enterprises,',
          'I would like to request a callback.',
          submittedLeadId ? `Reference ID: ${submittedLeadId}` : '',
          `Name: ${submittedDraft.name}`,
          `Phone: ${submittedDraft.phone}`,
          submittedDraft.email ? `Email: ${submittedDraft.email}` : '',
          `Enquiry type: ${submittedDraft.enquiryType}`,
          `Message: ${submittedDraft.message}`,
        ]
          .filter(Boolean)
          .join('\n'),
        productContext
      )
    : undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    if (!form.reportValidity()) return;

    const cleanDigits = draft.phone.replace(/\D/g, '');
    if (!/^[0-9+() -]+$/.test(draft.phone) || cleanDigits.length < 8) {
      setPhoneError('Enter a valid contact number with at least 8 digits.');
      return;
    }

    setPhoneError('');
    setSubmitWarning('');

    try {
      const response = await createLead({
        customerName: draft.name.trim(),
        mobile: cleanDigits.slice(-15),
        email: draft.email.trim(),
        interestedProductName: productContext?.name || '',
        propertyType: 'Residential',
        requirementDescription: `[Callback Request · ${draft.enquiryType}] ${draft.message.trim()}`,
        sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/assistant',
      }).unwrap();

      setSubmittedLeadId(response?.data?.leadId || 'RECEIVED');
      setSubmittedDraft(draft);
    } catch {
      setSubmitWarning(
        'Direct submission is temporarily unavailable. You can still reach our team immediately below.'
      );
      setSubmittedDraft(draft);
    }
  };

  if (submittedDraft) {
    return (
      <section className="assistant-callback-confirmation" aria-live="polite">
        <span className="assistant-callback-confirmation__icon">
          <Check size={18} />
        </span>
        <p className="assistant-panel__eyebrow">
          {submittedLeadId ? 'Callback request received' : 'Direct contact options'}
        </p>
        <h3>
          {submittedLeadId
            ? 'Our team has received your callback request.'
            : 'Reach our team directly below.'}
        </h3>
        <p>
          {submittedLeadId
            ? `Reference ID: ${submittedLeadId}. You can also connect immediately on WhatsApp, phone, or email.`
            : submitWarning}
        </p>
        <div className="assistant-contact-actions">
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="assistant-contact-action assistant-contact-action--primary"
            >
              <MessageCircle size={16} /> Send on WhatsApp
            </a>
          )}
          <a href={createPhoneHref()} className="assistant-contact-action">
            <Phone size={16} /> Call {businessContact.phoneDisplay}
          </a>
          <a
            href={createMailtoHref(
              `Callback request: ${submittedDraft.enquiryType}`,
              `Name: ${submittedDraft.name}\nPhone: ${submittedDraft.phone}\n${
                submittedDraft.email ? `Email: ${submittedDraft.email}\n` : ''
              }Enquiry: ${submittedDraft.enquiryType}\nMessage: ${submittedDraft.message}`
            )}
            className="assistant-contact-action"
          >
            <Mail size={16} /> Email the team
          </a>
        </div>
        <button type="button" className="assistant-back-button" onClick={onBack}>
          <ArrowLeft size={15} /> Back to assistant
        </button>
      </section>
    );
  }

  return (
    <section className="assistant-callback">
      <button type="button" className="assistant-back-button" onClick={onBack}>
        <ArrowLeft size={15} /> Back to assistant
      </button>
      <p className="assistant-panel__eyebrow">Human support · Callback request</p>
      <h3>Tell us how we can help.</h3>
      <p className="assistant-callback__notice">
        Share your contact details and our flooring advisory team will follow up with you shortly.
      </p>
      <form className="assistant-callback__form" onSubmit={handleSubmit}>
        <label>
          Your name
          <input
            autoComplete="name"
            maxLength={100}
            name="name"
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            required
            value={draft.name}
          />
        </label>
        <label>
          Contact number
          <input
            autoComplete="tel"
            inputMode="tel"
            maxLength={24}
            name="phone"
            onChange={(event) => {
              setDraft({ ...draft, phone: event.target.value });
              setPhoneError('');
            }}
            required
            type="tel"
            value={draft.phone}
          />
          {phoneError && <span className="assistant-field-error">{phoneError}</span>}
        </label>
        <label>
          Email <span>(optional)</span>
          <input
            autoComplete="email"
            maxLength={160}
            name="email"
            onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            type="email"
            value={draft.email}
          />
        </label>
        <label>
          Enquiry type
          <select
            name="enquiryType"
            onChange={(event) => setDraft({ ...draft, enquiryType: event.target.value })}
            required
            value={draft.enquiryType}
          >
            <option value="">Choose a topic</option>
            <option>Carpet recommendation</option>
            <option>Product pricing or samples</option>
            <option>Measurement and installation</option>
            <option>Custom carpet enquiry</option>
            <option>Other assistance</option>
          </select>
        </label>
        <label>
          How can we help?
          <textarea
            maxLength={1000}
            name="message"
            onChange={(event) => setDraft({ ...draft, message: event.target.value })}
            required
            rows={3}
            value={draft.message}
          />
        </label>
        <button type="submit" disabled={isLoading} className="assistant-submit-button">
          {isLoading ? 'Submitting…' : 'Request callback'} <ArrowUpRight size={16} />
        </button>
      </form>
    </section>
  );
}
