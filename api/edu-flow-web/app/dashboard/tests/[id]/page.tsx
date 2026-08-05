// edu-flow-web/app/dashboard/tests/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import {
  ArrowLeftIcon,
  TrashIcon,
  PlayIcon,
  DocumentTextIcon,
  UserGroupIcon,
  ChartBarIcon,
  CheckCircleIcon,
  XCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
  CalendarIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';

const API = 'http://localhost:3000/api';

function token() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

function headers() {
  const t = token();
  return {
    'Content-Type': 'application/json',
    ...(t ? { Authorization: `Bearer ${t}` } : {}),
  };
}

async function apiGet(path: string) {
  const res = await fetch(`${API}${path}`, { headers: headers() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

async function apiDelete(path: string) {
  const res = await fetch(`${API}${path}`, {
    method: 'DELETE',
    headers: headers(),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

interface Option {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Question {
  id: string;
  text: string;
  options: Option[];
}

interface Attempt {
  id: string;
  studentId: string;
  score: number;
  startedAt: string;
  finishedAt?: string;
  student?: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

interface TestDetail {
  id: string;
  scheduledAt: string;
  course?: { id: string; name: string };
  group?: { id: string; name: string };
  questions: Question[];
  attempts: Attempt[];
  _count?: { questions: number; attempts: number };
}

export default function TestDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const user = useAuthStore((s) => s.user);
  const canDelete =
    user?.role === 'TEACHER' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'ADMIN';

  const [test, setTest] = useState<TestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedQ, setExpandedQ] = useState<string | null>(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    apiGet(`/tests/${id}`)
      .then((d) => setTest(d))
      .catch(() => setTest(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await apiDelete(`/tests/${id}`);
      router.push('/dashboard/tests');
    } catch {
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_30px_rgba(0,245,255,0.2)]" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin animation-delay-150" />
            </div>
          </div>
          <p className="text-gray-400 text-sm font-mono animate-pulse">
            Test ma'lumotlari yuklanmoqda...
          </p>
        </div>
      </div>
    );
  }

  if (!test) {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-gray-800/30 border border-gray-700/50 flex items-center justify-center mb-4">
            <DocumentTextIcon className="w-10 h-10 text-gray-600" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Test topilmadi</h2>
          <p className="text-gray-400 text-sm">Bunday test mavjud emas yoki o'chirilgan</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-6 py-2.5 rounded-xl border border-gray-700/50 text-gray-400 hover:text-white hover:bg-gray-800/30 transition-all"
          >
            Ortga qaytish
          </button>
        </div>
      </div>
    );
  }

  const date = new Date(test.scheduledAt);
  const qCount = test.questions?.length || 0;
  const aCount = test.attempts?.length || 0;
  const avgScore =
    aCount > 0
      ? (test.attempts.reduce((s, a) => s + a.score, 0) / aCount).toFixed(1)
      : '—';
  const isPast = date < new Date();
  const isToday = date.toDateString() === new Date().toDateString();
  const statusColor = isPast ? '#00ff88' : isToday ? '#00d4ff' : '#a78bfa';
  const statusLabel = isPast ? "O'tgan" : isToday ? 'Bugun' : 'Kutilmoqda';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#060b14] via-[#0a0f1f] to-[#060b14] p-6">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(0,212,255,0.02); }
          50% { box-shadow: 0 0 40px rgba(0,212,255,0.08); }
        }
        @keyframes scorePulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.02); }
        }
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .stat-card {
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 16px;
          padding: 20px 24px;
          backdrop-filter: blur(12px);
          text-align: center;
          transition: all 0.3s ease;
        }
        .stat-card:hover {
          border-color: rgba(0,212,255,0.08);
          transform: translateY(-2px);
          box-shadow: 0 0 40px rgba(0,212,255,0.02);
        }
        .stat-value {
          font-size: 28px;
          font-weight: 800;
          font-family: 'JetBrains Mono', monospace;
          line-height: 1.1;
        }
        .stat-label {
          font-size: 10px;
          color: #5a6a80;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-top: 4px;
          font-weight: 600;
        }
        .q-card {
          background: rgba(10,14,24,0.4);
          border: 1px solid rgba(0,212,255,0.03);
          border-radius: 14px;
          padding: 16px 20px;
          margin-bottom: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .q-card:hover {
          border-color: rgba(0,212,255,0.08);
          background: rgba(10,14,24,0.6);
          box-shadow: 0 0 30px rgba(0,212,255,0.02);
        }
        .q-card.expanded {
          border-color: rgba(0,212,255,0.12);
          background: rgba(10,14,24,0.6);
          box-shadow: 0 0 40px rgba(0,212,255,0.03);
        }
        .option-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 10px;
          margin: 4px 0;
          font-size: 13px;
          transition: all 0.2s ease;
        }
        .option-item.correct {
          background: rgba(0,255,136,0.04);
          border: 1px solid rgba(0,255,136,0.08);
          color: #00ff88;
        }
        .option-item:not(.correct) {
          color: #8892b0;
        }
        .attempt-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.02);
          transition: background 0.2s ease;
          border-radius: 10px;
        }
        .attempt-row:hover {
          background: rgba(0,212,255,0.02);
        }
        .attempt-row:last-child {
          border-bottom: none;
        }
        .btn-neon {
          padding: 10px 20px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .btn-neon:hover {
          transform: translateY(-2px);
        }
        .btn-neon:active {
          transform: scale(0.97);
        }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(6,11,20,0.8);
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 100;
          animation: fadeUp 0.3s ease;
        }
        .modal-box {
          background: rgba(10,14,24,0.9);
          border: 1px solid rgba(255,60,120,0.15);
          border-radius: 24px;
          padding: 32px;
          max-width: 420px;
          width: 90%;
          backdrop-filter: blur(24px);
          box-shadow: 0 32px 80px rgba(0,0,0,0.6), 0 0 60px rgba(255,60,120,0.03);
          animation: fadeUp 0.3s ease;
        }
        .modal-icon {
          width: 56px;
          height: 56px;
          border-radius: 16px;
          background: rgba(255,60,120,0.08);
          border: 1px solid rgba(255,60,120,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 16px;
        }
        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          border: 1px solid rgba(0,212,255,0.1);
          background: rgba(0,212,255,0.04);
          color: #00d4ff;
          flex-shrink: 0;
        }
      `}</style>

      {/* HEADER */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6 anim">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <span className="text-cyan-400 font-mono text-xl">#</span>
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Test detallari
              </span>
            </h1>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{
                background: `${statusColor}10`,
                border: `1px solid ${statusColor}20`,
                color: statusColor,
                boxShadow: `0 0 20px ${statusColor}10`,
              }}
            >
              {statusLabel}
            </span>
          </div>
          <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
            <span className="flex items-center gap-1.5">
              <CalendarIcon className="w-4 h-4 text-cyan-400" />
              {date.toLocaleDateString('uz-UZ', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <span className="flex items-center gap-1.5">
              <ClockIcon className="w-4 h-4 text-purple-400" />
              {date.toLocaleTimeString('uz-UZ', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
            {test.course && (
              <span className="flex items-center gap-1.5">
                <AcademicCapIcon className="w-4 h-4 text-pink-400" />
                {test.course.name}
              </span>
            )}
            {test.group && (
              <span className="flex items-center gap-1.5">
                <UserGroupIcon className="w-4 h-4 text-blue-400" />
                {test.group.name}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="btn-neon"
            style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.04)',
              color: '#8892b0',
            }}
            onClick={() => router.back()}
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Ortga
          </button>
          {canDelete && (
            <button
              className="btn-neon"
              style={{
                background: 'rgba(255,60,120,0.04)',
                border: '1px solid rgba(255,60,120,0.08)',
                color: '#ff3c78',
              }}
              onClick={() => setShowDelete(true)}
            >
              <TrashIcon className="w-4 h-4" />
              O'chirish
            </button>
          )}
          <button
            className="btn-neon"
            style={{
              background: 'linear-gradient(135deg, rgba(0,212,255,0.12), rgba(0,153,204,0.12))',
              border: '1px solid rgba(0,212,255,0.08)',
              color: '#e8f0ff',
              boxShadow: '0 0 30px rgba(0,212,255,0.03)',
            }}
            onClick={() => router.push(`/dashboard/tests/${id}/attempt`)}
          >
            <PlayIcon className="w-4 h-4" />
            Testni boshlash
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="stat-card anim" style={{ animationDelay: '0ms' }}>
          <div className="stat-value" style={{ color: '#a78bfa' }}>{qCount}</div>
          <div className="stat-label">Savollar</div>
        </div>
        <div className="stat-card anim" style={{ animationDelay: '80ms' }}>
          <div className="stat-value" style={{ color: '#00d4ff' }}>{aCount}</div>
          <div className="stat-label">Urinishlar</div>
        </div>
        <div className="stat-card anim" style={{ animationDelay: '160ms' }}>
          <div className="stat-value" style={{ color: '#00ff88' }}>{avgScore}</div>
          <div className="stat-label">O'rtacha ball</div>
        </div>
        <div className="stat-card anim" style={{ animationDelay: '240ms' }}>
          <div className="stat-value" style={{ color: '#ffb84d' }}>
            {aCount > 0 ? `${Math.round((test.attempts.reduce((s, a) => s + a.score, 0) / aCount / qCount) * 100)}%` : '—'}
          </div>
          <div className="stat-label">O'rtacha foiz</div>
        </div>
      </div>

      {/* QUESTIONS */}
      <div className="bg-[rgba(10,14,24,0.5)] backdrop-blur-[16px] border border-[rgba(0,212,255,0.03)] rounded-xl p-5 mb-6 anim" style={{ animationDelay: '200ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
            <DocumentTextIcon className="w-5 h-5 text-purple-400" />
            Savollar ({qCount} ta)
          </h2>
          <span className="text-xs text-gray-500">
            Kengaytirish uchun bosing
          </span>
        </div>

        {(!test.questions || test.questions.length === 0) ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            Savollar mavjud emas
          </div>
        ) : (
          test.questions.map((q, qi) => {
            const isExpanded = expandedQ === q.id;
            return (
              <div
                key={q.id}
                className={`q-card ${isExpanded ? 'expanded' : ''}`}
                onClick={() => setExpandedQ(isExpanded ? null : q.id)}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{
                      background: 'rgba(167,139,250,0.06)',
                      border: '1px solid rgba(167,139,250,0.1)',
                      color: '#a78bfa',
                    }}
                  >
                    {qi + 1}
                  </span>
                  <span className="text-sm font-medium text-gray-200 flex-1 line-clamp-1">
                    {q.text}
                  </span>
                  {isExpanded ? (
                    <ChevronUpIcon className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  ) : (
                    <ChevronDownIcon className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  )}
                </div>

                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-gray-800/50 space-y-1">
                    {q.options.map((o, oi) => (
                      <div
                        key={o.id}
                        className={`option-item ${o.isCorrect ? 'correct' : ''}`}
                      >
                        <span
                          className="w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                          style={{
                            borderColor: o.isCorrect ? '#00ff88' : 'rgba(255,255,255,0.06)',
                            background: o.isCorrect ? 'rgba(0,255,136,0.06)' : 'transparent',
                            color: o.isCorrect ? '#00ff88' : '#5a6a80',
                          }}
                        >
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span className="text-sm">{o.text}</span>
                        {o.isCorrect && (
                          <span className="ml-auto text-[10px] font-semibold text-green-400 flex items-center gap-1">
                            <CheckCircleIcon className="w-3.5 h-3.5" />
                            To'g'ri javob
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ATTEMPTS */}
      <div className="bg-[rgba(10,14,24,0.5)] backdrop-blur-[16px] border border-[rgba(0,212,255,0.03)] rounded-xl p-5 anim" style={{ animationDelay: '250ms' }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
            <UserGroupIcon className="w-5 h-5 text-cyan-400" />
            Urinishlar ({aCount} ta)
          </h2>
        </div>

        {(!test.attempts || test.attempts.length === 0) ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            Hali urinishlar yo'q
          </div>
        ) : (
          test.attempts.map((a) => {
            const scorePct = qCount > 0 ? Math.round((a.score / qCount) * 100) : 0;
            const scoreColor = scorePct >= 80 ? '#00ff88' : scorePct >= 50 ? '#ffb84d' : '#ff3c78';
            const scoreBg = scorePct >= 80 ? 'rgba(0,255,136,0.04)' : scorePct >= 50 ? 'rgba(255,184,77,0.04)' : 'rgba(255,60,120,0.04)';
            const scoreBorder = scorePct >= 80 ? 'rgba(0,255,136,0.12)' : scorePct >= 50 ? 'rgba(255,184,77,0.12)' : 'rgba(255,60,120,0.12)';

            return (
              <div key={a.id} className="attempt-row">
                <div className="flex items-center gap-3">
                  <div className="avatar">
                    {a.student?.firstName?.[0]}{a.student?.lastName?.[0]}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-200">
                      {a.student?.firstName} {a.student?.lastName}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-2">
                      <span>
                        {new Date(a.startedAt).toLocaleDateString('uz-UZ', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {a.finishedAt ? (
                        <span className="text-green-400/60 flex items-center gap-1">
                          <CheckCircleIcon className="w-3 h-3" />
                          Yakunlangan
                        </span>
                      ) : (
                        <span className="text-yellow-400/60 flex items-center gap-1">
                          <ClockIcon className="w-3 h-3" />
                          Davom etyapti
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-20 h-1.5 bg-gray-800/50 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        width: `${scorePct}%`,
                        background: `linear-gradient(90deg, ${scoreColor}44, ${scoreColor})`,
                      }}
                    />
                  </div>
                  <span
                    className="px-3 py-1 rounded-full text-sm font-bold font-mono"
                    style={{
                      background: scoreBg,
                      border: `1px solid ${scoreBorder}`,
                      color: scoreColor,
                    }}
                  >
                    {a.score?.toFixed(0)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DELETE MODAL */}
      {showDelete && (
        <div className="modal-overlay" onClick={() => setShowDelete(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">
              <TrashIcon className="w-7 h-7 text-red-400" />
            </div>
            <h3 className="text-xl font-bold text-white text-center mb-2">
              Testni o'chirish
            </h3>
            <p className="text-gray-400 text-center text-sm mb-6">
              Rostdan ham bu testni o'chirmoqchimisiz? Bu amalni qaytarib bo'lmaydi.
            </p>
            <div className="flex items-center gap-3">
              <button
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700/50 text-gray-400 hover:text-white hover:bg-gray-800/50 transition-all font-medium"
                onClick={() => setShowDelete(false)}
              >
                Bekor qilish
              </button>
              <button
                className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 text-white font-medium transition-all hover:shadow-[0_0_30px_rgba(255,60,120,0.3)] hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    O'chirilmoqda...
                  </span>
                ) : (
                  "O'chirish"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}