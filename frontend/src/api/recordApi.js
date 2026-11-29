import api from './axiosClient';
import { USE_MOCK } from './config';

// Dev 4 — medical record & prescriptions (contract: plan v3, section 3)

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MOCK_RECORD = {
  patient: {
    id: 1,
    email: 'patient@smartcare.tn',
    firstName: 'Sara',
    lastName: 'Amri',
    cin: '12345678',
    birthDate: '2000-05-14',
    phone: '22123456',
    address: 'Sidi Bouzid',
    bloodType: 'O+',
    medicalHistory: 'Mild asthma',
    allergies: 'Penicillin',
  },
  consultations: [
    {
      date: '2026-11-18T10:00:00',
      doctorName: 'Karim Ben Salah',
      diagnosis: 'Viral nasopharyngitis',
      notes: 'Rest and fluids. Come back if the fever lasts more than 3 days.',
      requestedExams: 'Full blood count, CRP',
    },
    {
      date: '2026-10-02T15:30:00',
      doctorName: 'Leila Trabelsi',
      diagnosis: 'Normal cardiac check-up',
      notes: 'No treatment needed.',
      requestedExams: null,
    },
  ],
};

const MOCK_PRESCRIPTIONS = [
  {
    id: 1,
    issuedAt: '2026-11-18T10:40:00',
    doctorName: 'Karim Ben Salah',
    items: [
      { medication: 'Paracetamol 1 g', dosage: '1 tablet', frequency: 'every 8 hours', duration: '3 days' },
      { medication: 'Saline nasal spray', dosage: '2 sprays', frequency: '3 times a day', duration: '5 days' },
    ],
  },
];

export async function getMedicalRecord() {
  if (USE_MOCK) {
    await wait(300);
    return MOCK_RECORD;
  }
  const { data } = await api.get('/patients/me/medical-record');
  return data; // { patient, consultations: [{ date, doctorName, diagnosis, notes, requestedExams }] }
}

export async function getPrescriptions() {
  if (USE_MOCK) {
    await wait(300);
    return MOCK_PRESCRIPTIONS;
  }
  const { data } = await api.get('/patients/me/prescriptions');
  return data; // [{ id, issuedAt, doctorName, items: [{ medication, dosage, frequency, duration }] }]
}

// A tiny valid PDF so the download button can be tested without the backend
function mockPdfBlob(id) {
  const text = `SmartCare - Prescription no. ${id} (mock)`;
  const content = `BT /F1 18 Tf 60 760 Td (${text}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => {
    pdf += `${String(o).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

// Downloads the prescription PDF and saves it as prescription-<id>.pdf
export async function downloadPrescriptionPdf(id) {
  let blob;
  if (USE_MOCK) {
    await wait(300);
    blob = mockPdfBlob(id);
  } else {
    const { data } = await api.get(`/patients/me/prescriptions/${id}/pdf`, {
      responseType: 'blob',
    });
    blob = data;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `prescription-${id}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
