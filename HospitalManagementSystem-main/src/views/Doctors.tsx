import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Stethoscope, Trash2 } from 'lucide-react';
import { deleteDoctor, fetchDepartments, fetchDoctors, saveDoctor } from '@/lib/api';
import type { Doctor } from '@/lib/types';
import { doctorStatusStyles, label } from '@/lib/format';
import { Avatar, Badge, EmptyState, PageHeader, SkeletonRows } from '@/components/ui';
import { ConfirmDialog, Modal } from '@/components/Modal';
import { useToast } from '@/components/Toast';

type FormState = {
  full_name: string;
  specialty: string;
  email: string;
  phone: string;
  department_id: string;
  status: Doctor['status'];
};

const emptyForm: FormState = {
  full_name: '',
  specialty: '',
  email: '',
  phone: '',
  department_id: '',
  status: 'available',
};

export function Doctors() {
  const toast = useToast();
  const [doctors, setDoctors] = useState<Doctor[] | null>(null);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Doctor | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([fetchDoctors(), fetchDepartments()])
      .then(([docs, depts]) => {
        setDoctors(docs);
        setDepartments(depts);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load doctors'));
  }, []);

  const filtered = useMemo(() => {
    if (!doctors) return [];
    const q = query.trim().toLowerCase();
    if (!q) return doctors;
    return doctors.filter(
      (d) =>
        d.full_name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q) ||
        (d.departments?.name ?? '').toLowerCase().includes(q),
    );
  }, [doctors, query]);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(d: Doctor) {
    setEditing(d);
    setForm({
      full_name: d.full_name,
      specialty: d.specialty,
      email: d.email ?? '',
      phone: d.phone ?? '',
      department_id: d.department_id ?? '',
      status: d.status,
    });
    setModalOpen(true);
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.full_name.trim() || !form.specialty.trim()) return;
    setSaving(true);
    try {
      await saveDoctor({
        id: editing?.id,
        full_name: form.full_name.trim(),
        specialty: form.specialty.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        department_id: form.department_id || null,
        status: form.status,
      });
      setModalOpen(false);
      toast(editing ? 'Doctor updated.' : 'Doctor added to the team.');
      setDoctors(await fetchDoctors());
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not save doctor', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function onConfirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteDoctor(toDelete.id);
      toast('Doctor removed from the roster.');
      setToDelete(null);
      setDoctors(await fetchDoctors());
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Could not remove doctor', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="animate-fade-up space-y-6">
      <PageHeader
        eyebrow="Our care team"
        title="Doctors"
        description="The specialists and physicians who make Mercy General what it is."
        action={
          <button className="btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add doctor
          </button>
        }
      />

      <div className="relative max-w-md">
        <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          className="input pl-10"
          placeholder="Search by name, specialty or department"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {error && <EmptyState icon={<Stethoscope size={24} />} title="Could not load doctors" message={error} />}
      {!error && !doctors && <SkeletonRows rows={5} cols={4} />}

      {doctors && filtered.length === 0 && (
        <EmptyState
          icon={<Stethoscope size={24} />}
          title={query ? 'No matches found' : 'No doctors yet'}
          message={query ? 'Try a different search.' : 'Add your first doctor to build the roster.'}
          action={
            !query ? (
              <button className="btn-primary" onClick={openAdd}>
                <Plus size={16} /> Add doctor
              </button>
            ) : undefined
          }
        />
      )}

      {doctors && filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((d) => (
            <div
              key={d.id}
              className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar name={d.full_name} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate font-display text-lg font-semibold text-ink">{d.full_name}</p>
                    <p className="text-xs font-bold uppercase tracking-wide text-brand-600">{d.specialty}</p>
                  </div>
                </div>
                <Badge className={doctorStatusStyles[d.status] ?? ''}>{label(d.status)}</Badge>
              </div>
              <div className="mt-4 space-y-1 text-sm text-stone-500">
                <p className="truncate">{d.departments?.name ?? 'Unassigned department'}</p>
                <p className="truncate">{d.phone ?? 'No phone'}</p>
                <p className="truncate">{d.email ?? 'No email'}</p>
              </div>
              <div className="mt-4 flex justify-end gap-1 border-t border-stone-100 pt-3">
                <button
                  onClick={() => openEdit(d)}
                  className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-brand-700"
                  aria-label={`Edit ${d.full_name}`}
                >
                  <Pencil size={16} />
                </button>
                <button
                  onClick={() => setToDelete(d)}
                  className="rounded-lg p-2 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Remove ${d.full_name}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit doctor' : 'New doctor'}
        subtitle={editing ? `Updating ${editing.full_name}'s profile` : 'Welcome a physician to the team'}
      >
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="d-name">Full name</label>
              <input
                id="d-name"
                className="input"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Dr. Jane Doe"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="d-spec">Specialty</label>
              <input
                id="d-spec"
                className="input"
                value={form.specialty}
                onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                placeholder="Cardiologist"
                required
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="d-dept">Department</label>
              <select
                id="d-dept"
                className="input"
                value={form.department_id}
                onChange={(e) => setForm({ ...form, department_id: e.target.value })}
              >
                <option value="">Unassigned</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="d-status">Status</label>
              <select
                id="d-status"
                className="input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as Doctor['status'] })}
              >
                <option value="available">Available</option>
                <option value="on-leave">On leave</option>
                <option value="off-duty">Off duty</option>
              </select>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="d-phone">Phone</label>
              <input
                id="d-phone"
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 555 0000"
              />
            </div>
            <div>
              <label className="label" htmlFor="d-email">Email</label>
              <input
                id="d-email"
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="dr@mercygeneral.org"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Add doctor'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title={`Remove ${toDelete?.full_name ?? ''}?`}
        message="Their appointments will also be removed. This cannot be undone."
        onConfirm={onConfirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleting}
      />
    </div>
  );
}
