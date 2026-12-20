import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('patient');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [doc, setDoc] = useState({ specialty: '', fee: 500, experienceYears: 1, city: '', bio: '' });
  const [specialties, setSpecialties] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/doctors/specialties').then((list) => {
      setSpecialties(list);
      setDoc((d) => ({ ...d, specialty: d.specialty || list[0] }));
    }).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const payload = { ...form, role, ...(role === 'doctor' && { doctor: { ...doc, fee: Number(doc.fee), experienceYears: Number(doc.experienceYears) } }) };
      const user = await register(payload);
      navigate(user.role === 'doctor' ? '/dashboard' : '/doctors');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (key, label, type = 'text') => (
    <div>
      <label className="label" htmlFor={key}>{label}</label>
      <input id={key} type={type} required className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
    </div>
  );

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-4">
      <h1 className="text-2xl font-bold">Create your account</h1>
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
        {['patient', 'doctor'].map((r) => (
          <button type="button" key={r} onClick={() => setRole(r)} className={`rounded-lg py-2 text-sm font-medium capitalize ${role === r ? 'bg-white shadow' : 'text-slate-500'}`}>
            I'm a {r}
          </button>
        ))}
      </div>
      {field('name', 'Full name')}
      {field('email', 'Email', 'email')}
      {field('password', 'Password (min 6 characters)', 'password')}

      {role === 'doctor' && (
        <div className="space-y-4 border-t border-slate-200 pt-4">
          <div>
            <label className="label" htmlFor="specialty">Specialty</label>
            <select id="specialty" className="input" value={doc.specialty} onChange={(e) => setDoc({ ...doc, specialty: e.target.value })}>
              {specialties.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label" htmlFor="fee">Fee (₹)</label>
              <input id="fee" type="number" min="0" className="input" value={doc.fee} onChange={(e) => setDoc({ ...doc, fee: e.target.value })} />
            </div>
            <div>
              <label className="label" htmlFor="exp">Experience (yrs)</label>
              <input id="exp" type="number" min="0" className="input" value={doc.experienceYears} onChange={(e) => setDoc({ ...doc, experienceYears: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="city">City</label>
            <input id="city" className="input" value={doc.city} onChange={(e) => setDoc({ ...doc, city: e.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="bio">Short bio</label>
            <textarea id="bio" rows={2} className="input" value={doc.bio} onChange={(e) => setDoc({ ...doc, bio: e.target.value })} />
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      <p className="text-center text-sm text-slate-600">
        Already have an account? <Link to="/login" className="font-medium text-teal-700">Log in</Link>
      </p>
    </form>
  );
}
