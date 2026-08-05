// edu-flow-web/components/TestCard.tsx
'use client';

import Link from 'next/link';
import {
  EyeIcon,
  PlayIcon,
  TrashIcon,
  CalendarIcon,
  ClockIcon,
  DocumentTextIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

interface TestCardProps {
  test: {
    id: string;
    scheduledAt: string;
    courseId: string;
    groupId: string;
    course?: { id: string; name: string };
    group?: { id: string; name: string };
    _count?: { questions: number; attempts: number };
  };
  onDelete?: (id: string) => void;
  showActions?: boolean;
}

export default function TestCard({ test, onDelete, showActions = true }: TestCardProps) {
  const date = new Date(test.scheduledAt);
  const now = new Date();
  const isPast = date < now;
  const isToday = date.toDateString() === now.toDateString();

  const statusColor = isPast ? '#00ff88' : isToday ? '#00d4ff' : '#a78bfa';
  const statusLabel = isPast ? "O'tgan" : isToday ? 'Bugun' : 'Rejalashtirilgan';
  const statusBg = isPast ? 'rgba(0,255,136,0.06)' : isToday ? 'rgba(0,212,255,0.06)' : 'rgba(167,139,250,0.06)';
  const statusBorder = isPast ? 'rgba(0,255,136,0.12)' : isToday ? 'rgba(0,212,255,0.12)' : 'rgba(167,139,250,0.12)';

  return (
    <div className="group relative overflow-hidden rounded-2xl bg-[rgba(10,14,24,0.6)] backdrop-blur-[16px] border border-[rgba(0,212,255,0.04)] p-5 transition-all duration-300 hover:border-[rgba(0,212,255,0.12)] hover:-translate-y-1.5 hover:shadow-[0_16px_48px_rgba(0,0,0,0.4),0_0_60px_rgba(0,212,255,0.02)]">
      {/* Glow line */}
      <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-cyan-500/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Glow orb */}
      <div className="absolute -top-8 -right-8 size-20 rounded-full bg-gradient-to-br from-cyan-500/5 to-purple-500/5 blur-2xl transition-all duration-500 group-hover:scale-150 group-hover:from-cyan-500/10 group-hover:to-purple-500/10" />

      <div className="relative z-10">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider"
            style={{
              background: statusBg,
              border: `1px solid ${statusBorder}`,
              color: statusColor,
              boxShadow: `0 0 20px ${statusColor}05`,
            }}
          >
            <span
              className="size-1.5 rounded-full"
              style={{ background: statusColor, boxShadow: `0 0 8px ${statusColor}` }}
            />
            {statusLabel}
          </span>
          <span className="text-xs text-gray-500 font-mono">
            {date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' })}
          </span>
        </div>

        {/* Course & Group */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {test.course && (
            <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              {test.course.name}
            </span>
          )}
          {test.group && (
            <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
              {test.group.name}
            </span>
          )}
        </div>

        {/* Date & Time */}
        <div className="mb-4 flex items-center gap-4 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <CalendarIcon className="size-3.5 text-cyan-400/60" />
            {date.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          <span className="flex items-center gap-1">
            <ClockIcon className="size-3.5 text-purple-400/60" />
            {date.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Stats */}
        <div className="mb-4 flex items-center gap-5 text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <DocumentTextIcon className="size-4 text-cyan-400" />
            {test._count?.questions || 0} savol
          </span>
          <span className="flex items-center gap-1.5">
            <UserGroupIcon className="size-4 text-purple-400" />
            {test._count?.attempts || 0} urinish
          </span>
        </div>

        {/* Actions */}
        {showActions && (
          <div className="flex items-center gap-2 pt-3 border-t border-gray-800/50">
            <Link
              href={`/dashboard/tests/${test.id}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: 'rgba(0,212,255,0.04)',
                border: '1px solid rgba(0,212,255,0.06)',
                color: '#00d4ff',
              }}
            >
              <EyeIcon className="size-3.5" />
              Ko'rish
            </Link>
            <Link
              href={`/dashboard/tests/${test.id}/attempt`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: 'linear-gradient(135deg, rgba(0,212,255,0.08), rgba(0,153,204,0.08))',
                border: '1px solid rgba(0,212,255,0.06)',
                color: '#e8f0ff',
                boxShadow: '0 0 20px rgba(0,212,255,0.02)',
              }}
            >
              <PlayIcon className="size-3.5" />
              Boshlash
            </Link>
            {onDelete && (
              <button
                onClick={() => onDelete(test.id)}
                className="inline-flex size-9 items-center justify-center rounded-xl border border-red-500/10 text-red-400 transition-all duration-200 hover:bg-red-500/5 hover:border-red-500/20 hover:scale-105"
              >
                <TrashIcon className="size-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}