import { Router } from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import { protect, requireRole } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';

const router = Router();
router.use(protect);

const populate = (query) =>
  query
    .populate('patient', 'name email')
    .populate({ path: 'doctor', select: 'specialty fee city', populate: { path: 'user', select: 'name' } })
    .sort({ date: 1, time: 1 });

const format = (a) => ({
  id: a._id,
  date: a.date,
  time: a.time,
  reason: a.reason,
  status: a.status,
  patient: a.patient && { name: a.patient.name, email: a.patient.email },
  doctor: a.doctor && {
    id: a.doctor._id,
    name: a.doctor.user?.name,
    specialty: a.doctor.specialty,
    fee: a.doctor.fee,
    city: a.doctor.city,
  },
});

// Patient books a slot
router.post('/', requireRole('patient'), async (req, res, next) => {
  try {
    const { doctorId, date, time, reason } = req.body;
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.available) throw httpError(404, 'Doctor not available');

    const day = new Date(`${date}T00:00:00`).getDay();
    if (Number.isNaN(day) || !doctor.workingDays.includes(day)) throw httpError(400, 'Doctor does not work on this day');
    if (!doctor.slotTimes().includes(time)) throw httpError(400, 'Invalid time slot');
    if (new Date(`${date}T${time}:00`) <= new Date()) throw httpError(400, 'This slot is in the past');

    const appt = await Appointment.create({ patient: req.user._id, doctor: doctor._id, date, time, reason });
    const [full] = await populate(Appointment.find({ _id: appt._id }));
    res.status(201).json(format(full));
  } catch (err) {
    next(err);
  }
});

// Patients see their bookings, doctors see bookings with them
router.get('/mine', async (req, res, next) => {
  try {
    let filter;
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      filter = { doctor: doctor?._id };
    } else {
      filter = { patient: req.user._id };
    }
    const list = await populate(Appointment.find(filter));
    res.json(list.map(format));
  } catch (err) {
    next(err);
  }
});

// Cancel (patient or doctor) or mark completed (doctor only)
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['cancelled', 'completed'].includes(status)) throw httpError(400, 'Invalid status');

    const appt = await Appointment.findById(req.params.id);
    if (!appt) throw httpError(404, 'Appointment not found');
    if (appt.status !== 'booked') throw httpError(400, `Appointment is already ${appt.status}`);

    const isPatient = appt.patient.equals(req.user._id);
    const doctor = req.user.role === 'doctor' ? await Doctor.findOne({ user: req.user._id }) : null;
    const isDoctor = doctor && appt.doctor.equals(doctor._id);

    if (!isPatient && !isDoctor) throw httpError(403, 'Not your appointment');
    if (status === 'completed' && !isDoctor) throw httpError(403, 'Only the doctor can complete an appointment');

    appt.status = status;
    await appt.save();
    const [full] = await populate(Appointment.find({ _id: appt._id }));
    res.json(format(full));
  } catch (err) {
    next(err);
  }
});

export default router;
