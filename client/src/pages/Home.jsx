import { Link } from 'react-router-dom';

const steps = [
  { title: 'Find your doctor', text: 'Browse specialists by specialty, name or city.' },
  { title: 'Pick a free slot', text: 'See real-time availability for any day.' },
  { title: 'Get treated', text: 'Show up on time – manage or cancel anytime.' },
];

export default function Home() {
  return (
    <div className="space-y-16">
      <section className="grid items-center gap-10 rounded-3xl bg-gradient-to-br from-teal-600 to-cyan-700 px-8 py-16 text-white md:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-4xl font-bold leading-tight md:text-5xl">Book a doctor in under a minute.</h1>
          <p className="text-lg text-teal-50">No phone calls, no waiting rooms full of uncertainty. Pick a verified doctor, choose a time, done.</p>
          <div className="flex gap-3">
            <Link to="/doctors" className="btn bg-white text-teal-700 hover:bg-teal-50">Find a doctor</Link>
            <Link to="/register" className="btn border border-white/50 hover:bg-white/10">Create account</Link>
          </div>
        </div>
        <div className="hidden justify-center md:flex">
          <div className="w-72 space-y-3 rounded-2xl bg-white p-5 text-slate-800 shadow-2xl">
            <p className="text-sm font-semibold text-slate-500">Today's slots</p>
            {['09:00', '09:30', '10:00', '10:30'].map((t, i) => (
              <div key={t} className={`rounded-lg px-3 py-2 text-sm ${i === 1 ? 'bg-teal-600 text-white' : 'bg-slate-100'}`}>
                {t} {i === 1 && '· Booked for you ✓'}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-6 text-center text-2xl font-bold">How it works</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="card">
              <div className="mb-3 grid h-10 w-10 place-items-center rounded-full bg-teal-100 font-bold text-teal-700">{i + 1}</div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
