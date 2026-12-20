import { Router } from 'express';
import Doctor, { SPECIALTIES } from '../models/Doctor.js';
import Appointment from '../models/Appointment.js';
import { protect, requireRole } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';

const router = Router();

const publicDoctor = (d) => ({
  id: d._id,
  name: d.user?.name,
  specialty: d.specialty,
  experienceYears: d.experienceYears,
  fee: d.fee,
  bio: d.bio,
  city: d.city,
  available: d.available,
  workingDays: d.workingDays,
  startHour: d.startHour,
  endHour: d.endHour,
  slotMinutes: d.slotMinutes,
});

router.get('/specialties', (req, res) => res.json(SPECIALTIES));

// GET /api/doctors?specialty=Cardiologist&q=sharma
router.get('/', async (req, res, next) => {
  try {
    const filter = { available: true };
    if (req.query.specialty) filter.specialty = req.query.specialty;
    let doctors = await Doctor.find(filter).populate('user', 'name').sort({ experienceYears: -1 });
    if (req.query.q) {
      const q = String(req.query.q).toLowerCase();
      doctors = doctors.filter(
        (d) => d.user?.name.toLowerCase().includes(q) || d.city.toLowerCase().includes(q)
      );
    }
    res.json(doctors.map(publicDoctor));
  } catch (err) {
    next(err);
  }
});

// Logged-in doctor's own profile
router.get('/me/profile', protect, requireRole('doctor'), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id }).populate('user', 'name');
    if (!doctor) throw httpError(404, 'Doctor profile not found');
    res.json(publicDoctor(doctor));
  } catch (err) {
    next(err);
  }
});

router.patch('/me/profile', protect, requireRole('doctor'), async (req, res, next) => {
  try {
    const allowed = ['specialty', 'experienceYears', 'fee', 'bio', 'city', 'startHour', 'endHour', 'slotMinutes', 'workingDays', 'available'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
    const doctor = await Doctor.findOneAndUpdate({ user: req.user._id }, updates, { returnDocument: 'after', runValidators: true }).populate('user', 'name');
    if (!doctor) throw httpError(404, 'Doctor profile not found');
    res.json(publicDoctor(doctor));
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'name');
    if (!doctor) throw httpError(404, 'Doctor not found');
    res.json(publicDoctor(doctor));
  } catch (err) {
    next(err);
  }
});

// GET /api/doctors/:id/slots?date=2026-12-21 -> [{ time, available }]
router.get('/:id/slots', async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw httpError(400, 'date must be YYYY-MM-DD');
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) throw httpError(404, 'Doctor not found');

    const day = new Date(`${date}T00:00:00`).getDay();
    if (!doctor.workingDays.includes(day)) return res.json([]);

    const booked = await Appointment.find({ doctor: doctor._id, date, status: 'booked' }).select('time');
    const taken = new Set(booked.map((a) => a.time));
    const now = new Date();
    res.json(
      doctor.slotTimes().map((time) => ({
        time,
        available: !taken.has(time) && new Date(`${date}T${time}:00`) > now,
      }))
    );
  } catch (err) {
    next(err);
  }
});

export default router;
