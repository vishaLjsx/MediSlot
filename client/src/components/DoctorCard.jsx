import { Link } from 'react-router-dom';

export const initials = (name = '') =>
  name.replace(/^Dr\.?\s*/i, '').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

export default function DoctorCard({ doctor }) {
  return (
    <div className="card flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-full bg-teal-100 text-lg font-semibold text-teal-700">
          {initials(doctor.name)}
        </div>
        <div>
          <h3 className="font-semibold">{doctor.name}</h3>
          <p className="text-sm text-teal-700">{doctor.specialty}</p>
        </div>
      </div>
      <p className="line-clamp-2 text-sm text-slate-600">{doctor.bio}</p>
      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
        <span className="rounded-full bg-slate-100 px-2 py-1">{doctor.experienceYears} yrs exp</span>
        {doctor.city && <span className="rounded-full bg-slate-100 px-2 py-1">{doctor.city}</span>}
        <span className="rounded-full bg-slate-100 px-2 py-1">₹{doctor.fee} fee</span>
      </div>
      <Link to={`/doctors/${doctor.id}`} className="btn-primary mt-auto">Book appointment</Link>
    </div>
  );
}
