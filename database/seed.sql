-- Smart Care - seed.sql (owner: Dev 3)
-- Passwords (BCrypt hashes provided by Arij, PR #10):
--   patient@smartcare.tn  -> Patient123!
--   doctor1/doctor2       -> Doctor123!
--   admin@smartcare.tn    -> Admin123!
-- Run after schema.sql (empty database: ids start at 1).

INSERT INTO users (email, password_hash, role) VALUES
 ('patient@smartcare.tn', '$2a$10$dFQJ0XcoUW3C7Sz8RqAASucQWMTjiUUVqM6vhM1/G7FAWyk4KUYEy', 'PATIENT'),
 ('doctor1@smartcare.tn', '$2a$10$qroCHMJJHCuO0OVR/eOi/utSm8nZTR6GOnBHlDqe5DvjiB.Rltf2C', 'DOCTOR'),
 ('doctor2@smartcare.tn', '$2a$10$qroCHMJJHCuO0OVR/eOi/utSm8nZTR6GOnBHlDqe5DvjiB.Rltf2C', 'DOCTOR'),
 ('admin@smartcare.tn',   '$2a$10$KUMS7bD6JEAc7FbW608hcOMd8XYDCRvrQa02SL8mT2iKHOeBRJb..', 'ADMIN');

INSERT INTO specialties (name) VALUES ('General medicine'), ('Cardiology'), ('Dermatology');

INSERT INTO patients (user_id, first_name, last_name, cin, birth_date, phone, address, blood_type, medical_history, allergies) VALUES
 (1, 'Sara', 'Amri', '12345678', '2000-05-14', '22123456', 'Sidi Bouzid', 'O+', 'Mild asthma', 'Penicillin');

INSERT INTO doctors (user_id, first_name, last_name, specialty_id) VALUES
 (2, 'Karim', 'Ben Salah', 1),
 (3, 'Leila', 'Trabelsi', 2);

-- 1: PENDING | 2: ONLINE + CONFIRMED | 3: CANCELLED | 4: DONE
INSERT INTO appointments (patient_id, doctor_id, date_time, type, status, reason) VALUES
 (1, 1, NOW() + INTERVAL '2 days',  'IN_PERSON', 'PENDING',   'Persistent fever'),
 (1, 2, NOW() + INTERVAL '3 days',  'ONLINE',    'CONFIRMED', 'Heart check-up'),
 (1, 2, NOW() - INTERVAL '5 days',  'IN_PERSON', 'CANCELLED', 'Palpitations'),
 (1, 1, NOW() - INTERVAL '10 days', 'IN_PERSON', 'DONE',      'General check-up');

-- No consultation for appointment 2: GET /api/consultations/2/room creates it (room_name UUID),
-- and the chat starts empty.
INSERT INTO consultations (appointment_id, started_at, ended_at, diagnosis, notes, requested_exams) VALUES
 (4, NOW() - INTERVAL '10 days', NOW() - INTERVAL '10 days' + INTERVAL '25 minutes',
  'Viral nasopharyngitis',
  'Rest and fluids. Come back if the fever lasts more than 3 days.',
  'Full blood count, CRP');

INSERT INTO prescriptions (consultation_id, issued_at, instructions) VALUES
 (1, NOW() - INTERVAL '10 days', 'Do not take more than 3 g of paracetamol per day.');

INSERT INTO prescription_items (prescription_id, medication, dosage, frequency, duration) VALUES
 (1, 'Paracetamol', '1 g', '1 tablet every 8 hours', '3 days'),
 (1, 'Saline nasal spray', '2 sprays per nostril', '3 times a day', '5 days');

-- Dermatology doctor (user id 5, after the admin)
INSERT INTO users (email, password_hash, role) VALUES
 ('doctor3@smartcare.tn', '$2a$10$qroCHMJJHCuO0OVR/eOi/utSm8nZTR6GOnBHlDqe5DvjiB.Rltf2C', 'DOCTOR');
INSERT INTO doctors (user_id, first_name, last_name, specialty_id) VALUES
 ((SELECT id FROM users WHERE email = 'doctor3@smartcare.tn'), 'Nadia', 'Mansour',
  (SELECT id FROM specialties WHERE name = 'Dermatology'));
