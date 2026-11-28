import api from './axiosClient';
import { USE_MOCK } from './config';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const MOCK_KEY = 'mockAppointmentsV3';

const MOCK_SPECIALTIES = [
  { id: 1, name: 'Cardiology' },
  { id: 2, name: 'Dermatology' },
  { id: 3, name: 'General medicine' },
];

const MOCK_DOCTORS = [
  { id: 1, lastName: 'Ben Ali', firstName: 'Sami', specialtyId: 1 },
  { id: 2, lastName: 'Trabelsi', firstName: 'Leila', specialtyId: 2 },
  { id: 3, lastName: 'Gharbi', firstName: 'Karim', specialtyId: 3 },
  { id: 4, lastName: 'Mansour', firstName: 'Nadia', specialtyId: 3 },
];

// One appointment per status, like the seed data planned by the team
function seed() {
  return [
    { id: 1, doctorId: 1, specialtyId: 1, dateTime: '2026-12-01T10:00:00', type: 'ONLINE', reason: 'Follow-up', status: 'PENDING' },
    { id: 2, doctorId: 2, specialtyId: 2, dateTime: '2026-12-03T14:30:00', type: 'IN_PERSON', reason: 'Skin check', status: 'CONFIRMED' },
    { id: 3, doctorId: 3, specialtyId: 3, dateTime: '2026-11-10T09:00:00', type: 'IN_PERSON', reason: 'General check-up', status: 'DONE' },
    { id: 4, doctorId: 3, specialtyId: 3, dateTime: '2026-11-15T11:00:00', type: 'ONLINE', reason: 'Headaches', status: 'CANCELLED' },
  ];
}

function readMock() {
  const saved = localStorage.getItem(MOCK_KEY);
  if (saved) return JSON.parse(saved);
  const data = seed();
  localStorage.setItem(MOCK_KEY, JSON.stringify(data));
  return data;
}

function writeMock(list) {
  localStorage.setItem(MOCK_KEY, JSON.stringify(list));
}

function withNames(a) {
  const d = MOCK_DOCTORS.find((x) => x.id === a.doctorId);
  const s = MOCK_SPECIALTIES.find((x) => x.id === a.specialtyId);
  return {
    ...a,
    doctorName: d ? `Dr. ${d.firstName} ${d.lastName}` : '',
    specialtyName: s ? s.name : '',
  };
}

function conflict() {
  return {
    response: {
      status: 409,
      data: { message: 'Only pending appointments can be modified or cancelled.' },
    },
  };
}

// The contract says "status"; accept "statut" too until Dev 2 confirms
function normalize(a) {
  return { ...a, status: a.status ?? a.statut };
}

export async function getSpecialties() {
  if (USE_MOCK) {
    await wait(200);
    return MOCK_SPECIALTIES;
  }
  const { data } = await api.get('/specialties');
  return data;
}

export async function getDoctors(specialtyId) {
  if (USE_MOCK) {
    await wait(200);
    return MOCK_DOCTORS.filter((d) => String(d.specialtyId) === String(specialtyId));
  }
  const { data } = await api.get('/doctors', { params: { specialtyId } });
  return data;
}

export async function getAppointments() {
  if (USE_MOCK) {
    await wait(300);
    return readMock()
      .map(withNames)
      .sort((a, b) => b.dateTime.localeCompare(a.dateTime));
  }
  const { data } = await api.get('/patients/me/appointments');
  return data.map(normalize);
}

export async function createAppointment(payload) {
  if (USE_MOCK) {
    await wait(400);
    const list = readMock();
    const doctor = MOCK_DOCTORS.find((d) => d.id === payload.doctorId);
    const created = {
      id: Math.max(0, ...list.map((a) => a.id)) + 1,
      doctorId: payload.doctorId,
      specialtyId: doctor ? doctor.specialtyId : null,
      dateTime: payload.dateTime,
      type: payload.type,
      reason: payload.reason,
      status: 'PENDING',
    };
    writeMock([...list, created]);
    return withNames(created);
  }
  const { data } = await api.post('/patients/me/appointments', payload);
  return data;
}

export async function updateAppointment(id, payload) {
  if (USE_MOCK) {
    await wait(400);
    const list = readMock();
    const index = list.findIndex((a) => String(a.id) === String(id));
    if (index === -1 || list[index].status !== 'PENDING') throw conflict();
    const doctor = MOCK_DOCTORS.find((d) => d.id === payload.doctorId);
    list[index] = {
      ...list[index],
      ...payload,
      specialtyId: doctor ? doctor.specialtyId : list[index].specialtyId,
    };
    writeMock(list);
    return withNames(list[index]);
  }
  const { data } = await api.put(`/patients/me/appointments/${id}`, payload);
  return data;
}

export async function cancelAppointment(id) {
  if (USE_MOCK) {
    await wait(300);
    const list = readMock();
    const index = list.findIndex((a) => String(a.id) === String(id));
    if (index === -1 || list[index].status !== 'PENDING') throw conflict();
    list[index] = { ...list[index], status: 'CANCELLED' };
    writeMock(list);
    return withNames(list[index]);
  }
  const { data } = await api.patch(`/patients/me/appointments/${id}/cancel`);
  return data;
}