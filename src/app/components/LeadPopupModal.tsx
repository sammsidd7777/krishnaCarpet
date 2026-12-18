import { useState, type FormEvent } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { useLocation } from 'react-router';
import { useAppDispatch, useAppSelector } from '../../store';
import { closeLeadPopup } from '../../store/slices/uiSlice';
import { useCreateLeadMutation, useGetPublicCategoriesQuery } from '../../store/api/baseApi';

export function LeadPopupModal() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { leadPopupOpen, leadPopupContext } = useAppSelector((state) => state.ui);
  const { data: catRes } = useGetPublicCategoriesQuery();
  const [createLead, { isLoading }] = useCreateLeadMutation();

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [interestedCategory, setInterestedCategory] = useState(
    leadPopupContext.interestedCategory || ''
  );
  const [propertyType, setPropertyType] = useState<'Residential' | 'Commercial'>('Residential');
  const [cityLocation, setCityLocation] = useState('');
  const [preferredContactTime, setPreferredContactTime] = useState('');
  const [requirementDescription, setRequirementDescription] = useState('');
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!leadPopupOpen) return null;

  const categories = catRes?.data || [];

  const handleClose = () => {
    setSubmittedLeadId(null);
    setErrorMsg('');
    dispatch(closeLeadPopup({ rememberDismissal: true }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await createLead({
        customerName,
        mobile,
        email,
        interestedProduct: leadPopupContext.interestedProduct || null,
        interestedProductName: leadPopupContext.interestedProductName || '',
        interestedCategory: interestedCategory || leadPopupContext.interestedCategory || '',
        propertyType,
        cityLocation,
        preferredContactTime,
        requirementDescription,
        sourcePage: leadPopupContext.sourcePage || location.pathname,
      }).unwrap();

      setSubmittedLeadId(res?.data?.leadId || 'SUBMITTED');
      setCustomerName('');
      setMobile('');
      setEmail('');
      setCityLocation('');
      setPreferredContactTime('');
      setRequirementDescription('');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Unable to submit enquiry. Please check your details.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Product and Consultation Enquiry"
    >
      <div className="relative w-full max-w-lg rounded-2xl border border-[#E4E0D6] bg-[#141414] p-6 text-[#24231F] shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close enquiry popup"
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#77746D] hover:bg-white/10 hover:text-[#24231F]"
        >
          <X className="h-5 w-5" />
        </button>

        {submittedLeadId ? (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#434D5B]" />
            <h3 className="text-2xl font-semibold">Enquiry Received</h3>
            <p className="text-sm text-[#4A4942]">
              Your reference ID is <span className="font-semibold text-[#434D5B]">{submittedLeadId}</span>.
              Our team will contact you shortly.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg bg-[#434D5B] px-6 py-2.5 text-sm font-medium text-[#0D0D0D] hover:bg-[#24231F]"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs uppercase tracking-[0.25em] text-[#434D5B]">Krishna Carpet</p>
            <h3 className="mt-1 text-2xl font-semibold">Request Consultation / Sample</h3>
            {leadPopupContext.interestedProductName && (
              <p className="mt-1 text-xs text-[#4A4942]">
                Enquiring about: <strong className="text-[#434D5B]">{leadPopupContext.interestedProductName}</strong>
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              {errorMsg && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Your Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#D4AF37] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number *"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#D4AF37] focus:outline-none"
                />
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as 'Residential' | 'Commercial')}
                  className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="City / Location"
                  value={cityLocation}
                  onChange={(e) => setCityLocation(e.target.value)}
                  className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#D4AF37] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Preferred Contact Time"
                  value={preferredContactTime}
                  onChange={(e) => setPreferredContactTime(e.target.value)}
                  className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              {!leadPopupContext.interestedProductName && (
                <select
                  value={interestedCategory}
                  onChange={(e) => setInterestedCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] focus:border-[#D4AF37] focus:outline-none"
                >
                  <option value="">Select Interested Category (optional)</option>
                  {categories.map((c: any) => (
                    <option key={c._id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="Wall-to-Wall Carpets">Wall-to-Wall Carpets</option>
                  <option value="Carpet Tiles">Carpet Tiles</option>
                  <option value="Wooden Flooring">Wooden Flooring</option>
                  <option value="Artificial Grass">Artificial Grass</option>
                </select>
              )}

              <textarea
                rows={3}
                placeholder="Tell us about your requirement..."
                value={requirementDescription}
                onChange={(e) => setRequirementDescription(e.target.value)}
                className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2.5 text-sm text-[#24231F] placeholder:text-[#77746D] focus:border-[#D4AF37] focus:outline-none"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-[#434D5B] py-3 text-sm font-semibold text-[#0D0D0D] hover:bg-[#24231F] disabled:opacity-60"
              >
                {isLoading ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
