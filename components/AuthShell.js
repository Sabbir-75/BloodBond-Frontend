// BloodBond Frontend - shared shell for Login + Register pages.
// Left: white card (light red border) with avatar circle, title,
// Google/GitHub buttons and the form. Right: Lottie animation.
// Brand red everywhere the reference design used green/teal.
// Google/GitHub sign-in is not connected yet - clicking shows a notice
// instead of pretending to log in.

'use client';

import { useState } from 'react';
import { MdPerson } from 'react-icons/md';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import LottiePlayer from './LottiePlayer';

export default function AuthShell({ title, lottieData, lottieCaption, showSocial = true, children, footer }) {
  const [notice, setNotice] = useState('');

  function socialClick(provider) {
    setNotice(provider + ' sign-in is not available yet. Please continue with email and password.');
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid lg:grid-cols-2 gap-10 items-center">
        {/* Lottie above the card on small screens */}
        <div className="lg:hidden">
          <LottiePlayer animationData={lottieData} className="w-full max-w-[230px] mx-auto" />
        </div>

        {/* Form card */}
        <div className="bg-white border border-brand-200 rounded-2xl shadow-sm p-6 sm:p-8 animate-fade-up">
          <div className="w-16 h-16 mx-auto rounded-full bg-brand-100 flex items-center justify-center">
            <MdPerson className="text-4xl text-brand-600" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-3xl font-bold text-gray-900 text-center">{title}</h1>

          {showSocial && (
            <>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => socialClick('Google')}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg font-medium text-gray-800 hover:border-brand-300 hover:bg-brand-50"
                >
                  <FcGoogle className="text-xl" aria-hidden="true" />
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => socialClick('GitHub')}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg font-medium text-gray-800 hover:border-brand-300 hover:bg-brand-50"
                >
                  <FaGithub className="text-xl" aria-hidden="true" />
                  GitHub
                </button>
              </div>
              {notice && (
                <p className="mt-3 text-sm text-brand-700 bg-brand-50 border border-brand-100 rounded-lg px-3 py-2 text-center">
                  {notice}
                </p>
              )}
              <div className="mt-5 flex items-center gap-3" aria-hidden="true">
                <span className="flex-1 border-t border-gray-200" />
                <span className="text-xs tracking-wide text-gray-500">OR CONTINUE WITH</span>
                <span className="flex-1 border-t border-gray-200" />
              </div>
            </>
          )}

          {children}
          {footer}
        </div>

        {/* Lottie beside the card on large screens */}
        <div className="hidden lg:flex flex-col items-center">
          <LottiePlayer animationData={lottieData} className="w-full max-w-[460px]" />
          {lottieCaption && (
            <p className="mt-2 text-center text-brand-700 font-medium">{lottieCaption}</p>
          )}
        </div>
      </div>
    </div>
  );
}

// Shared input style for auth forms (icon sits inside on the left).
export const authInputClass =
  'w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500';
