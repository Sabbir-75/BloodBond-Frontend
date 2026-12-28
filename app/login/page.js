// BloodBond Frontend - Login page
// Email + password -> backend gives a JWT token. Then redirect by role:
// Admin -> /admin, Donor -> /profile, Acceptor -> /request.
// Design: form card on the left, Lottie lock animation on the right,
// brand red instead of the reference design's green.

'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { MdMailOutline, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/AuthContext';
import AuthShell, { authInputClass } from '@/components/AuthShell';
import loginLockData from '@/public/lottie/login-lock.json';

// Only a same-site path is a safe place to send the user after login.
function safeNext(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : null;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // ?next=/donor-form : after login, go back to the page the user wanted.
  const next = safeNext(searchParams.get('next'));
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      // keepSignedIn=false: login lasts only for this browser tab.
      login(data.token, data.user, keepSignedIn);
      // If the user came here to reach another page, send them back there.
      if (next) {
        router.push(next);
        return;
      }
      // Otherwise go to the right page for this role.
      if (data.user.role === 'Admin') router.push('/admin');
      else if (data.user.role === 'Donor') router.push('/profile');
      else router.push('/request');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      lottieData={loginLockData}
      lottieCaption="Every heartbeat matters."
      footer={
        <>
          <p className="mt-5 text-center text-sm text-gray-600">
            Don&apos;t have an account?{' '}
            <Link href={next ? '/register?next=' + encodeURIComponent(next) : '/register'} className="text-gray-900 font-bold hover:text-brand-600">
              Sign up for free
            </Link>
          </p>
          <p className="mt-3 text-center text-xs text-gray-500">
            New accounts stay Pending until the Admin approves them.{' '}
            <Link href="/donor-form" className="text-brand-600 font-medium">Become a donor</Link>
          </p>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">Email</label>
          <div className="relative">
            <MdMailOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" aria-hidden="true" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={authInputClass}
              placeholder="name@example.com"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-800 mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-3 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-600"
            >
              {showPassword ? <MdVisibilityOff className="text-lg" /> : <MdVisibility className="text-lg" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={keepSignedIn}
              onChange={(e) => setKeepSignedIn(e.target.checked)}
              className="w-4 h-4 accent-brand-500"
            />
            Keep me signed in
          </label>
          <button
            type="button"
            onClick={() => setNotice('Password reset is not available yet. Please contact the admin.')}
            className="text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Reset password
          </button>
        </div>

        {notice && (
          <p className="text-sm text-brand-700 bg-brand-50 border border-brand-100 rounded-lg px-3 py-2 text-center">
            {notice}
          </p>
        )}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-3 font-bold text-white bg-brand-500 rounded-lg hover:bg-brand-600 disabled:opacity-50"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
    </AuthShell>
  );
}

// useSearchParams needs a Suspense boundary, or the build fails on prerender.
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-10"><p className="text-gray-600">Loading...</p></div>}>
      <LoginForm />
    </Suspense>
  );
}
