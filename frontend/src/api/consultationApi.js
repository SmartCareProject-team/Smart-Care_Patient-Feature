import api from './axiosClient';
import { USE_MOCK } from './config';

// Dev 4 — online consultation: Jitsi room + chat (contract: plan v3, section 3)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const MOCK_CHAT_KEY = 'mockChat';

const MOCK_ONLINE_APPOINTMENTS = [
  {
    id: 2,
    doctorId: 2,
    doctorName: 'Leila Trabelsi',
    specialtyName: 'Cardiology',
    dateTime: '2026-12-01T10:00:00',
    type: 'ONLINE',
    status: 'CONFIRMED',
    reason: 'Heart check-up',
  },
];

// Appointments the patient can join: ONLINE + CONFIRMED
export async function getJoinableAppointments() {
  if (USE_MOCK) {
    await wait(300);
    return MOCK_ONLINE_APPOINTMENTS;
  }
  const { data } = await api.get('/patients/me/appointments');
  return data.filter((a) => a.type === 'ONLINE' && a.status === 'CONFIRMED');
}

export async function getAppointment(appointmentId) {
  const list = await getJoinableAppointments();
  return list.find((a) => String(a.id) === String(appointmentId)) || null;
}

export async function getRoom(appointmentId) {
  if (USE_MOCK) {
    await wait(300);
    return { jitsiUrl: `https://meet.jit.si/smartcare-mock-${appointmentId}-3f6c1d9e` };
  }
  const { data } = await api.get(`/consultations/${appointmentId}/room`);
  return data; // { jitsiUrl }
}

function readMockChat(appointmentId) {
  const all = JSON.parse(localStorage.getItem(MOCK_CHAT_KEY) || '{}');
  return all[appointmentId] || [
    {
      id: 1,
      senderName: 'Dr Leila Trabelsi',
      senderRole: 'DOCTOR',
      content: 'Hello, I’ll see you in the video room.',
      sentAt: new Date(Date.now() - 60000).toISOString(),
    },
  ];
}

function writeMockChat(appointmentId, messages) {
  const all = JSON.parse(localStorage.getItem(MOCK_CHAT_KEY) || '{}');
  all[appointmentId] = messages;
  localStorage.setItem(MOCK_CHAT_KEY, JSON.stringify(all));
}

export async function getMessages(appointmentId) {
  if (USE_MOCK) {
    await wait(150);
    return readMockChat(appointmentId);
  }
  const { data } = await api.get(`/consultations/${appointmentId}/messages`);
  return data; // [{ id, senderName, senderRole, content, sentAt }]
}

export async function sendMessage(appointmentId, content) {
  if (USE_MOCK) {
    await wait(150);
    const list = readMockChat(appointmentId);
    const message = {
      id: Math.max(0, ...list.map((m) => m.id)) + 1,
      senderName: 'You',
      senderRole: 'PATIENT',
      content,
      sentAt: new Date().toISOString(),
    };
    writeMockChat(appointmentId, [...list, message]);
    return message;
  }
  const { data } = await api.post(`/consultations/${appointmentId}/messages`, { content });
  return data;
}
