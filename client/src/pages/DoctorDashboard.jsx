import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { prettyDate, toISODate } from '../utils.js';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function DoctorDashboard() {
  const [list, setList] = useState([]);
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const load = () => api('/appointments/mine').then(setList).catch((e) => setError(e.message));
  useEffect(() => {
    load();
    api('/doctors/me/profile').then(setProfile).catch((e) => setError(e.message));
  }, []);

  const setStatus = async (id, status) => {
    try {
      await api(`/appointments/${id}/status`, { method: 'PATCH', body: { status } });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const updated = await api('/doctors/me/profile', {
        method: 'PATCH',
        body: { ...profile, fee: Number(profile.fee), startHour: Number(profile.startHour), endHour: Number(profile.endHour), slotMinutes: Number(profile.slotMinutes) },
      });
      setProfile(updated);
      setMsg('Profile saved');
    } catch (err) {
      setError(err.message);
    }
  };

  const today = toISODate(new Date());
  const upcoming = list.filter((a) => a.status === 'booked');
  const shown = tab === 'upcoming' ? upcoming : list.filter((a) => a.status !== 'booked').reverse();
  const stats = [
    { label: "Today's patients", value: upcoming.filter((a) => a.date === today).length },
    { label: 'Upcoming', value: upcoming.length },
    { label: 'Completed', value: list.filter((a) => a.status === 'completed').length },
    { label: 'Earnings (₹)', value: list.filter((a) => a.status === 'completed').reduce((s, a) => s + (a.doctor?.fee || 0), 0) },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Doctor dashboard</h1>
      {error && <p className="text-red-600">{error}</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <p className="text-sm text-slate-500">{s.label}</p>
            <p className="text-3xl font-bold text-teal-700">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-3 lg:col-span-2">
          <div className="flex gap-2">
            {['upcoming', 'history'].map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`rounded-full px-4 py-1 text-sm capitalize ${tab === t ? 'bg-teal-600 text-white' : 'bg-white border border-slate-300'}`}>{t}</button>
            ))}
          </div>
          {shown.length === 0 && <p className="text-slate-500">No appointments here yet.</p>}
          {shown.map((a) => (
            <div key={a.id} className="card flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex-1">
                <p className="font-semibold">{a.patient?.name}</p>
                <p className="text-sm text-slate-600">{prettyDate(a.date)} at {a.time}</p>
                {a.reason && <p className="mt-1 text-sm text-slate-500">“{a.reason}”</p>}
              </div>
              <StatusBadge status={a.status} />
              {a.status === 'booked' && (
                <div className="flex gap-2">
                  <button className="btn-primary text-sm" onClick={() => setStatus(a.id, 'completed')}>Complete</button>
                  <button className="btn-danger text-sm" onClick={() => setStatus(a.id, 'cancelled')}>Cancel</button>
                </div>
              )}
            </div>
          ))}
        </section>

        {profile && (
          <form onSubmit={saveProfile} className="card h-fit space-y-4">
            <h2 className="text-lg font-semibold">Availability</h2>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={profile.available} onChange={(e) => setProfile({ ...profile, available: e.target.checked })} />
              Accepting new bookings
            </label>
            <div>
              <p className="label">Working days</p>
              <div className="flex flex-wrap gap-1">
                {DAYS.map((d, i) => {
                  const on = profile.workingDays.includes(i);
                  return (
                    <button type="button" key={d}
                      onClick={() => setProfile({ ...profile, workingDays: on ? profile.workingDays.filter((x) => x !== i) : [...profile.workingDays, i].sort() })}
                      className={`rounded-md px-2 py-1 text-xs ${on ? 'bg-teal-600 text-white' : 'bg-slate-100'}`}>{d}</button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="start">Start hour</label>
                <input id="start" type="number" min="0" max="23" className="input" value={profile.startHour} onChange={(e) => setProfile({ ...profile, startHour: e.target.value })} />
              </div>
              <div>
                <label className="label" htmlFor="end">End hour</label>
                <input id="end" type="number" min="1" max="24" className="input" value={profile.endHour} onChange={(e) => setProfile({ ...profile, endHour: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="slot">Slot length</label>
                <select id="slot" className="input" value={profile.slotMinutes} onChange={(e) => setProfile({ ...profile, slotMinutes: e.target.value })}>
                  {[15, 20, 30, 60].map((m) => <option key={m} value={m}>{m} min</option>)}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="fee">Fee (₹)</label>
                <input id="fee" type="number" min="0" className="input" value={profile.fee} onChange={(e) => setProfile({ ...profile, fee: e.target.value })} />
              </div>
            </div>
            {msg && <p className="text-sm text-green-700">{msg}</p>}
            <button className="btn-primary w-full">Save</button>
          </form>
        )}
      </div>
    </div>
  );
}
