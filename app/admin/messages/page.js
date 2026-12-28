// BloodBond Frontend - Messages (Admin only)
// Messages people sent from the Contact Us page, newest first.
// Unread messages have a red "New" badge. Reply opens the email
// compose popup addressed to the sender.

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/AuthContext';
import EmailComposeModal from '@/components/EmailComposeModal';

// Format like '28 Dec 2026, 5:45 PM'.
function formatDateTime(value) {
  const d = new Date(value);
  if (isNaN(d)) return '';
  return d.toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  });
}

export default function AdminMessagesPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Reply popup target: { to, toName, subject, body } or null.
  const [replyTarget, setReplyTarget] = useState(null);

  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/admin/messages');
    if (ready && user && user.role !== 'Admin') router.replace('/');
  }, [ready, user, router]);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/contact');
      setMessages(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user && user.role === 'Admin') load();
  }, [user]);

  async function markRead(id) {
    try {
      await apiFetch('/contact/' + id + '/read', { method: 'PUT' });
      setMessages((list) => list.map((m) => (m.messageId === id ? { ...m, isRead: true } : m)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteMessage(id) {
    if (!window.confirm('Delete this message?')) return;
    try {
      await apiFetch('/contact/' + id, { method: 'DELETE' });
      setMessages((list) => list.filter((m) => m.messageId !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
      <p className="text-gray-600 mt-1">
        Messages from the Contact Us page.
        {unreadCount > 0 && (
          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-500 text-white">
            {unreadCount} new
          </span>
        )}
      </p>

      {loading && <p className="mt-8 text-gray-600">Loading messages...</p>}
      {error && <p className="mt-8 text-red-600">{error}</p>}
      {!loading && !error && messages.length === 0 && (
        <p className="mt-8 text-gray-600">No messages yet. When someone writes from the Contact Us page, it will appear here.</p>
      )}

      <div className="mt-6 space-y-4">
        {messages.map((m) => (
          <div
            key={m.messageId}
            className={
              'bg-white border rounded-2xl shadow-sm p-5 ' +
              (m.isRead ? 'border-gray-200' : 'border-brand-300 ring-1 ring-brand-100')
            }
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-gray-900 break-words">
                  {m.fullName}
                  {!m.isRead && (
                    <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-brand-500 text-white align-middle">
                      New
                    </span>
                  )}
                </p>
                <p className="text-sm text-gray-600 break-words">{m.email}</p>
              </div>
              <p className="text-xs text-gray-500">{formatDateTime(m.createdAt)}</p>
            </div>
            <p className="mt-3 text-gray-800 whitespace-pre-wrap break-words">{m.message}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setReplyTarget({
                  to: m.email,
                  toName: m.fullName,
                  subject: 'Re: Your message to BloodBond',
                  body: 'Hello ' + m.fullName + ',\n\nThank you for writing to BloodBond.\n\n',
                })}
                className="px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-md hover:bg-brand-600"
              >
                Reply by Email
              </button>
              {!m.isRead && (
                <button
                  type="button"
                  onClick={() => markRead(m.messageId)}
                  className="px-4 py-2 text-sm font-medium text-brand-600 border border-brand-500 rounded-md hover:bg-brand-500 hover:text-white"
                >
                  Mark as Read
                </button>
              )}
              <button
                type="button"
                onClick={() => deleteMessage(m.messageId)}
                className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-100"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Reply compose popup (prefilled, editable) */}
      {replyTarget && (
        <EmailComposeModal
          open={true}
          onClose={() => setReplyTarget(null)}
          to={replyTarget.to}
          toName={replyTarget.toName}
          initialSubject={replyTarget.subject}
          initialBody={replyTarget.body}
        />
      )}
    </div>
  );
}
