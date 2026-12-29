import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, UserRound } from 'lucide-react';
import { deletePatient, fetchPatients, savePatient } from '@/lib/api';
import type { Patient } from '@/lib/types';
import { ageFrom, label, patientStatusStyles } from '@/lib/format';
import { Avatar, Badge, EmptyState, PageHeader, SkeletonRows } from '@/components/ui';
import { ConfirmDialog, Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';

const emptyForm = {
  full_name: '',
  date_of_birth: '',
  gender: 'Female',
  blood_group: '',
  phone: '',
  email: '',
  address: '',
  status: 'outpatient' as Patient['status'],
};

export function Patients() {
  const toast = useToast();
  const [patients, setPatients] = useState<Patient[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Patient | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function load() {
    try {
      setPatients(await fetchPatients());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load patients');
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!patients) return [];
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      const matchesQuery =
        !q ||
        p.full_name.toLowerCase().includes(q) ||
        (p.phone ?? '').toLowerCase().includes(q) ||
        (p.email ?? '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [patients, query, statusFilter]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(p: Patient) {
    setEditing(p);
    setForm({
      full_name: p.full_name,
      date_of_birth: p.date_of_birth ?? '',
      gender: p.gender ?? 'Female',
      blood_group: p.blood_group ?? '',
      phone: p.phone ?? '',
      email: p.email ?? '',
      address: p.address ?? '',
      status: p.status,
    });
    setModalOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.full_name.trim()) return;
    setSaving(true);
    try {
      await savePatient({
        id: editing?.id,
        full_name: form.full_name.trim(),
        date_of_birth: form.date_of_birth || null,
        gender: form.gender || null,
        blood_group: form.blood_group.trim() || null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
        status: form.status,
      });
      setModalOpen(false);
      toast(editing ? 'Patient updated.' : 'Patient added.');
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not save patient', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function onConfirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deletePatient(toDelete.id);
      toast('Patient removed.');
      setToDelete(null);
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not remove patient', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="People in our care"
        title="Patients"
        description="Every person who walks through our doors, with the details your team needs to care for them well."
        action={
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add patient
          </button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            className="input pl-10"
            placeholder="Search by name, phone or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="input sm:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="admitted">Admitted</option>
          <option value="outpatient">Outpatient</option>
          <option value="critical">Critical</option>
          <option value="discharged">Discharged</option>
        </select>
      </div>

      {error && (
        <EmptyState icon={<UserRound size={24} />} title="Could not load patients" message={error} />
      )}

      {!error && !patients && <SkeletonRows rows={6} cols={4} />}

      {patients && filtered.length === 0 && (
        <EmptyState
          icon={<UserRound size={24} />}
          title={query || statusFilter !== 'all' ? 'No matches found' : 'No patients yet'}
          message={
            query || statusFilter !== 'all'
              ? 'Try a different search or filter.'
              : 'Add your first patient to get started.'
          }
          action={
            !query && statusFilter === 'all' ? (
              <button className="btn-primary" onClick={openAdd}>
                <Plus size={16} /> Add patient
              </button>
            ) : undefined
          }
        />
      )}

      {patients && filtered.length > 0 && (
        <div className="card overflow-hidden">
          <div className="hidden grid-cols-[2.2fr_1fr_1.2fr_1fr_auto] gap-4 border-b border-stone-100 px-5 py-3 text-[11px] font-extrabold uppercase tracking-widest text-stone-400 md:grid">
            <span>Patient</span>
            <span>Age / Gender</span>
            <span>Contact</span>
            <span>Status</span>
            <span />
          </div>
          <div className="divide-y divide-stone-100">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="grid grid-cols-1 items-center gap-3 px-5 py-4 transition hover:bg-brand-50/40 md:grid-cols-[2.2fr_1fr_1.2fr_1fr_auto] md:gap-4"
              >
                <div className="flex items-center gap-3">
                  <Avatar name={p.full_name} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">{p.full_name}</p>
                    <p className="truncate text-xs text-stone-400">{p.blood_group || 'Blood group —'}</p>
                  </div>
                </div>
                <p className="text-sm text-stone-600">
                  {ageFrom(p.date_of_birth)} · {p.gender ?? '—'}
                </p>
                <p className="truncate text-sm text-stone-600">{p.phone ?? '—'}</p>
                <div>
                  <Badge className={patientStatusStyles[p.status] ?? ''}>{label(p.status)}</Badge>
                </div>
                <div className="flex justify-end gap-1">
                  <button
                    onClick={() => openEdit(p)}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-brand-700"
                    aria-label={`Edit ${p.full_name}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setToDelete(p)}
                    className="rounded-lg p-2 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Remove ${p.full_name}`}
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
        title={editing ? 'Edit patient' : 'New patient'}
        subtitle={editing ? `Updating details for ${editing.full_name}` : 'Welcome a new person into our care'}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="label" htmlFor="p-name">Full name</label>
            <input
              id="p-name"
              className="input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Jane Doe"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-dob">Date of birth</label>
              <input
                id="p-dob"
                type="date"
                className="input"
                value={form.date_of_birth}
                onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="p-gender">Gender</label>
              <select
                id="p-gender"
                className="input"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-blood">Blood group</label>
              <input
                id="p-blood"
                className="input"
                value={form.blood_group}
                onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
                placeholder="O+"
              />
            </div>
            <div>
              <label className="label" htmlFor="p-status">Status</label>
              <select
                id="p-status"
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Patient['status'] })}
              >
                <option value="outpatient">Outpatient</option>
                <option value="admitted">Admitted</option>
                <option value="critical">Critical</option>
                <option value="discharged">Discharged</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="p-phone">Phone</label>
              <input
                id="p-phone"
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 555 0000"
              />
            </div>
            <div>
              <label className="label" htmlFor="p-email">Email</label>
              <input
                id="p-email"
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="jane@example.com"
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="p-address">Address</label>
            <input
              id="p-address"
              className="input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Street, city"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add patient'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title={`Remove ${toDelete?.full_name ?? ''}?`}
        message="This also removes their appointments and medical records. This cannot be undone."
        onConfirm={onConfirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
