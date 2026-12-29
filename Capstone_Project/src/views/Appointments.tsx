import { FormEvent, useEffect, useMemo, useState } from 'react';
import { CalendarClock, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { deleteAppointment, fetchAppointments, fetchDoctors, fetchPatients, saveAppointment } from '@/lib/api';
import type { Appointment } from '@/lib/types';
import { fmtDate, fmtDateTimeLocal, fmtTime, label, appointmentStatusStyles } from '@/lib/format';
import { Avatar, Badge, EmptyState, PageHeader, SkeletonRows } from '@/components/ui';
import { ConfirmDialog, Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';

type FormState = {
  patient_id: string;
  doctor_id: string;
  scheduled_at: string;
  reason: string;
  status: Appointment['status'];
};

export function Appointments() {
  const toast = useToast();
  const [appointments, setAppointments] = useState<Appointment[] | null>(null);
  const [patients, setPatients] = useState<{ id: string; full_name: string }[]>([]);
  const [doctors, setDoctors] = useState<{ id: string; full_name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'upcoming' | 'today' | 'past' | 'all'>('upcoming');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Appointment | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<FormState>(() => ({
    patient_id: '',
    doctor_id: '',
    scheduled_at: defaultSlot(),
    reason: '',
    status: 'scheduled',
  }));

  useEffect(() => {
    Promise.all([fetchAppointments(), fetchPatients(), fetchDoctors()])
      .then(([appts, pats, docs]) => {
        setAppointments(appts);
        setPatients(pats);
        setDoctors(docs);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load appointments'));
  }, []);

  function defaultSlot(): string {
    const d = new Date();
    d.setHours(d.getHours() + 1, 0, 0, 0);
    return fmtDateTimeLocal(d.toISOString());
  }

  const filtered = useMemo(() => {
    if (!appointments) return [];
    const now = new Date();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return appointments.filter((a) => {
      const t = new Date(a.scheduled_at);
      if (filter === 'upcoming') return t >= now && a.status === 'scheduled';
      if (filter === 'today') return t >= todayStart && t < new Date(todayStart.getTime() + 86400000);
      if (filter === 'past') return t < now || a.status !== 'scheduled';
      return true;
    });
  }, [appointments, filter]);

  function openAdd() {
    setEditing(null);
    setForm({
      patient_id: patients[0]?.id ?? '',
      doctor_id: doctors[0]?.id ?? '',
      scheduled_at: defaultSlot(),
      reason: '',
      status: 'scheduled',
    });
    setModalOpen(true);
  }

  function openEdit(a: Appointment) {
    setEditing(a);
    setForm({
      patient_id: a.patient_id,
      doctor_id: a.doctor_id,
      scheduled_at: fmtDateTimeLocal(a.scheduled_at),
      reason: a.reason ?? '',
      status: a.status,
    });
    setModalOpen(true);
  }

  async function quickStatus(a: Appointment, status: Appointment['status']) {
    try {
      await saveAppointment({ id: a.id, status });
      toast(status === 'completed' ? 'Visit marked complete.' : 'Appointment cancelled.');
      setAppointments(await fetchAppointments());
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not update appointment', 'error');
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.scheduled_at) return;
    setSaving(true);
    try {
      await saveAppointment({
        id: editing?.id,
        patient_id: form.patient_id,
        doctor_id: form.doctor_id,
        scheduled_at: new Date(form.scheduled_at).toISOString(),
        reason: form.reason.trim() || null,
        status: form.status,
      });
      setModalOpen(false);
      toast(editing ? 'Appointment updated.' : 'Appointment booked.');
      setAppointments(await fetchAppointments());
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not save appointment', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function onConfirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteAppointment(toDelete.id);
      toast('Appointment removed.');
      setToDelete(null);
      setAppointments(await fetchAppointments());
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not remove appointment', 'error');
    } finally {
      setDeleting(false);
    }
  }

  const filters: { key: typeof filter; label: string }[] = [
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'today', label: 'Today' },
    { key: 'past', label: 'Past & closed' },
    { key: 'all', label: 'All' },
  ];

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Scheduling"
        title="Appointments"
        description="Book, track and close visits — keeping every patient's day running smoothly."
        action={
          <button
            className="btn-primary"
            onClick={openAdd}
            disabled={patients.length === 0 || doctors.length === 0}
          >
            <Plus size={16} /> Book appointment
          </button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
              filter === f.key ? 'bg-brand-600 text-white shadow-soft' : 'bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <EmptyState icon={<CalendarClock size={24} />} title="Could not load appointments" message={error} />}
      {!error && !appointments && <SkeletonRows rows={6} cols={4} />}

      {appointments && filtered.length === 0 && (
        <EmptyState
          icon={<CalendarClock size={24} />}
          title="Nothing scheduled here"
          message="Book an appointment to fill this view."
          action={
            patients.length > 0 && doctors.length > 0 ? (
              <button className="btn-primary" onClick={openAdd}>
                <Plus size={16} /> Book appointment
              </button>
            ) : (
              <p className="text-sm text-stone-400">Add at least one patient and one doctor first.</p>
            )
          }
        />
      )}

      {appointments && filtered.length > 0 && (
        <div className="card overflow-hidden">
          <div className="divide-y divide-stone-100">
            {filtered.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-4 transition hover:bg-brand-50/40">
                <div className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-brand-50 py-2 text-brand-800">
                  <span className="text-[11px] font-extrabold uppercase tracking-wide">
                    {new Date(a.scheduled_at).toLocaleDateString(undefined, { month: 'short' })}
                  </span>
                  <span className="font-display text-xl font-semibold leading-none">
                    {new Date(a.scheduled_at).getDate()}
                  </span>
                </div>
                <Avatar name={a.patients?.full_name ?? '?'} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">{a.patients?.full_name ?? 'Unknown patient'}</p>
                  <p className="truncate text-xs text-stone-500">
                    {fmtTime(a.scheduled_at)} · {a.doctors?.full_name ?? 'Unassigned'}
                  </p>
                  {a.reason && <p className="mt-0.5 truncate text-xs text-stone-400">{a.reason}</p>}
                </div>
                <Badge className={appointmentStatusStyles[a.status] ?? ''}>{label(a.status)}</Badge>
                <div className="flex items-center gap-1">
                  {a.status === 'scheduled' && (
                    <>
                      <button
                        onClick={() => quickStatus(a, 'completed')}
                        className="rounded-lg p-2 text-brand-600 transition hover:bg-brand-50"
                        title="Mark completed"
                        aria-label="Mark completed"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => quickStatus(a, 'cancelled')}
                        className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50"
                        title="Cancel appointment"
                        aria-label="Cancel appointment"
                      >
                        <X size={16} />
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => openEdit(a)}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-brand-700"
                    aria-label="Edit appointment"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setToDelete(a)}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove appointment"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit appointment' : 'Book appointment'}
        subtitle={editing ? `Visit on ${fmtDate(editing.scheduled_at)}` : 'Match a patient with the right doctor'}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="a-patient">Patient</label>
              <select
                id="a-patient"
                className="input"
                value={form.patient_id}
                onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
                required
              >
                <option value="" disabled>
                  Choose patient
                </option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="a-doctor">Doctor</label>
              <select
                id="a-doctor"
                className="input"
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
                required
              >
                <option value="" disabled>
                  Choose doctor
                </option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="a-when">Date & time</label>
              <input
                id="a-when"
                type="datetime-local"
                className="input"
                value={form.scheduled_at}
                onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="a-status">Status</label>
              <select
                id="a-status"
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Appointment['status'] })}
              >
                <option value="scheduled">Scheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="a-reason">Reason for visit</label>
            <textarea
              id="a-reason"
              className="input min-h-[80px] resize-y"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="What brings the patient in?"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Book appointment'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Remove this appointment?"
        message="The scheduled visit will be permanently deleted."
        onConfirm={onConfirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
