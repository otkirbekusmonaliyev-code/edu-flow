'use client';

import { useEffect, useMemo, useState } from 'react';

import { useAuthStore } from '@/store/auth.store';
import RoleGuard from '@/components/auth/role-guard';

import { testService, type TestQuestion } from '@/services/test.service';

import TestPlayModal, { type TestPlayAnswer } from '@/components/tests/TestPlayModal';

type TestItem = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  authorId: string;
};

const seed: TestItem[] = [
  {
    id: '1',
    title: 'Algebra — 10 ta savol',
    description: 'Tezkor test: asosiy amallar va tenglamalar.',
    createdAt: '2026-06-20',
    authorId: 'teacher_1',
  },
  {
    id: '2',
    title: 'Biology — hujayra testi',
    description: 'Hujayra tuzilishi bo‘yicha test.',
    createdAt: '2026-06-21',
    authorId: 'teacher_2',
  },
];

export default function TestsPage() {
  const user = useAuthStore((s) => s.user);

  const [items, setItems] = useState<TestItem[]>([]);
  const [q, setQ] = useState('');

  // Attempt flow state
  const [playOpen, setPlayOpen] = useState(false);
  const [loadingAttempt, setLoadingAttempt] = useState(false);
  const [attemptError, setAttemptError] = useState<string | null>(null);

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<TestQuestion[]>([]);

  // Demo: keep old UI behavior for list; attempt is real.
  useEffect(() => {
    setItems(seed);
  }, []);

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase();
    if (!qq) return items;
    return items.filter((t) => {
      return (t.title + ' ' + t.description).toLowerCase().includes(qq);
    });
  }, [items, q]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="glow-text-blue" style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>
          Tests
        </h1>
        <p style={{ color: 'var(--foreground-dim)', fontSize: 14, marginTop: 4 }}>
          Teacherlar testlarni joylaydi. Super_admin esa hammasini ko‘radi.
        </p>
      </div>

      <div
        className="glass-card"
        style={{ padding: 16, display: 'flex', gap: 12, alignItems: 'center' }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Qidirish..."
          className="w-full p-2 rounded"
          style={{
            border: '1px solid var(--border-subtle)',
            background: 'rgba(255,255,255,0.03)',
            color: 'var(--foreground)',
            outline: 'none',
          }}
        />

        {user?.role === 'TEACHER' && (
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: '#22d3ee',
              background: 'rgba(34, 211, 238, 0.08)',
              padding: '8px 12px',
              borderRadius: 999,
              whiteSpace: 'nowrap',
            }}
          >
            O‘zingiz joylagan testlar ko‘rinadi
          </div>
        )}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => {
          const isTeacherOwn = user?.role === 'TEACHER' && user?.id === t.authorId;

          const shouldShow =
            user?.role === 'SUPER_ADMIN' ||
            user?.role === 'ADMIN' ||
            user?.role === 'ACCOUNTANT' ||
            user?.role === 'TEACHER'
              ? user?.role === 'TEACHER'
                ? isTeacherOwn
                : true
              : false;

          if (!shouldShow) return null;

          return (
            <div
              key={t.id}
              className="glass-card"
              style={{
                padding: 16,
                borderColor: 'rgba(59,130,246,0.18)',
                transition: 'transform 180ms ease, box-shadow 180ms ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 14px 40px rgba(59,130,246,0.18)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>{t.title}</h2>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: 'rgba(255,255,255,0.85)',
                    background: 'rgba(59,130,246,0.12)',
                    border: '1px solid rgba(59,130,246,0.25)',
                    padding: '4px 10px',
                    borderRadius: 999,
                    height: 'fit-content',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {t.createdAt}
                </span>
              </div>

              <p
                style={{
                  marginTop: 10,
                  color: 'var(--foreground-dim)',
                  fontSize: 13,
                  lineHeight: 1.35,
                }}
              >
                {t.description}
              </p>

              <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
                <button
                  className="btn-primary"
                  disabled={!user || loadingAttempt}
                  style={{
                    flex: 1,
                    height: 40,
                    borderRadius: 12,
                    cursor: user && !loadingAttempt ? 'pointer' : 'not-allowed',
                    border: 'none',
                    background: 'linear-gradient(145deg, #3b82f6, #1d4ed8)',
                    color: '#fff',
                    fontWeight: 900,
                    boxShadow: '0 10px 30px rgba(59,130,246,0.22)',
                    transition: 'transform 140ms ease, box-shadow 140ms ease',
                    opacity: user ? 1 : 0.7,
                  }}
                  onMouseEnter={(e) => {
                    if (!user || loadingAttempt) return;
                    e.currentTarget.style.transform = 'translateY(-1px)';
                    e.currentTarget.style.boxShadow = '0 16px 45px rgba(59,130,246,0.28)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 10px 30px rgba(59,130,246,0.22)';
                  }}
                  onClick={async () => {
                    if (!user) return;

                    setLoadingAttempt(true);
                    setAttemptError(null);
                    setAttemptId(null);
                    setQuestions([]);

                    try {
                      // Backend logic:
                      // - STUDENT: studentId = user.id
                      // - others: studentId passed in body is optional
                      const attempt = await testService.startAttempt(t.id, user.id);
                      setAttemptId(attempt.id);

                      const payload = await testService.getAttemptQuestions(attempt.id);
                      setQuestions(payload.questions);

                      setPlayOpen(true);
                    } catch (e: any) {
                      setAttemptError(
                        e?.response?.data?.message ?? e?.message ?? 'Attempt start/Load error',
                      );
                    } finally {
                      setLoadingAttempt(false);
                    }
                  }}
                >
                  {loadingAttempt ? 'Loading...' : 'Start'}
                </button>

                <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                  <button
                    className="btn-danger"
                    style={{
                      width: 44,
                      height: 36,
                      borderRadius: 10,
                      cursor: 'pointer',
                      border: '1px solid rgba(239,68,68,0.3)',
                      background: 'rgba(239,68,68,0.08)',
                      color: '#f87171',
                      fontWeight: 900,
                    }}
                    onClick={() => {
                      setItems((prev) => prev.filter((x) => x.id !== t.id));
                    }}
                    title="Super_admin uchun: o‘chirish"
                  >
                    ×
                  </button>
                </RoleGuard>
              </div>
            </div>
          );
        })}
      </div>

      <TestPlayModal
        open={playOpen}
        onClose={() => setPlayOpen(false)}
        questions={questions}
        attemptId={attemptId}
        loading={loadingAttempt}
        error={attemptError}
        onSubmit={async (activeAttemptId, answers: TestPlayAnswer[]) => {
          const result = await testService.submitAttempt(activeAttemptId, answers);
          setPlayOpen(false);
          return result;
        }}
      />

      <div className="glass-card" style={{ padding: 16, color: 'var(--foreground-dim)', fontSize: 13 }}>
        Eslatma: Testlar ro‘yxati demo. Start bosilganda real attempts endpoints ishlaydi.
      </div>
    </div>
  );
}

