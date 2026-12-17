import { Info } from 'lucide-react';
import { type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Avatar } from '../components/ui';
import { LogoMark } from '../components/Logo';
import { BRAND } from '../config/brand';
import { useAuth } from '../lib/auth';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (user) return <Navigate to={from} replace />;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    login();
    navigate(from, { replace: true });
  };

  return (
    <div className="login-bg relative flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/70 bg-white/[0.88] p-8 shadow-xl shadow-indigo-950/10 backdrop-blur-3xl sm:p-10">
        <div className="flex items-center justify-center gap-2.5">
          <LogoMark className="h-10 w-10 sm:h-11 sm:w-11" />
          <span className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">{BRAND.name}</span>
        </div>

        <div className="mt-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Explore the demo</h1>
          <p className="mt-1 text-sm text-slate-600">Sign in to a sample clinic. No account needed.</p>
        </div>

        <form onSubmit={submit} className="mt-6">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
            <Avatar name={BRAND.demoUser.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{BRAND.demoUser.name}</p>
              <p className="truncate text-xs text-slate-500">
                {BRAND.demoUser.role} · {BRAND.demoUser.email}
              </p>
            </div>
          </div>

          <button
            type="submit"
            autoFocus
            className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
          >
            Continue as demo user
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <Info size={14} className="shrink-0 text-brand-500" />
            Portfolio project. All patient data is synthetic.
          </p>
        </form>

        <p className="mt-8 border-t border-slate-200/80 pt-5 text-center text-xs text-slate-500">
          {BRAND.name} is a fictional company · Portfolio demo by {BRAND.author}
        </p>
      </div>

      <a
        href="https://unsplash.com/photos/9ZC6hkI4mY0"
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-3 right-4 text-[11px] text-white/80 hover:text-white"
      >
        Photo by BoliviaInteligente on Unsplash
      </a>
    </div>
  );
}
