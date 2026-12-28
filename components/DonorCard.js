// BloodBond Frontend - one donor card (used on Home + Available Donors page)
// Layout: photo circle + name/occupation/status on the left, blood group
// pill (droplet icon + group) at the top right. Contact is hidden until
// login (project rule): View Contact goes to the Login page for guests.

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MdBloodtype, MdLocationOn, MdEvent, MdPhone } from 'react-icons/md';
import { apiFetch } from '@/lib/api';
import { useAuth } from './AuthContext';
import { getInitials } from './Avatar';
import EmailComposeModal from './EmailComposeModal';

// Status badge colors: Yes = green, No = red, NotSure = amber.
function statusBadge(status) {
  if (status === 'Yes') return 'bg-green-100 text-green-800';
  if (status === 'No') return 'bg-red-100 text-red-800';
  return 'bg-amber-100 text-amber-800';
}

function statusDot(status) {
  if (status === 'Yes') return 'bg-green-600';
  if (status === 'No') return 'bg-red-600';
  return 'bg-amber-600';
}

function statusText(status) {
  if (status === 'Yes') return 'Available';
  if (status === 'No') return 'Not Available';
  return 'Call to Confirm';
}

// Format a date as 12 Aug 2026. Empty date = '-'.
function formatDate(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (isNaN(d)) return '-';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function DonorCard({ donor }) {
  const { user } = useAuth();
  const router = useRouter();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailOpen, setEmailOpen] = useState(false);

  // View Contact button: guest -> Login page. Logged in -> load phone/email from API.
  async function handleContact() {
    if (!user) {
      router.push('/login');
      return;
    }
    if (contact) {
      setContact(null);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/donors/' + donor.donorId + '/contact');
      setContact(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Prefilled email request: blood group, bags, address - ready to edit
  // and send from the compose popup (EmailComposeModal).
  const mailSubject = 'Blood Needed: ' + donor.bloodGroup;
  const mailBody =
    'Hello ' + donor.fullName + ',\n\n' +
    'I need ' + donor.bloodGroup + ' blood (1-2 bags).\n' +
    'My address: \n\nThank you.';

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5 flex flex-col card-lift">
      {/* Top row: photo + name/occupation/status, blood pill top right */}
      <div className="flex items-start gap-3">
        {donor.profilePhoto ? (
          <img
            src={donor.profilePhoto}
            alt={donor.fullName}
            className="w-14 h-14 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span className="w-14 h-14 shrink-0 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-lg font-bold select-none">
            {getInitials(donor.fullName)}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-bold text-gray-900 break-words leading-tight">{donor.fullName}</h3>
          <p className="text-sm text-gray-600">{donor.occupation || '-'}</p>
          <span className={'inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full mt-1.5 ' + statusBadge(donor.availabilityStatus)}>
            <span className={'w-1.5 h-1.5 rounded-full ' + statusDot(donor.availabilityStatus)} />
            {statusText(donor.availabilityStatus)}
          </span>
        </div>
        {/* Blood group pill: droplet icon + group */}
        <span className="shrink-0 inline-flex items-center gap-1 bg-brand-500 text-white font-bold rounded-full px-3 py-1.5">
          <MdBloodtype className="text-lg" aria-hidden="true" />
          {donor.bloodGroup}
        </span>
      </div>

      {/* Location */}
      <div className="mt-4 flex gap-2">
        <MdLocationOn className="text-gray-500 text-lg mt-0.5 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-xs text-gray-500">Location</p>
          <p className="text-sm font-medium text-gray-900 break-words">
            {donor.upazila ? donor.upazila + ', ' : ''}{donor.district}, {donor.division}
          </p>
        </div>
      </div>

      {/* Next eligible */}
      <div className="mt-3 flex gap-2">
        <MdEvent className="text-gray-500 text-lg mt-0.5 shrink-0" aria-hidden="true" />
        <div>
          <p className="text-xs text-gray-500">Next eligible</p>
          <p className="text-sm font-medium text-gray-900">
            {donor.isEligible ? 'Now' : formatDate(donor.nextEligibleDate)}
          </p>
        </div>
      </div>

      {/* Contact area (only after View Contact) */}
      {contact && (
        <div className="mt-4 border-t border-gray-200 pt-4 space-y-2">
          <a
            href={'tel:' + contact.Phone}
            className="keep-hover flex w-full items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-md hover:bg-brand-600"
          >
            <MdPhone aria-hidden="true" />
            Call {contact.Phone || 'Donor'}
          </a>
          {contact.Email && (
            <button
              type="button"
              onClick={() => setEmailOpen(true)}
              className="w-full text-center px-4 py-2 text-sm font-medium text-brand-600 border border-brand-500 rounded-md hover:bg-brand-500 hover:text-white"
            >
              Email Donor
            </button>
          )}
          <p className="text-xs text-gray-500">
            Email opens a ready-made message you can edit before sending.
          </p>
        </div>
      )}

      {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

      <div className="mt-auto pt-5">
        <button
          onClick={handleContact}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-brand-500 rounded-lg hover:bg-brand-600 disabled:opacity-50"
        >
          <MdPhone aria-hidden="true" />
          {loading ? 'Loading...' : contact ? 'Hide Contact' : 'View Contact'}
        </button>
        {!user && (
          <p className="mt-2 text-xs text-gray-500 text-center">Login to see phone &amp; email.</p>
        )}
      </div>

      {/* Email compose popup (prefilled, editable) */}
      {contact && contact.Email && (
        <EmailComposeModal
          open={emailOpen}
          onClose={() => setEmailOpen(false)}
          to={contact.Email}
          toName={donor.fullName}
          initialSubject={mailSubject}
          initialBody={mailBody}
        />
      )}
    </div>
  );
}
