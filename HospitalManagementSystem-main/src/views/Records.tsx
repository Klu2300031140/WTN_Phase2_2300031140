import { FormEvent, useEffect, useMemo, useState } from 'react';
import { FileText, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { deleteRecord, fetchDoctors, fetchPatients, fetchRecords, saveRecord } from '@/lib/api';
import type { MedicalRecord } from '@/lib/types';
import { fmtDate, todayISO } from '@/lib/formatRecords';
import { Avatar, EmptyState, PageHeader, SkeletonRows } from '@/components/ui';
import { ConfirmDialog, Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';

type FormState = {
  patient_id: string;
  doctor_id: string;
  visit_date: string;
  diagnosis: string;
  treatment: string;
  notes: string;
};

export function Records() {
  const toast = useToast();
  const [records, setRecords] = useState<MedicalRecord[] | null>(null);
  const [patients, setPatients] = useState<{ id: string; full_name: string }[]>([]);
  const [doctors, setDoctors] = useState<{ id: string; full_name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MedicalRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<MedicalRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState<FormState>(() => ({
    patient_id: '',
    doctor_id: '',
    visit_date: todayISO(),
    diagnosis: '',
    treatment: '',
    notes: '',
  }));

  useEffect(() => {
    Promise.all([fetchRecords(), fetchPatients(), fetchDoctors()])
      .then(([recs, pats, docs]) => {
        setRecords(recs);
        setPatients(pats);
        setDoctors(docs);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load records'));
  }, []);

  const filtered = useMemo(() => {
    if (!records) return [];
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        (r.patients?.full_name ?? '').toLowerCase().includes(q) ||
        r.diagnosis.toLowerCase().includes(q) ||
        (r.treatment ?? '').toLowerCase().includes(q),
    );
  }, [records, query]);

  function openAdd() {
    setEditing(null);
    setForm({
      patient_id: patients[0]?.id ?? '',
      doctor_id: doctors[0]?.id ?? '',
      visit_date: todayISO(),
      diagnosis: '',
      treatment: '',
      notes: '',
    });
    setModalOpen(true);
  }

  function openEdit(r: MedicalRecord) {
    setEditing(r);
    setForm({
      patient_id: r.patient_id,
      doctor_id: r.doctor_id ?? '',
      visit_date: r.visit_date,
      diagnosis: r.diagnosis,
      treatment: r.treatment ?? '',
      notes: r.notes ?? '',
    });
    setModalOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.patient_id || !form.diagnosis.trim()) return;
    setSaving(true);
    try {
      await saveRecord({
        id: editing?.id,
        patient_id: form.patient_id,
        doctor_id: form.doctor_id || null,
        visit_date: form.visit_date || todayISO(),
        diagnosis: form.diagnosis.trim(),
        treatment: form.treatment.trim() || null,
        notes: form.notes.trim() || null,
      });
      setModalOpen(false);
      toast(editing ? 'Record updated.' : 'Visit note saved.');
      setRecords(await fetchRecords());
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not save record', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function onConfirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteRecord(toDelete.id);
      toast('Record removed.');
      setToDelete(null);
      setRecords(await fetchRecords());
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not remove record', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Clinical history"
        title="Medical Records"
        description="Diagnoses, treatments and notes from every visit — the story of each patient's care."
        action={
          <button className="btn-primary" onClick={openAdd} disabled={patients.length === 0}>
            <Plus size={16} /> New record
          </button>
        }
      />

      <div className="relative max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          className="input pl-10"
          placeholder="Search by patient, diagnosis or treatment"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {error && <EmptyState icon={<FileText size={24} />} title="Could not load records" message={error} />}
      {!error && !records && <SkeletonRows rows={5} cols={3} />}

      {records && filtered.length === 0 && (
        <EmptyState
          icon={<FileText size={24} />}
          title={query ? 'No matches found' : 'No records yet'}
          message={query ? 'Try a different search.' : 'Save your first visit note to start the history.'}
          action={
            !query && patients.length > 0 ? (
              <button className="btn-primary" onClick={openAdd}>
                <Plus size={16} /> New record
              </button>
            ) : undefined
          }
        />
      )}

      {records && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((r) => (
            <article key={r.id} className="card p-5 transition hover:shadow-lift">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={r.patients?.full_name ?? '?'} />
                  <div>
                    <p className="text-sm font-bold text-ink">{r.patients?.full_name ?? 'Unknown patient'}</p>
                    <p className="text-xs text-stone-400">
                      Seen by {r.doctors?.full_name ?? 'unassigned'} · {fmtDate(r.visit_date)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(r)}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-brand-700"
                    aria-label="Edit record"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setToDelete(r)}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove record"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-brand-50/60 p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-brand-700">Diagnosis</p>
                  <p className="mt-1 text-sm font-semibold text-ink">{r.diagnosis}</p>
                </div>
                <div className="rounded-xl bg-sky-50/60 p-4">
                  <p className="text-[11px] font-extrabold uppercase tracking-widest text-sky-700">Treatment</p>
                  <p className="mt-1 text-sm text-ink">{r.treatment ?? '—'}</p>
                </div>
              </div>
              {r.notes && <p className="mt-3 text-sm leading-relaxed text-stone-500">{r.notes}</p>}
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit record' : 'New visit note'}
        subtitle={editing ? 'Update the clinical note' : 'Document the visit while it is fresh'}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="r-patient">Patient</label>
              <select
                id="r-patient"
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
              <label className="label" htmlFor="r-doctor">Attending doctor</label>
              <select
                id="r-doctor"
                className="input"
                value={form.doctor_id}
                onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
              >
                <option value="">Unassigned</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="r-date">Visit date</label>
            <input
              id="r-date"
              type="date"
              className="input"
              value={form.visit_date}
              onChange={(e) => setForm({ ...form, visit_date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="r-diagnosis">Diagnosis</label>
            <input
              id="r-diagnosis"
              className="input"
              value={form.diagnosis}
              onChange={(e) => setForm({ ...form, diagnosis: e.target.value })}
              placeholder="What is the assessment?"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="r-treatment">Treatment</label>
            <input
              id="r-treatment"
              className="input"
              value={form.treatment}
              onChange={(e) => setForm({ ...form, treatment: e.target.value })}
              placeholder="Medication, therapy, procedures…"
            />
          </div>
          <div>
            <label className="label" htmlFor="r-notes">Notes</label>
            <textarea
              id="r-notes"
              className="input min-h-[90px] resize-y"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Anything worth remembering for the next visit"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Save record'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Remove this record?"
        message="This visit note will be permanently deleted from the patient's history."
        onConfirm={onConfirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
