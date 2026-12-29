/*
# Hospital Management System — core schema

1. Plain-English explanation
   This migration creates the core tables for a hospital management system:
   departments (hospital units like Cardiology), doctors (medical staff),
   patients (people receiving care), appointments (scheduled visits that
   link a patient to a doctor), and medical records (notes and diagnoses
   written after a visit).

2. New Tables
   - `departments`
     - `id` (uuid, primary key)
     - `name` (text, not null, unique) — e.g. Cardiology
     - `description` (text)
     - `location` (text) — floor / wing
     - `created_at` (timestamp)
   - `doctors`
     - `id` (uuid, primary key)
     - `full_name` (text, not null)
     - `specialty` (text, not null)
     - `email` (text, unique)
     - `phone` (text)
     - `department_id` (uuid, links to departments)
     - `status` (text: 'available' | 'on-leave' | 'off-duty')
     - `created_at` (timestamp)
   - `patients`
     - `id` (uuid, primary key)
     - `full_name` (text, not null)
     - `date_of_birth` (date)
     - `gender` (text)
     - `blood_group` (text)
     - `phone` (text)
     - `email` (text)
     - `address` (text)
     - `status` (text: 'admitted' | 'discharged' | 'outpatient' | 'critical')
     - `created_at` (timestamp)
   - `appointments`
     - `id` (uuid, primary key)
     - `patient_id` (uuid, links to patients, required)
     - `doctor_id` (uuid, links to doctors, required)
     - `scheduled_at` (timestamptz, not null)
     - `reason` (text)
     - `status` (text: 'scheduled' | 'completed' | 'cancelled', default 'scheduled')
     - `created_at` (timestamp)
   - `medical_records`
     - `id` (uuid, primary key)
     - `patient_id` (uuid, links to patients, required)
     - `doctor_id` (uuid, links to doctors)
     - `visit_date` (date, not null, default today)
     - `diagnosis` (text, not null)
     - `treatment` (text)
     - `notes` (text)
     - `created_at` (timestamp)

3. Security
   - RLS enabled on all five tables.
   - This app has no sign-in screen, so it runs entirely as the anon role:
     policies target `anon, authenticated` and allow full shared CRUD
     (`USING (true)` / `WITH CHECK (true)`) because the data is intentionally
     shared within this single-hospital app.
   - CRUD grants given to `anon` and `authenticated` on all five tables.
   - Indexes added on foreign keys and frequently filtered columns
     (`status`, `scheduled_at`).

4. Notes
   - No destructive operations; safe to re-run (IF NOT EXISTS / DROP POLICY IF EXISTS).
*/

CREATE TABLE IF NOT EXISTS departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  location text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  specialty text NOT NULL,
  email text UNIQUE,
  phone text,
  department_id uuid REFERENCES departments(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'on-leave', 'off-duty')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  date_of_birth date,
  gender text,
  blood_group text,
  phone text,
  email text,
  address text,
  status text NOT NULL DEFAULT 'outpatient' CHECK (status IN ('admitted', 'discharged', 'outpatient', 'critical')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid REFERENCES doctors(id) ON DELETE SET NULL,
  visit_date date NOT NULL DEFAULT current_date,
  diagnosis text NOT NULL,
  treatment text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_doctors_department ON doctors(department_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_scheduled ON appointments(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_records_patient ON medical_records(patient_id);

ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE medical_records ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON departments TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON doctors TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON patients TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON appointments TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON medical_records TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_departments" ON departments;
CREATE POLICY "anon_select_departments" ON departments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_departments" ON departments;
CREATE POLICY "anon_insert_departments" ON departments FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_departments" ON departments;
CREATE POLICY "anon_update_departments" ON departments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_departments" ON departments;
CREATE POLICY "anon_delete_departments" ON departments FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_doctors" ON doctors;
CREATE POLICY "anon_select_doctors" ON doctors FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_doctors" ON doctors;
CREATE POLICY "anon_insert_doctors" ON doctors FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_doctors" ON doctors;
CREATE POLICY "anon_update_doctors" ON doctors FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_doctors" ON doctors;
CREATE POLICY "anon_delete_doctors" ON doctors FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_patients" ON patients;
CREATE POLICY "anon_select_patients" ON patients FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_patients" ON patients;
CREATE POLICY "anon_insert_patients" ON patients FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_patients" ON patients;
CREATE POLICY "anon_update_patients" ON patients FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_patients" ON patients;
CREATE POLICY "anon_delete_patients" ON patients FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_appointments" ON appointments;
CREATE POLICY "anon_select_appointments" ON appointments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_appointments" ON appointments;
CREATE POLICY "anon_insert_appointments" ON appointments FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_appointments" ON appointments;
CREATE POLICY "anon_update_appointments" ON appointments FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_appointments" ON appointments;
CREATE POLICY "anon_delete_appointments" ON appointments FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_medical_records" ON medical_records;
CREATE POLICY "anon_select_medical_records" ON medical_records FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_medical_records" ON medical_records;
CREATE POLICY "anon_insert_medical_records" ON medical_records FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_medical_records" ON medical_records;
CREATE POLICY "anon_update_medical_records" ON medical_records FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_medical_records" ON medical_records;
CREATE POLICY "anon_delete_medical_records" ON medical_records FOR DELETE TO anon, authenticated USING (true);
