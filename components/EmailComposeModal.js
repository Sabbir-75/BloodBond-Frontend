// BloodBond Frontend - email compose popup.
// Clicking an Email button opens this beautiful ready-made message:
// To / Subject / Message are prefilled and fully editable. The website
// has no email service, so sending happens in the user's own mail app
// ("Open in Mail App") - or they can copy the message and paste it
// anywhere. Close with the X, the dark overlay, or Escape.
//
// IMPORTANT: rendered through a portal into <body>. The popup is opened
// from inside donor/bank cards, and those cards lift on hover
// (transform) - a transformed ancestor makes position:fixed jump and
// flicker. The portal escapes the card, so the popup stays rock steady.

'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { MdClose, MdMailOutline, MdContentCopy, MdCheck } from 'react-icons/md';

export default function EmailComposeModal({ open, onClose, to, toName, initialSubject, initialBody }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [copied, setCopied] = useState(false);

  // Fresh prefilled text every time the popup opens.
  useEffect(() => {
    if (open) {
      setSubject(initialSubject || '');
      setBody(initialBody || '');
      setCopied(false);
    }
  }, [open, initialSubject, initialBody]);

  // Escape closes; page behind does not scroll while open.
  useEffect(() => {
    if (!open) return;
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const mailtoLink =
    'mailto:' + to +
    '?subject=' + encodeURIComponent(subject) +
    '&body=' + encodeURIComponent(body);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText('Subject: ' + subject + '\n\n' + body);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const inputClass =
    'w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500';

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      {/* Dark overlay - click to close */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Send email"
        data-lenis-prevent
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 animate-fade-up max-h-[90vh] overflow-y-auto overscroll-contain"
      >
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <span className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center">
              <MdMailOutline className="text-brand-600 text-lg" aria-hidden="true" />
            </span>
            Send Email
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-md text-gray-500 hover:bg-brand-100 hover:text-brand-700"
          >
            <MdClose size={22} />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">To</label>
            <input
              value={toName ? toName + ' <' + to + '>' : to}
              readOnly
              className={inputClass + ' bg-gray-50 text-gray-700'}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className={inputClass}
              placeholder="Email subject"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">Message</label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={7}
              className={inputClass + ' resize-y'}
              placeholder="Write your message..."
            />
            <p className="mt-1 text-xs text-gray-500">
              Edit anything you like. Your mail app will open with this message ready - just press Send there.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col sm:flex-row gap-2">
          <a
            href={mailtoLink}
            className="keep-hover flex-1 text-center px-4 py-2.5 font-bold text-white bg-brand-500 rounded-lg hover:bg-brand-600"
          >
            Open in Mail App
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 font-medium text-brand-600 border border-brand-500 rounded-lg hover:bg-brand-500 hover:text-white"
          >
            {copied ? <MdCheck aria-hidden="true" /> : <MdContentCopy aria-hidden="true" />}
            {copied ? 'Copied!' : 'Copy Message'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
