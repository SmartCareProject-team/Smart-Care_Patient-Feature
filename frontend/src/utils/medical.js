import { Activity, Baby, Bone, Brain, Ear, Eye, HeartPulse, Sparkles, Stethoscope } from 'lucide-react';

// Picks an icon from the specialty name (works for French and English names)
const SPECIALTY_ICONS = [
  [/cardio/i, HeartPulse],
  [/derma|skin/i, Sparkles],
  [/p[ée]diat/i, Baby],
  [/neuro/i, Brain],
  [/ophtalm|optom|eye/i, Eye],
  [/orl|oto|ear/i, Ear],
  [/ortho|rhumato/i, Bone],
  [/g[ée]n[ée]ral|family|primary/i, Stethoscope],
];

export function specialtyIcon(name = '') {
  const match = SPECIALTY_ICONS.find(([pattern]) => pattern.test(name));
  return match ? match[1] : Activity;
}

// "Dr. Sami Ben Ali" or "Sami Ben Ali" -> "Dr Sami Ben Ali"
export function doctorLabel(name = '') {
  const clean = name.replace(/^Dr\.?\s+/i, '').trim();
  return clean ? `Dr ${clean}` : 'Doctor';
}

// Upcoming = still active (pending or confirmed). History = cancelled or done.
export function isUpcoming(appointment) {
  return appointment.status === 'PENDING' || appointment.status === 'CONFIRMED';
}

export function canJoin(appointment) {
  return appointment.type === 'ONLINE' && appointment.status === 'CONFIRMED';
}

// Photo file for a doctor: "Dr Leila Trabelsi" -> /images/doctors/leila-trabelsi.jpg
export function doctorPhoto(name = '') {
  const slug = name
    .replace(/^Dr\.?\s+/i, '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return slug ? `/images/doctors/${slug}.jpg` : null;
}
