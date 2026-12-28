// BloodBond Frontend - Manage Events (Admin only)
// Add / edit / delete the events shown in the home page's
// "Upcoming Events & Drives" section. Admin only.

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/AuthContext';
import { inputClass } from '@/components/LocationSelects';

const emptyForm = {
  title: '', eventDate: '', timeText: '', venue: '',
};

// Format an event date like '9 January 2027' (API sends 'YYYY-MM-DD').
function formatEventDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d)) return value;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

export default function AdminEventsPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Edit state: which event is being edited.
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(emptyForm);
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace('/login?next=/admin/events');
  }, [ready, user, router]);

  useEffect(() => {
    if (ready && user && user.role !== 'Admin') router.replace('/');
  }, [ready, user, router]);

  // Load all events (Admin only page; the list itself is public).
  async function loadEvents() {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/events');
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!user || user.role !== 'Admin') return;
    loadEvents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // While the login check runs, show nothing yet.
  // (All hooks above run first, so the hook order never changes.)
  if (!ready || !user) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <p className="text-gray-600">Loading...</p>
      </div>
    );
  }
  if (user.role !== 'Admin') return null;

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function setEdit(field, value) {
    setEditForm((f) => ({ ...f, [field]: value }));
  }

  async function handleAdd(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSaving(true);
    try {
      await apiFetch('/events', { method: 'POST', body: form });
      setMessage('Event added.');
      setForm(emptyForm);
      loadEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // Open the edit form: fill in the event's info.
  // The date input needs 'YYYY-MM-DD' - the API already sends it that way.
  function startEdit(ev) {
    setError('');
    setMessage('');
    setEditingId(ev.eventId);
    setEditForm({
      title: ev.title || '',
      eventDate: ev.eventDate ? String(ev.eventDate).slice(0, 10) : '',
      timeText: ev.timeText || '',
      venue: ev.venue || '',
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditForm(emptyForm);
  }

  async function saveEdit(eventId) {
    setError('');
    setMessage('');
    setEditSaving(true);
    try {
      await apiFetch('/events/' + eventId, { method: 'PUT', body: editForm });
      setMessage('Event updated.');
      setEditingId(null);
      loadEvents();
    } catch (err) {
      setError(err.message);
    } finally {
      setEditSaving(false);
    }
  }

  async function deleteEvent(eventId, title) {
    if (!window.confirm('Delete "' + title + '" from the events?')) return;
    setError('');
    setMessage('');
    try {
      await apiFetch('/events/' + eventId, { method: 'DELETE' });
      setMessage('Event deleted.');
      loadEvents();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900">Manage Events</h1>
      <p className="text-gray-600 mt-1">Add here the events shown in the home page&apos;s &quot;Upcoming Events &amp; Drives&quot; section. Admin only.</p>

      {message && <p className="mt-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-md p-3">{message}</p>}
      {error && <p className="mt-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>}

      {/* Add form */}
      <form onSubmit={handleAdd} className="mt-6 bg-white border border-gray-200 rounded-lg p-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Add Event</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input value={form.title} onChange={(e) => set('title', e.target.value)} required className={inputClass} placeholder="Event title" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={form.eventDate} onChange={(e) => set('eventDate', e.target.value)} required className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
            <input value={form.timeText} onChange={(e) => set('timeText', e.target.value)} className={inputClass} placeholder="10:00 AM - 2:00 PM" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
            <input value={form.venue} onChange={(e) => set('venue', e.target.value)} className={inputClass} placeholder="Venue / address" />
          </div>
        </div>
        <button type="submit" disabled={saving} className="px-6 py-2 text-sm font-medium text-white bg-brand-500 rounded-md hover:bg-brand-600 disabled:opacity-50">
          {saving ? 'Saving...' : 'Add Event'}
        </button>
      </form>

      {/* Event list */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-gray-900">All Events ({events.length})</h2>
        {loading && <p className="mt-4 text-gray-600">Loading events...</p>}
        {!loading && events.length === 0 && <p className="mt-4 text-gray-600">No event added yet.</p>}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {events.map((ev) => (
            <div key={ev.eventId} className="bg-white border border-gray-200 rounded-lg p-5">
              <div className="flex items-start gap-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-brand-600">{formatEventDate(ev.eventDate)}</p>
                  <h3 className="mt-1 text-lg font-bold text-gray-900 break-words">{ev.title}</h3>
                  {ev.timeText && <p className="text-sm text-gray-600 break-words">{ev.timeText}</p>}
                  {ev.venue && <p className="text-sm text-gray-600 break-words">{ev.venue}</p>}
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button
                    onClick={() => (editingId === ev.eventId ? cancelEdit() : startEdit(ev))}
                    className="px-3 py-1.5 text-sm font-medium text-brand-600 border border-brand-500 rounded-md hover:bg-brand-500 hover:text-white"
                  >
                    {editingId === ev.eventId ? 'Close' : 'Edit'}
                  </button>
                  <button
                    onClick={() => deleteEvent(ev.eventId, ev.title)}
                    className="px-3 py-1.5 text-sm font-medium text-red-600 border border-red-300 rounded-md hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {/* Edit panel - opens under this event's card */}
              {editingId === ev.eventId && (
                <div className="mt-5 border-t border-gray-200 pt-5 space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                      <input value={editForm.title} onChange={(e) => setEdit('title', e.target.value)} required className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input type="date" value={editForm.eventDate} onChange={(e) => setEdit('eventDate', e.target.value)} required className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                      <input value={editForm.timeText} onChange={(e) => setEdit('timeText', e.target.value)} className={inputClass} placeholder="10:00 AM - 2:00 PM" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                      <input value={editForm.venue} onChange={(e) => setEdit('venue', e.target.value)} className={inputClass} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => saveEdit(ev.eventId)} disabled={editSaving} className="px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-md hover:bg-brand-600 disabled:opacity-50">
                      {editSaving ? 'Saving...' : 'Save'}
                    </button>
                    <button onClick={cancelEdit} className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50">
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
