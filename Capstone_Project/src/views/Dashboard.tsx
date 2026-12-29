import { ReactNode, useEffect, useState } from 'react';
import { Activity, CalendarClock, FileText, Stethoscope, Users } from 'lucide-react';
import type { ViewKey } from '@/components/Layout';
import { fetchDashboard } from '@/lib/api';
import type { DashboardStats } from '@/lib/api';
import { fmtDate, label, patientStatusStyles } from '@/lib/format';
import { Avatar, Badge, EmptyState, SkeletonRows } from '@/components/ui';

function StatCard({
  icon,
  label: statLabel,
  value,
  hint,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number | string;
  hint: string;
  tone: string;
}) {
  return (
    <div className="card p-5 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
        {icon}
      </div>
      <p className="font-display text-3xl font-semibold text-ink">{value}</p>
      <p className="mt-0.5 text-sm font-bold text-ink">{statLabel}</p>
      <p className="mt-0.5 text-xs text-stone-400">{hint}</p>
    </div>
  );
}

export function Dashboard({ onNavigate }: { onNavigate: (v: ViewKey) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboard()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <EmptyState
        icon={<AlertTriangleIcon />}
        title="Something went wrong"
        message={error}
      />
    );
  }

  if (!stats) {
    return (
      <div className="space-y-6">
        <div className="h-40 animate-pulse rounded-3xl bg-white/70" />
        <SkeletonRows rows={4} cols={3} />
      </div>
    );
  }

  const admitted = stats.patients.filter((p) => p.status === 'admitted').length;
  const critical = stats.patients.filter((p) => p.status === 'critical').length;

  return (
    <div className="animate-fade-up space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-brand-800 px-6 py-10 text-white shadow-lift sm:px-10 sm:py-14">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-700/60" />
        <div className="absolute -bottom-20 right-24 h-48 w-48 rounded-full bg-brand-600/40" />
        <div className="relative max-w-xl">
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand-200">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">
            Good day. Here is how your hospital is doing.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-100">
            {stats.todaysAppointments} appointments waiting today, {admitted} patients currently
            admitted, and {stats.doctorsOnDuty} doctors ready to see them.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => onNavigate('appointments')}
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-800 shadow-soft transition hover:bg-brand-50 active:scale-[0.98]"
            >
              View today&apos;s schedule
            </button>
            <button
              onClick={() => onNavigate('patients')}
              className="rounded-xl bg-brand-600/40 px-4 py-2.5 text-sm font-bold text-white ring-1 ring-brand-400/60 transition hover:bg-brand-600/60 active:scale-[0.98]"
            >
              Open patient list
            </button>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Users size={20} />}
          label="Patients"
          value={stats.patients.length}
          hint={`${admitted} admitted · ${critical} critical`}
          tone="bg-brand-50 text-brand-700"
        />
        <StatCard
          icon={<CalendarClock size={20} />}
          label="Appointments today"
          value={stats.todaysAppointments}
          hint="Scheduled from now onward"
          tone="bg-sky-50 text-sky-700"
        />
        <StatCard
          icon={<Stethoscope size={20} />}
          label="Doctors on duty"
          value={stats.doctorsOnDuty}
          hint="Currently available"
          tone="bg-amber-50 text-amber-700"
        />
        <StatCard
          icon={<FileText size={20} />}
          label="Recent records"
          value={stats.records.length}
          hint="Latest visit notes"
          tone="bg-rose-50 text-rose-700"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">Recently admitted</h2>
            <button
              onClick={() => onNavigate('patients')}
              className="text-sm font-bold text-brand-700 hover:underline"
            >
              See all
            </button>
          </div>
          <div className="card divide-y divide-stone-100">
            {stats.patients.slice(0, 4).map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-5 py-3.5">
                <Avatar name={p.full_name} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">{p.full_name}</p>
                  <p className="text-xs text-stone-400">{p.blood_group ?? '—'} · {p.phone ?? 'no phone'}</p>
                </div>
                <Badge className={patientStatusStyles[p.status] ?? 'bg-stone-100 text-stone-600 ring-stone-200'}>
                  {label(p.status)}
                </Badge>
              </div>
            ))}
            {stats.patients.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-stone-400">No patients yet.</p>
            )}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">Latest visit notes</h2>
            <button
              onClick={() => onNavigate('records')}
              className="text-sm font-bold text-brand-700 hover:underline"
            >
              See all
            </button>
          </div>
          <div className="card divide-y divide-stone-100">
            {stats.records.map((r) => (
              <div key={r.id} className="px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-bold text-ink">{r.patients?.full_name ?? 'Patient'}</p>
                  <span className="shrink-0 text-xs font-semibold text-stone-400">{fmtDate(r.visit_date)}</span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-sm text-stone-500">{r.diagnosis}</p>
              </div>
            ))}
            {stats.records.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-stone-400">No records yet.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

function AlertTriangleIcon() {
  return <Activity size={24} />;
}
