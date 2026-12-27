import { supabase } from '@/lib/supabase';
import type {
  Appointment,
  Department,
  Doctor,
  MedicalRecord,
  Patient,
} from '@/lib/types';

export type DashboardStats = {
  patients: Patient[];
  todaysAppointments: number;
  doctorsOnDuty: number;
  records: MedicalRecord[];
};

export async function fetchDashboard(): Promise<DashboardStats> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [patientsRes, apptRes, doctorsRes, recordsRes] = await Promise.all([
    supabase.from('patients').select('*').order('created_at', { ascending: false }),
    supabase
      .from('appointments')
      .select('id, scheduled_at')
      .gte('scheduled_at', startOfDay.toISOString())
      .eq('status', 'scheduled'),
    supabase.from('doctors').select('id, status'),
    supabase
      .from('medical_records')
      .select('*, patients(full_name), doctors(full_name, specialty)')
      .order('visit_date', { ascending: false })
      .limit(4),
  ]);

  const errors = [patientsRes.error, apptRes.error, doctorsRes.error, recordsRes.error];
  const firstError = errors.find(Boolean);
  if (firstError) throw new Error(firstError.message);

  const patients = (patientsRes.data ?? []) as Patient[];
  const doctors = (doctorsRes.data ?? []) as { id: string; status: string }[];

  return {
    patients,
    todaysAppointments: (apptRes.data ?? []).length,
    doctorsOnDuty: doctors.filter((d) => d.status === 'available').length,
    records: (recordsRes.data ?? []) as unknown as MedicalRecord[],
  };
}

export async function fetchPatients(): Promise<Patient[]> {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as Patient[];
}

export async function fetchDoctors(): Promise<Doctor[]> {
  const { data, error } = await supabase
    .from('doctors')
    .select('*, departments(id, name, description, location)')
    .order('full_name');
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Doctor[];
}

export async function fetchDepartments(): Promise<Department[]> {
  const { data, error } = await supabase.from('departments').select('*').order('name');
  if (error) throw new Error(error.message);
  return (data ?? []) as Department[];
}

export async function fetchAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select('*, patients(full_name), doctors(full_name, specialty)')
    .order('scheduled_at', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Appointment[];
}

export async function fetchRecords(): Promise<MedicalRecord[]> {
  const { data, error } = await supabase
    .from('medical_records')
    .select('*, patients(full_name), doctors(full_name, specialty)')
    .order('visit_date', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as MedicalRecord[];
}

export async function savePatient(input: Partial<Patient> & { id?: string }) {
  const { id, ...values } = input;
  if (id) {
    const { error } = await supabase.from('patients').update(values).eq('id', id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('patients').insert(values);
    if (error) throw new Error(error.message);
  }
}

export async function deletePatient(id: string) {
  const { error } = await supabase.from('patients').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveDoctor(input: Partial<Doctor> & { id?: string }) {
  const { id, departments, ...values } = input as Doctor & { id?: string };
  if (id) {
    const { error } = await supabase.from('doctors').update(values).eq('id', id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('doctors').insert(values);
    if (error) throw new Error(error.message);
  }
}

export async function deleteDoctor(id: string) {
  const { error } = await supabase.from('doctors').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveAppointment(
  input: Partial<Appointment> & { id?: string },
) {
  const { id, patients, doctors, ...values } = input as Appointment & { id?: string };
  if (id) {
    const { error } = await supabase.from('appointments').update(values).eq('id', id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('appointments').insert(values);
    if (error) throw new Error(error.message);
  }
}

export async function deleteAppointment(id: string) {
  const { error } = await supabase.from('appointments').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveRecord(input: Partial<MedicalRecord> & { id?: string }) {
  const { id, patients, doctors, ...values } = input as MedicalRecord & { id?: string };
  if (id) {
    const { error } = await supabase.from('medical_records').update(values).eq('id', id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from('medical_records').insert(values);
    if (error) throw new Error(error.message);
  }
}

export async function deleteRecord(id: string) {
  const { error } = await supabase.from('medical_records').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
