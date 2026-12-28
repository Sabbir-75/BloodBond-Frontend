// BloodBond Frontend - Register page (Acceptor or Donor, general form)
// After register the account is Pending - Admin approves, then login works.
// Design: form card on the left, Lottie signup animation on the right,
// brand red instead of the reference design's green. All BloodBond
// fields stay (role, phone, occupation, blood group, NID, location).

'use client';

import { Suspense, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MdPersonOutline, MdMailOutline, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { apiFetch, BLOOD_GROUPS, OCCUPATIONS } from '@/lib/api';
import { resizePhoto } from '@/lib/photo';
import Avatar from '@/components/Avatar';
import LocationSelects, { inputClass } from '@/components/LocationSelects';
import AuthShell, { authInputClass } from '@/components/AuthShell';
import signupUserData from '@/public/lottie/signup-user.json';

// Only a same-site path is a safe place to send the user after login.
function safeNext(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : null;
}

function RegisterForm() {
  const searchParams = useSearchParams();
  // ?next=/donor-form : carried to the login page after registering,
  // so the user lands on the page they wanted once the admin approves them.
  const next = safeNext(searchParams.get('next'));
  const loginHref = next ? '/login?next=' + encodeURIComponent(next) : '/login';
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '', role: 'Acceptor',
    occupation: '', division: '', district: '', upazila: '', bloodGroup: '', nidNumber: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Profile photo - click the round preview to pick a file.
  // REQUIRED for donors (the admin verifies the applicant before approving);
  // optional for acceptors. The photo is resized before upload
  // (lib/photo.js, max 512px JPEG).
  const [photo, setPhoto] = useState('');
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);

  async function handlePhotoPick(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setPhotoError('');
    try {
      const dataUri = await resizePhoto(file);
      setPhoto(dataUri);
    } catch (err) {
      setPhotoError(err.message);
    }
    // The same file can be chosen again.
    e.target.value = '';
  }

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!agreeTerms) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
    if (form.role === 'Donor' && !form.bloodGroup) {
      setError('Blood group is required for donors.');
      return;
    }
    // Donor verification: photo + NID number are required for donors.
    // The admin checks the NID and calls the phone number before approving.
    if (form.role === 'Donor' && !photo) {
      setError('Please add a profile photo.');
      return;
    }
    const nid = form.nidNumber.trim();
    if (form.role === 'Donor' && !nid) {
      setError('NID number is required for donors.');
      return;
    }
    if (nid && !(/^\d+$/.test(nid) && [10, 13, 17].includes(nid.length))) {
      setError('NID number must be 10, 13 or 17 digits.');
      return;
    }
    setLoading(true);
    try {
      // Without a photo, undefined is sent - the backend then saves no photo.
      await apiFetch('/auth/register', {
        method: 'POST',
        body: { ...form, nidNumber: nid || undefined, photo: photo || undefined },
      });
      setSuccess('Registered! You can log in once the admin approves your account.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title={success ? 'Account created' : 'Create account'}
      lottieData={signupUserData}
      lottieCaption="Join BloodBond and save lives."
      showSocial={!success}
      footer={
        !success && (
          <p className="mt-5 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link href={loginHref} className="text-gray-900 font-bold hover:text-brand-600">Sign in</Link>
          </p>
        )
      }
    >
      {success ? (
        <div className="mt-6 bg-green-50 border border-green-200 text-green-800 rounded-lg p-5 text-center">
          <p className="font-bold">Success!</p>
          <p className="mt-1 text-sm">{success}</p>
          <Link href={loginHref} className="keep-hover inline-block mt-4 px-5 py-2.5 font-bold text-white bg-brand-500 rounded-lg hover:bg-brand-600">
            Go to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Full Name</label>
            <div className="relative">
              <MdPersonOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" aria-hidden="true" />
              <input
                value={form.fullName}
                onChange={(e) => set('fullName', e.target.value)}
                required
                className={authInputClass}
                placeholder="Enter your full name"
              />
            </div>
          </div>

          {/* Profile photo - round preview, clicking it opens the file picker */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              {form.role === 'Donor' ? 'Photo (required for donors)' : 'Photo (optional)'}
            </label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => photoInputRef.current && photoInputRef.current.click()}
                aria-label="Choose a profile photo"
                className="shrink-0 rounded-full ring-2 ring-brand-500 ring-offset-2 ring-offset-white hover:ring-brand-600"
              >
                <Avatar photo={photo || null} name={form.fullName || '?'} className="w-16 h-16 text-xl" />
              </button>
              <div className="min-w-0">
                <p className="text-xs text-gray-500">
                  Click the round photo to choose a picture from your phone or computer.
                  {form.role === 'Donor'
                    ? ' The admin checks your photo and NID before approving.'
                    : ' You can skip the photo if you want.'}
                </p>
                {photo && (
                  <button type="button" onClick={() => setPhoto('')} className="mt-1 text-xs text-brand-600 font-medium">
                    Remove photo
                  </button>
                )}
                {photoError && <p className="mt-1 text-xs text-red-600">{photoError}</p>}
              </div>
              <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhotoPick} className="hidden" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Email</label>
            <div className="relative">
              <MdMailOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg" aria-hidden="true" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => set('email', e.target.value)}
                required
                className={authInputClass}
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Password (min 6 characters)</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => set('password', e.target.value)}
                required
                minLength={6}
                className="w-full pl-3 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                placeholder="Create a password"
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Phone</label>
              <input value={form.phone} onChange={(e) => set('phone', e.target.value)} className={inputClass} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">I am a</label>
              <select value={form.role} onChange={(e) => set('role', e.target.value)} className={inputClass}>
                <option value="Acceptor">Acceptor (I need blood)</option>
                <option value="Donor">Donor (I want to give blood)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">Occupation</label>
              <select value={form.occupation} onChange={(e) => set('occupation', e.target.value)} className={inputClass}>
                <option value="">Select Occupation</option>
                {OCCUPATIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
            {form.role === 'Donor' && (
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">Blood Group</label>
                <select value={form.bloodGroup} onChange={(e) => set('bloodGroup', e.target.value)} required className={inputClass}>
                  <option value="">Select Blood Group</option>
                  {BLOOD_GROUPS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            )}
            <div className={form.role === 'Donor' ? '' : 'sm:col-span-1'}>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                {form.role === 'Donor' ? 'NID Number (required)' : 'NID Number (optional)'}
              </label>
              <input
                value={form.nidNumber}
                onChange={(e) => set('nidNumber', e.target.value)}
                required={form.role === 'Donor'}
                inputMode="numeric"
                className={inputClass}
                placeholder="10, 13 or 17 digit NID number"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500">
            The admin checks the NID and calls your phone number before approving.
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <LocationSelects
              division={form.division}
              district={form.district}
              upazila={form.upazila}
              onChange={(loc) => setForm((f) => ({ ...f, ...loc }))}
            />
          </div>

          <label className="flex items-start gap-2 text-sm text-gray-700 cursor-pointer">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-brand-500"
            />
            I agree to the Terms of Service and Privacy Policy
          </label>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-3 font-bold text-white bg-brand-500 rounded-lg hover:bg-brand-600 disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

// useSearchParams needs a Suspense boundary, or the build fails on prerender.
export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-4 py-10"><p className="text-gray-600">Loading...</p></div>}>
      <RegisterForm />
    </Suspense>
  );
}
