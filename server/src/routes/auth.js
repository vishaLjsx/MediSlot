import { Router } from 'express';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import { protect, signToken } from '../middleware/auth.js';
import { httpError } from '../middleware/errors.js';

const router = Router();

// Patients sign up here. Doctors sign up with role "doctor" + profile fields.
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role = 'patient', doctor } = req.body;
    if (!['patient', 'doctor'].includes(role)) throw httpError(400, 'Invalid role');
    if (role === 'doctor' && (!doctor?.specialty || doctor?.fee == null)) {
      throw httpError(400, 'Doctors must provide a specialty and fee');
    }

    const user = await User.create({ name, email, password, role });
    if (role === 'doctor') {
      try {
        await Doctor.create({ ...doctor, user: user._id });
      } catch (err) {
        await user.deleteOne();
        throw err;
      }
    }
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) throw httpError(400, 'Email and password are required');
    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
    if (!user || !(await user.checkPassword(password))) throw httpError(401, 'Wrong email or password');
    res.json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, (req, res) => res.json({ user: req.user }));

export default router;
