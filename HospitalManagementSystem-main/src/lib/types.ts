export type Department = {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
};

export type Doctor = {
  id: string;
  full_name: string;
  specialty: string;
  email: string | null;
  phone: string | null;
  department_id: string | null;
  status: 'available' | 'on-leave' | 'off-duty';
  departments?: Department | null;
};

export type Patient = {
  id: string;
  full_name: string;
  date_of_birth: string | null;
  gender: string | null;
  blood_group: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  status: 'admitted' | 'discharged' | 'outpatient' | 'critical';
};

export type Appointment = {
  id: string;
  patient_id: string;
  doctor_id: string;
  scheduled_at: string;
  reason: string | null;
  status: 'scheduled' | 'completed' | 'cancelled';
  patients?: Patient | null;
  doctors?: Doctor | null;
};

export type MedicalRecord = {
  id: string;
  patient_id: string;
  doctor_id: string | null;
  visit_date: string;
  diagnosis: string;
  treatment: string | null;
  notes: string | null;
  patients?: Patient | null;
  doctors?: Doctor | null;
};
