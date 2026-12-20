import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import { prettyDate, toISODate } from '../utils.js';

export default function MyAppointments() {
  const { state } = useLocation();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  const load = () => api('/appointments/mine').then(setList).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await api(`/appointments/${id}/status`, { method: 'PATCH', body: { status: 'cancelled' } });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  if (!list) return <p className="text-slate-500">{error || 'Loading…'}</p>;

  const today = toISODate(new Date());
  const upcoming = list.filter((a) => a.status === 'booked' && a.date >= today);
  const past = list.filter((a) => !upcoming.includes(a)).reverse();

  const Row = ({ a }) => (
    <div className="card flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="font-semibold">{a.doctor?.name} <span className="font-normal text-teal-700">· {a.doctor?.specialty}</span></p>
        <p className="text-sm text-slate-600">{prettyDate(a.date)} at {a.time} · ₹{a.doctor?.fee}</p>
        {a.reason && <p className="mt-1 text-sm text-slate-500">“{a.reason}”</p>}
      </div>
      <StatusBadge status={a.status} />
      {a.status === 'booked' && a.date >= today && <button className="btn-danger text-sm" onClick={() => cancel(a.id)}>Cancel</button>}
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My appointments</h1>
      {state?.justBooked && <p className="rounded-lg bg-green-50 p-3 text-green-700">Appointment booked! 🎉</p>}
      {error && <p className="text-red-600">{error}</p>}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Upcoming</h2>
        {upcoming.length ? upcoming.map((a) => <Row key={a.id} a={a} />) : (
          <p className="text-slate-500">Nothing booked. <Link to="/doctors" className="text-teal-700 underline">Find a doctor</Link></p>
        )}
      </section>
      {past.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">History</h2>
          {past.map((a) => <Row key={a.id} a={a} />)}
        </section>
      )}
    </div>
  );
}
