import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import DoctorCard from '../components/DoctorCard.jsx';

export default function Doctors() {
  const [params, setParams] = useSearchParams();
  const specialty = params.get('specialty') || '';
  const [q, setQ] = useState(params.get('q') || '');
  const [specialties, setSpecialties] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/doctors/specialties').then(setSpecialties).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (specialty) qs.set('specialty', specialty);
    if (params.get('q')) qs.set('q', params.get('q'));
    api(`/doctors?${qs}`)
      .then(setDoctors)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [params, specialty]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Find a doctor</h1>
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); update('q', q.trim()); }}>
        <input className="input" placeholder="Search by name or city…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-primary">Search</button>
      </form>
      <div className="flex flex-wrap gap-2">
        {['', ...specialties].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => update('specialty', s)}
            className={`rounded-full border px-3 py-1 text-sm ${specialty === s ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 bg-white hover:bg-slate-100'}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {error && <p className="text-red-600">{error}</p>}
      {loading ? (
        <p className="text-slate-500">Loading doctors…</p>
      ) : doctors.length === 0 ? (
        <p className="text-slate-500">No doctors match your search.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((d) => <DoctorCard key={d.id} doctor={d} />)}
        </div>
      )}
    </div>
  );
}
