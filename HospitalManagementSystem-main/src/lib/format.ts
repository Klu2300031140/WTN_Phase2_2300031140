export function ageFrom(dob: string | null | undefined): string {
  if (!dob) return '—';
  const d = new Date(dob);
  if (isNaN(d.getTime())) return '—';
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return `${age} yrs`;
}

export function fmtDate(value: string | null | undefined): string {
  if (!value) return '—';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function fmtDateShort(value: string): string {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function fmtTime(value: string): string {
  return new Date(value).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function fmtDateTimeLocal(value: string): string {
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function initials(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
}

const avatarPalette = [
  'bg-brand-100 text-brand-800',
  'bg-amber-100 text-amber-800',
  'bg-rose-100 text-rose-800',
  'bg-sky-100 text-sky-800',
  'bg-lime-100 text-lime-800',
  'bg-orange-100 text-orange-800',
];

export function avatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return avatarPalette[Math.abs(hash) % avatarPalette.length]!;
}

export const patientStatusStyles: Record<string, string> = {
  admitted: 'bg-sky-100 text-sky-800 ring-sky-200',
  discharged: 'bg-stone-100 text-stone-600 ring-stone-200',
  outpatient: 'bg-brand-50 text-brand-800 ring-brand-200',
  critical: 'bg-rose-100 text-rose-800 ring-rose-200',
};

export const doctorStatusStyles: Record<string, string> = {
  available: 'bg-brand-50 text-brand-800 ring-brand-200',
  'on-leave': 'bg-amber-100 text-amber-800 ring-amber-200',
  'off-duty': 'bg-stone-100 text-stone-600 ring-stone-200',
};

export const appointmentStatusStyles: Record<string, string> = {
  scheduled: 'bg-sky-100 text-sky-800 ring-sky-200',
  completed: 'bg-brand-50 text-brand-800 ring-brand-200',
  cancelled: 'bg-stone-100 text-stone-500 ring-stone-200',
};

export function label(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
