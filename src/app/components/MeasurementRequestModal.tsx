import { useState, type FormEvent } from 'react';
import { X, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store';
import { closeMeasurementModal } from '../../store/slices/uiSlice';
import { useCreateMeasurementMutation } from '../../store/api/baseApi';

interface RoomInput {
  roomType: string;
  length: string;
  width: string;
  unit: 'ft' | 'm';
}

export function MeasurementRequestModal() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.measurementModalOpen);
  const [createMeasurement, { isLoading }] = useCreateMeasurementMutation();

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [propertyType, setPropertyType] = useState<'Residential' | 'Commercial'>('Residential');
  const [flooringRequirement, setFlooringRequirement] = useState('');
  const [location, setLocation] = useState('');
  const [preferredVisitDate, setPreferredVisitDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [unknownMeasurements, setUnknownMeasurements] = useState(false);
  const [rooms, setRooms] = useState<RoomInput[]>([
    { roomType: 'Living Room', length: '', width: '', unit: 'ft' },
  ]);
  const [files, setFiles] = useState<FileList | null>(null);
  const [resultInfo, setResultInfo] = useState<{ requestId: string; totalApproxAreaSqFt?: number } | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleClose = () => {
    setResultInfo(null);
    setErrorMsg('');
    dispatch(closeMeasurementModal());
  };

  const addRoom = () => {
    setRooms((prev) => [...prev, { roomType: 'Bedroom', length: '', width: '', unit: 'ft' }]);
  };

  const removeRoom = (idx: number) => {
    setRooms((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateRoom = (idx: number, patch: Partial<RoomInput>) => {
    setRooms((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const formData = new FormData();
      formData.append('customerName', customerName);
      formData.append('mobile', mobile);
      formData.append('email', email);
      formData.append('propertyType', propertyType);
      formData.append('flooringRequirement', flooringRequirement);
      formData.append('location', location);
      formData.append('preferredVisitDate', preferredVisitDate);
      formData.append('preferredTime', preferredTime);
      formData.append('additionalNotes', additionalNotes);
      formData.append('unknownMeasurements', String(unknownMeasurements));
      formData.append('rooms', JSON.stringify(unknownMeasurements ? [] : rooms));
      if (files) {
        Array.from(files).forEach((f) => formData.append('roomImages', f));
      }

      const res = await createMeasurement(formData).unwrap();
      setResultInfo({
        requestId: res?.data?.requestId,
        totalApproxAreaSqFt: res?.data?.totalApproxAreaSqFt,
      });
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to submit measurement request.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Room Measurement and Site Visit Request"
    >
      <div className="relative my-8 w-full max-w-2xl rounded-2xl border border-[#E4E0D6] bg-[#141414] p-6 text-[#24231F] shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close measurement request modal"
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#77746D] hover:bg-white/10 hover:text-[#24231F]"
        >
          <X className="h-5 w-5" />
        </button>

        {resultInfo ? (
          <div className="py-6 text-center space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#434D5B]" />
            <h3 className="text-2xl font-semibold">Measurement Request Submitted</h3>
            <p className="text-sm text-[#4A4942]">
              Request ID: <strong className="text-[#434D5B]">{resultInfo.requestId}</strong>
              {resultInfo.totalApproxAreaSqFt ? (
                <> • Approx. Calculated Area: {resultInfo.totalApproxAreaSqFt} sq.ft</>
              ) : null}
            </p>
            <p className="text-xs text-[#77746D]">
              Note: Approximate area is for reference only. Actual measurements and final pricing will be confirmed by our team during the on-site visit.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg bg-[#434D5B] px-6 py-2.5 text-sm font-medium text-[#0D0D0D]"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <p className="text-xs uppercase tracking-[0.25em] text-[#434D5B]">On-Site Consultation</p>
            <h3 className="mt-1 text-2xl font-semibold">Request Room Measurement / Site Visit</h3>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              {errorMsg && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Customer Name *"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number *"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                />
                <input
                  type="email"
                  placeholder="Email (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value as 'Residential' | 'Commercial')}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                >
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                </select>
                <input
                  type="text"
                  placeholder="Flooring Requirement (e.g. Carpet Tiles)"
                  value={flooringRequirement}
                  onChange={(e) => setFlooringRequirement(e.target.value)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                />
                <input
                  type="text"
                  required
                  placeholder="Site Location / Address *"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-[#4A4942]">
                <input
                  type="checkbox"
                  checked={unknownMeasurements}
                  onChange={(e) => setUnknownMeasurements(e.target.checked)}
                />
                I do not know my room measurements (please measure on-site)
              </label>

              {!unknownMeasurements && (
                <div className="space-y-2 rounded-xl border border-[#E4E0D6] bg-black/30 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#434D5B]">Rooms (Approximate)</span>
                    <button
                      type="button"
                      onClick={addRoom}
                      className="inline-flex items-center gap-1 text-xs text-[#434D5B] hover:underline"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Room
                    </button>
                  </div>
                  {rooms.map((room, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="Room Type"
                        value={room.roomType}
                        onChange={(e) => updateRoom(idx, { roomType: e.target.value })}
                        className="col-span-4 rounded border border-[#D4D1C7] bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Length"
                        value={room.length}
                        onChange={(e) => updateRoom(idx, { length: e.target.value })}
                        className="col-span-3 rounded border border-[#D4D1C7] bg-white px-2 py-1.5 text-xs"
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Width"
                        value={room.width}
                        onChange={(e) => updateRoom(idx, { width: e.target.value })}
                        className="col-span-3 rounded border border-[#D4D1C7] bg-white px-2 py-1.5 text-xs"
                      />
                      <select
                        value={room.unit}
                        onChange={(e) => updateRoom(idx, { unit: e.target.value as 'ft' | 'm' })}
                        className="col-span-1 rounded border border-[#D4D1C7] bg-white px-1 py-1.5 text-xs"
                      >
                        <option value="ft">ft</option>
                        <option value="m">m</option>
                      </select>
                      {rooms.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRoom(idx)}
                          className="col-span-1 text-red-400 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="date"
                  value={preferredVisitDate}
                  onChange={(e) => setPreferredVisitDate(e.target.value)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                />
                <input
                  type="text"
                  placeholder="Preferred Time (e.g. 11 AM)"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
                />
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setFiles(e.target.files)}
                  className="rounded-lg border border-[#D4D1C7] bg-white px-3 py-1.5 text-xs text-[#4A4942]"
                />
              </div>

              <textarea
                rows={2}
                placeholder="Additional Notes"
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                className="w-full rounded-lg border border-[#D4D1C7] bg-white px-3 py-2 text-sm text-[#24231F]"
              />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-[#434D5B] py-3 text-sm font-semibold text-[#0D0D0D] hover:bg-[#24231F] disabled:opacity-60"
              >
                {isLoading ? 'Submitting...' : 'Submit Measurement Request'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
