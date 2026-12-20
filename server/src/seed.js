// Fills the database with demo doctors and a demo patient.
// Usage: npm run seed   (WARNING: clears existing users, doctors and appointments)
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Doctor from './models/Doctor.js';
import Appointment from './models/Appointment.js';

const doctors = [
  { name: 'Dr. Ananya Rao', specialty: 'Cardiologist', experienceYears: 12, fee: 800, city: 'Mumbai', bio: 'Heart health, hypertension and preventive cardiology.' },
  { name: 'Dr. Rohan Mehta', specialty: 'Dermatologist', experienceYears: 7, fee: 600, city: 'Pune', bio: 'Skin, hair and acne treatment.' },
  { name: 'Dr. Kavya Iyer', specialty: 'Pediatrician', experienceYears: 9, fee: 500, city: 'Bengaluru', bio: 'Caring for newborns, kids and teens.' },
  { name: 'Dr. Arjun Nair', specialty: 'General Physician', experienceYears: 15, fee: 400, city: 'Mumbai', bio: 'Everyday illnesses, check-ups and referrals.' },
  { name: 'Dr. Sneha Kulkarni', specialty: 'Neurologist', experienceYears: 11, fee: 900, city: 'Delhi', bio: 'Headaches, migraines and nerve disorders.' },
  { name: 'Dr. Vikram Singh', specialty: 'Orthopedic', experienceYears: 10, fee: 700, city: 'Jaipur', bio: 'Bones, joints and sports injuries.' },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Doctor.deleteMany(), Appointment.deleteMany()]);

  for (const [i, d] of doctors.entries()) {
    const user = await User.create({ name: d.name, email: `doctor${i + 1}@medislot.dev`, password: 'password123', role: 'doctor' });
    const { name, ...profile } = d;
    await Doctor.create({ ...profile, user: user._id });
  }
  await User.create({ name: 'Demo Patient', email: 'patient@medislot.dev', password: 'password123', role: 'patient' });

  console.log('Seeded! Log in with patient@medislot.dev / password123 (or doctor1@medislot.dev ... doctor6@medislot.dev)');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
