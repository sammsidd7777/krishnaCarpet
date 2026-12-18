import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  useCompleteRegistrationMutation,
  useGetRegistrationStatusQuery,
  useInitiateRegistrationMutation,
} from '../../../store/api/baseApi';
import { useAppDispatch } from '../../../store';
import { setCredentials } from '../../../store/slices/authSlice';

export function AdminRegisterPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: statusRes, isLoading: checkingStatus } = useGetRegistrationStatusQuery();
  const [initiateRegistration, { isLoading: initiating }] = useInitiateRegistrationMutation();
  const [completeRegistration, { isLoading: completing }] = useCompleteRegistrationMutation();

  const [step, setStep] = useState<'details' | 'otp'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [mobileOtp, setMobileOtp] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isOpen = statusRes?.data?.initialRegistrationOpen;

  const handleInitiate = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    try {
      const res = await initiateRegistration({ name, email, mobile }).unwrap();
      let msg = res?.message || 'OTPs sent to authorized email and mobile.';
      if (res?.data?.devOtpPreview) {
        msg += ` (Dev OTP Preview — Email: ${res.data.devOtpPreview.emailOtp}, Mobile: ${res.data.devOtpPreview.mobileOtp})`;
      }
      setInfoMsg(msg);
      setStep('otp');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Registration denied or failed.');
    }
  };

  const handleComplete = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await completeRegistration({
        name,
        email,
        mobile,
        password,
        emailOtp,
        mobileOtp,
      }).unwrap();
      dispatch(setCredentials({ token: res.data.token, user: res.data.user }));
      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'OTP verification failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/25 bg-[#151515] p-8 shadow-2xl">
        <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Krishna Carpet</p>
        <h1 className="mt-2 text-2xl font-semibold">Initial Admin Registration</h1>

        {checkingStatus ? (
          <p className="mt-6 text-sm text-neutral-400">Checking registration status...</p>
        ) : !isOpen ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
              Initial administrator registration is closed. Please sign in or request an admin invitation.
            </div>
            <Link
              to="/admin/login"
              className="block w-full rounded-lg bg-[#D4AF37] py-2.5 text-center text-sm font-semibold text-black"
            >
              Go to Admin Login
            </Link>
          </div>
        ) : step === 'details' ? (
          <form onSubmit={handleInitiate} className="mt-6 space-y-4">
            <p className="text-xs text-neutral-400">
              Only the authorized administrator identity can complete initial registration. Email and mobile OTP verification are required.
            </p>
            {errorMsg && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {errorMsg}
              </div>
            )}
            <input
              type="text"
              required
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
            />
            <input
              type="email"
              required
              placeholder="Authorized Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
            />
            <input
              type="tel"
              required
              placeholder="Authorized Mobile Number"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              disabled={initiating}
              className="w-full rounded-lg bg-[#D4AF37] py-2.5 text-sm font-semibold text-black hover:bg-[#E5C158] disabled:opacity-60"
            >
              {initiating ? 'Sending OTPs...' : 'Verify Identity & Send OTPs'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleComplete} className="mt-6 space-y-4">
            {infoMsg && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                {infoMsg}
              </div>
            )}
            {errorMsg && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
                {errorMsg}
              </div>
            )}
            <input
              type="text"
              required
              placeholder="Email OTP"
              value={emailOtp}
              onChange={(e) => setEmailOtp(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              required
              placeholder="Mobile OTP"
              value={mobileOtp}
              onChange={(e) => setMobileOtp(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
            />
            <input
              type="password"
              required
              minLength={8}
              placeholder="Set Password (min 8 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              disabled={completing}
              className="w-full rounded-lg bg-[#D4AF37] py-2.5 text-sm font-semibold text-black hover:bg-[#E5C158] disabled:opacity-60"
            >
              {completing ? 'Creating Admin...' : 'Complete Registration'}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link to="/admin/login" className="text-xs text-neutral-400 hover:text-white">
            Already registered? Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
