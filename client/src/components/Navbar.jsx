import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:text-slate-900'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3">
        <Link to="/" className="mr-auto flex items-center gap-2 text-xl font-bold text-teal-700">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-600 text-white">+</span>
          MediSlot
        </Link>
        <NavLink to="/doctors" className={linkClass}>Find doctors</NavLink>
        {user?.role === 'patient' && <NavLink to="/appointments" className={linkClass}>My appointments</NavLink>}
        {user?.role === 'doctor' && <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>}
        {user ? (
          <>
            <span className="hidden px-2 text-sm text-slate-500 sm:inline">Hi, {user.name.split(' ')[0]}</span>
            <button className="btn-outline text-sm" onClick={() => { logout(); navigate('/'); }}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={linkClass}>Log in</NavLink>
            <Link to="/register" className="btn-primary text-sm">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
