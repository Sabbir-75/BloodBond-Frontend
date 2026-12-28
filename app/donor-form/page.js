// BloodBond Frontend - Become a Donor page (professional donor form)
// Same register API, but role is fixed to Donor, with blood group,
// cascading Division > District > Upazila, occupation, and availability status.
// Donor verification: profile photo + NID number are REQUIRED here -
// the admin checks the NID and calls the phone number before approving.

'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiFetch, BLOOD_GROUPS, OCCUPATIONS } from '@/lib/api';
import { resizePhoto } from '@/lib/photo';
import { useAuth } from '@/components/AuthContext';
import Avatar from '@/components/Avatar';
import LocationSelects, { inputClass } from '@/components/LocationSelects';

export default function DonorFormPage() {
  const { user, ready } = useAuth();
  const router = useRouter();

  // Login first: a guest who opens this page goes to Login, and comes
  // back here after logging in (?next=/donor-form).
  useEffect(() => {
    if (ready && !user) {
      router.replace('/login?next=/donor-form');
    }
  }, [ready, user, router]);

  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phone: '',
    occupation: '', division: '', district: '', upazila: '', bloodGroup: '',
    availabilityStatus: 'Yes', nidNumber: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Profile photo (REQUIRED for donors) - click the round preview to pick
  // a file. The photo is resized before upload (lib/photo.js, max 512px JPEG).
  const [photo, setPhoto] = useState('');
  const [photoError, setPhotoError] = useState('');
  const photoInputRef = useRef(null);

  // While the login check runs (or while redirecting), show nothing yet.
  // (All hooks above run first, so the hook order never changes.)
  if (!ready || !user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <p className="text-gray-600">
          Taking you to the login page... <Link href="/login?next=/donor-form" className="text-brand-600 font-medium">Login</Link>
        </p>
      </div>
    );
  }

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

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

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    // Donor verification: photo + NID number are required.
    if (!photo) {
      setError('Please add a profile photo.');
      return;
    }
    const nid = form.nidNumber.trim();
    if (!nid) {
      setError('NID number is required for donors.');
      return;
    }
    if (!(/^\d+$/.test(nid) && [10, 13, 17].includes(nid.length))) {
      setError('NID number must be 10, 13 or 17 digits.');
      return;
    }
    setLoading(true);
    try {
      // Role is always Donor here. Availability status is saved on the donor
      // profile right after register (donor can change it later from My Profile).
      await apiFetch('/auth/register', {
        method: 'POST',
        body: { ...form, role: 'Donor', photo, nidNumber: nid },
      });
      setSuccess('Thank you! Your donor application is sent. Once the admin approves it, you will appear in the donor list and can log in.');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900">Become a Donor</h1>
      <p className="text-gray-600 mt-1">
        Fill in your details. Your blood group will be shown big on your donor card.
      </p>

      {success ? (
        <div className="mt-6 bg-green-50 border border-green-200 text-green-800 rounded-md p-5">
          <p className="font-bold">Application sent!</p>
          <p className="mt-1 text-sm">{success}</p>
          <Link href="/login" className="keep-hover inline-block mt-4 px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-md hover:bg-brand-600">
            Go to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 bg-white border border-gray-200 rounded-lg p-5 sm:p-6 space-y-4">
          {/* Profile photo - round preview, clicking it opens the file picker */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => photoInputRef.current && photoInputRef.current.click()}
              aria-label="Choose a profile photo"
              className="shrink-0 rounded-full ring-2 ring-brand-500 ring-offset-2 ring-offset-white hover:ring-brand-600"
            >
              <Avatar photo={photo || null} name={form.fullName || '?'} className="w-20 h-20 text-2xl" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-medium text-gray-700">Profile Photo (required)</p>
              <p className="text-xs text-gray-500 mt-1">
                Click the round photo to choose a picture from your phone or computer.
                The admin checks your photo and NID before approving.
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

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input value={form.fullName} onChange={(e) => set('fullName', e.target.value)} required className={inputClass} placeholder="Full name" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input value={form.phone} onChange={(e) => set('phone', e.target.value)} required className={inputClass} placeholder="01XXXXXXXXX" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">NID Number (required)</label>
              <input
                value={form.nidNumber}
                onChange={(e) => set('nidNumber', e.target.value)}
                required
                inputMode="numeric"
                className={inputClass}
                placeholder="10, 13 or 17 digit NID number"
              />
              <p className="text-xs text-gray-500 mt-1">
                The admin checks the NID and calls your phone number before approving.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} required className={inputClass} placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password (min 6 characters)</label>
              <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} required minLength={6} className={inputClass} placeholder="Password" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
              <select value={form.bloodGroup} onChange={(e) => set('bloodGroup', e.target.value)} required className={inputClass}>
                <option value="">Select Blood Group</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Occupation</label>
              <select value={form.occupation} onChange={(e) => set('occupation', e.target.value)} required className={inputClass}>
                <option value="">Select Occupation</option>
                {OCCUPATIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <LocationSelects
              division={form.division}
              district={form.district}
              upazila={form.upazila}
              onChange={(loc) => setForm((f) => ({ ...f, ...loc }))}
              required
            />
          </div>

          {/* Availability status: Yes / No / Not Sure */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Can you donate blood now?</label>
            <div className="flex flex-wrap gap-4">
              {[
                ['Yes', 'Yes — I can donate'],
                ['No', 'No — I cannot donate now'],
                ['NotSure', 'Not Sure — call/email me to confirm'],
              ].map(([value, label]) => (
                <label key={value} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="radio"
                    name="availabilityStatus"
                    value={value}
                    checked={form.availabilityStatus === value}
                    onChange={(e) => set('availabilityStatus', e.target.value)}
                    className="accent-red-600"
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="w-full px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-md hover:bg-brand-600 disabled:opacity-50">
            {loading ? 'Sending...' : 'Submit Donor Application'}
          </button>
        </form>
      )}
    </div>
  );
}
