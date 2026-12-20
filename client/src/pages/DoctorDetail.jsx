import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { initials } from '../components/DoctorCard.jsx';
import { nextDays, prettyDate, toISODate } from '../utils.js';

export default function DoctorDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const days = nextDays(14);

  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState(toISODate(days[0]));
  const [slots, setSlots] = useState([]);
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    api(`/doctors/${id}`).then(setDoctor).catch((e) => setError(e.message));
  }, [id]);

  useEffect(() => {
    setTime('');
    api(`/doctors/${id}/slots?date=${date}`).then(setSlots).catch((e) => setError(e.message));
  }, [id, date]);

  const book = async () => {
    setError('');
    setBooking(true);
    try {
      await api('/appointments', { method: 'POST', body: { doctorId: id, date, time, reason } });
      navigate('/appointments', { state: { justBooked: true } });
    } catch (e) {
      setError(e.message);
      api(`/doctors/${id}/slots?date=${date}`).then(setSlots);
    } finally {
      setBooking(false);
    }
  };

  if (!doctor) return <p className="text-slate-500">{error || 'Loading…'}</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <aside className="card h-fit space-y-4">
        <div className="grid h-20 w-20 place-items-center rounded-full bg-teal-100 text-2xl font-semibold text-teal-700">{initials(doctor.name)}</div>
        <div>
          <h1 className="text-2xl font-bold">{doctor.name}</h1>
          <p className="text-teal-700">{doctor.specialty}</p>
        </div>
        <p className="text-sm text-slate-600">{doctor.bio}</p>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-slate-500">Experience</dt><dd className="font-medium">{doctor.experienceYears} years</dd></div>
          <div><dt className="text-slate-500">Fee</dt><dd className="font-medium">₹{doctor.fee}</dd></div>
          <div><dt className="text-slate-500">City</dt><dd className="font-medium">{doctor.city || '—'}</dd></div>
          <div><dt className="text-slate-500">Hours</dt><dd className="font-medium">{doctor.startHour}:00 – {doctor.endHour}:00</dd></div>
        </dl>
      </aside>

      <section className="card space-y-5 lg:col-span-2">
        <h2 className="text-xl font-semibold">Choose a date</h2>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {days.map((d) => {
            const iso = toISODate(d);
            const works = doctor.workingDays.includes(d.getDay());
            return (
              <button
                key={iso}
                disabled={!works}
                onClick={() => setDate(iso)}
                className={`min-w-16 rounded-xl border px-3 py-2 text-center text-sm disabled:opacity-40 ${date === iso ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                <div className="text-xs">{d.toLocaleDateString(undefined, { weekday: 'short' })}</div>
                <div className="text-lg font-semibold">{d.getDate()}</div>
              </button>
            );
          })}
        </div>

        <h2 className="text-xl font-semibold">Available times · {prettyDate(date)}</h2>
        {slots.length === 0 ? (
          <p className="text-slate-500">The doctor doesn't work on this day.</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {slots.map((s) => (
              <button
                key={s.time}
                disabled={!s.available}
                onClick={() => setTime(s.time)}
                className={`rounded-lg border py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:line-through ${time === s.time ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-200 hover:bg-slate-50'}`}
              >
                {s.time}
              </button>
            ))}
          </div>
        )}

        <div>
          <label className="label" htmlFor="reason">Reason for visit (optional)</label>
          <textarea id="reason" className="input" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>

        {error && <p className="text-red-600">{error}</p>}

        {!user ? (
          <p className="text-slate-600"><Link to="/login" className="font-medium text-teal-700 underline">Log in</Link> as a patient to book.</p>
        ) : user.role !== 'patient' ? (
          <p className="text-slate-600">Only patient accounts can book appointments.</p>
        ) : (
          <button className="btn-primary w-full" disabled={!time || booking} onClick={book}>
            {booking ? 'Booking…' : time ? `Confirm ${time} on ${prettyDate(date)}` : 'Select a time slot'}
          </button>
        )}
      </section>
    </div>
  );
}
