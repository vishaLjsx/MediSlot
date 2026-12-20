import mongoose from 'mongoose';

export const SPECIALTIES = [
  'General Physician',
  'Cardiologist',
  'Dermatologist',
  'Pediatrician',
  'Neurologist',
  'Orthopedic',
  'Gynecologist',
  'Dentist',
];

const doctorSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialty: { type: String, enum: SPECIALTIES, required: true },
    experienceYears: { type: Number, min: 0, default: 0 },
    fee: { type: Number, min: 0, required: true },
    bio: { type: String, default: '' },
    city: { type: String, default: '' },
    // Working hours, e.g. 09:00 -> 17:00 in 30 minute slots
    startHour: { type: Number, min: 0, max: 23, default: 9 },
    endHour: { type: Number, min: 1, max: 24, default: 17 },
    slotMinutes: { type: Number, enum: [15, 20, 30, 60], default: 30 },
    workingDays: { type: [Number], default: [1, 2, 3, 4, 5] }, // 0 = Sunday
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Generate "HH:MM" slot labels for this doctor's working hours
doctorSchema.methods.slotTimes = function slotTimes() {
  const times = [];
  for (let m = this.startHour * 60; m + this.slotMinutes <= this.endHour * 60; m += this.slotMinutes) {
    times.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  return times;
};

export default mongoose.model('Doctor', doctorSchema);
