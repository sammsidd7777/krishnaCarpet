import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  useAdminLoginMutation,
  useAgentLoginMutation,
  useForgotPasswordMutation,
  useGetRegistrationStatusQuery,
} from '../../../store/api/baseApi';
import { useAppDispatch } from '../../../store';
import { setCredentials } from '../../../store/slices/authSlice';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: regStatus } = useGetRegistrationStatusQuery();
  const [adminLogin, { isLoading: adminLoading }] = useAdminLoginMutation();
  const [agentLogin, { isLoading: agentLoading }] = useAgentLoginMutation();
  const [forgotPassword, { isLoading: forgotLoading }] = useForgotPasswordMutation();

  const [mode, setMode] = useState<'admin' | 'agent' | 'forgot'>('admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setMessage('');

    try {
      if (mode === 'forgot') {
        const res = await forgotPassword({ email }).unwrap();
        setMessage(res?.message || 'Password reset instructions sent if the account exists.');
        return;
      }

      const res =
        mode === 'admin'
          ? await adminLogin({ email, password }).unwrap()
          : await agentLogin({ email, password }).unwrap();

      dispatch(setCredentials({ token: res.data.token, user: res.data.user }));
      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/25 bg-[#151515] p-8 shadow-2xl">
        <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Krishna Carpet</p>
        <h1 className="mt-2 text-2xl font-semibold">
          {mode === 'forgot'
            ? 'Reset Admin Password'
            : mode === 'agent'
              ? 'Agent Portal Login'
              : 'Admin Panel Login'}
        </h1>

        <div className="mt-4 flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode('admin');
              setErrorMsg('');
              setMessage('');
            }}
            className={`rounded-lg px-3 py-1.5 font-medium ${
              mode === 'admin' ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-neutral-300'
            }`}
          >
            Admin
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('agent');
              setErrorMsg('');
              setMessage('');
            }}
            className={`rounded-lg px-3 py-1.5 font-medium ${
              mode === 'agent' ? 'bg-[#D4AF37] text-black' : 'bg-white/5 text-neutral-300'
            }`}
          >
            Agent
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {errorMsg && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              {errorMsg}
            </div>
          )}
          {message && (
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              {message}
            </div>
          )}

          <div>
            <label className="block text-xs text-neutral-400 mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={adminLoading || agentLoading || forgotLoading}
            className="w-full rounded-lg bg-[#D4AF37] py-2.5 text-sm font-semibold text-black hover:bg-[#E5C158] disabled:opacity-60"
          >
            {mode === 'forgot'
              ? 'Send Reset Link'
              : adminLoading || agentLoading
                ? 'Signing in...'
                : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-neutral-400">
          {mode !== 'forgot' ? (
            <button
              type="button"
              onClick={() => setMode('forgot')}
              className="hover:text-[#D4AF37]"
            >
              Forgot password?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMode('admin')}
              className="hover:text-[#D4AF37]"
            >
              Back to login
            </button>
          )}

          {regStatus?.data?.initialRegistrationOpen && (
            <Link to="/admin/register" className="text-[#D4AF37] hover:underline">
              Initial Admin Registration
            </Link>
          )}
        </div>

        <div className="mt-6 border-t border-white/10 pt-4 text-center">
          <Link to="/" className="text-xs text-neutral-400 hover:text-white">
            ← Back to Krishna Carpet Website
          </Link>
        </div>
      </div>
    </div>
  );
}
