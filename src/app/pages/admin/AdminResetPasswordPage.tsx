import { useState, type FormEvent } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router';
import { useResetPasswordMutation } from '../../../store/api/baseApi';

export function AdminResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await resetPassword({ token, password }).unwrap();
      setSuccessMsg(res?.message || 'Password updated.');
      setTimeout(() => navigate('/admin/login'), 1500);
    } catch (err: any) {
      setErrorMsg(err?.data?.message || 'Failed to reset password.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-2xl border border-[#D4AF37]/25 bg-[#151515] p-8 shadow-2xl">
        <h1 className="text-2xl font-semibold">Reset Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {errorMsg && <div className="rounded bg-red-500/10 p-3 text-xs text-red-300">{errorMsg}</div>}
          {successMsg && (
            <div className="rounded bg-emerald-500/10 p-3 text-xs text-emerald-300">{successMsg}</div>
          )}
          <input
            type="text"
            required
            placeholder="Reset Token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="New Password (min 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-[#D4AF37] py-2.5 text-sm font-semibold text-black"
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link to="/admin/login" className="text-xs text-neutral-400 hover:text-white">
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
