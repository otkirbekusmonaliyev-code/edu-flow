'use client';

import { useEffect, useMemo, useState } from 'react';

import BaseModal from '@/components/modals/base-modal';

import type { TestQuestion } from '@/services/test.service';

export type TestPlayAnswer = {
  questionId: string;
  optionId: string;
};

export type TestPlaySubmitResult = {
  attemptId: string;
  score: number;
};

type Props = {
  open: boolean;
  onClose: () => void;
  questions: TestQuestion[];
  loading?: boolean;
  error?: string | null;

  // Attempt state
  attemptId: string | null;
  onSubmit: (
    attemptId: string,
    answers: TestPlayAnswer[],
  ) => Promise<TestPlaySubmitResult | void> | TestPlaySubmitResult | void;
};

export default function TestPlayModal({
  open,
  onClose,
  questions,
  attemptId,
  onSubmit,
  loading = false,
  error = null,
}: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({}); // questionId -> optionId
  const [submitting, setSubmitting] = useState(false);
  const [submittedScore, setSubmittedScore] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;

    setIndex(0);
    setAnswers({});
    setSubmitting(false);
    setSubmittedScore(null);
  }, [open]);

  const total = questions.length;
  const current = questions[index];

  const progressText = useMemo(() => {
    if (!total) return '0/0';
    return `${index + 1}/${total}`;
  }, [index, total]);

  const canPrev = index > 0;
  const canNext = index < total - 1;

  async function handleSubmit() {
    if (!attemptId) return;

    setSubmitting(true);
    try {
      const payload = questions.map((q) => ({
        questionId: q.id,
        optionId: answers[q.id] ?? '',
      }));

      // Backend expects optionId. If user didn't answer, we send ''.
      // (Backend currently just ignores unknown question/options; you can tighten later.)

      await onSubmit(attemptId, payload);
      // score handling is done in parent via re-render / next props
      setSubmittedScore(0);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BaseModal open={open} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <div className="font-bold" style={{ fontSize: 16 }}>
            Test
          </div>
          <div style={{ color: 'var(--foreground-dim)', fontSize: 12, marginTop: 4 }}>
            Savollar: {progressText}
          </div>
        </div>

        {error && (
          <div style={{ color: '#f87171', fontSize: 13, fontWeight: 700 }}>{error}</div>
        )}

        {loading && (
          <div style={{ color: 'var(--foreground-dim)', fontSize: 13 }}>Yuklanmoqda...</div>
        )}

        {!loading && total === 0 && (
          <div style={{ color: 'var(--foreground-dim)', fontSize: 13 }}>
            Savollar topilmadi.
          </div>
        )}

        {!loading && total > 0 && (
          <div className="glass-card" style={{ padding: 14 }}>
            <div style={{ fontSize: 14, fontWeight: 900, marginBottom: 10 }}>
              {current.text}
            </div>

            <div className="space-y-2">
              {current.options.map((opt) => {
                const selected = answers[current.id] === opt.id;
                return (
                  <label
                    key={opt.id}
                    style={{
                      display: 'flex',
                      gap: 10,
                      alignItems: 'center',
                      cursor: 'pointer',
                      padding: '10px 12px',
                      borderRadius: 12,
                      border: selected
                        ? '1px solid rgba(59,130,246,0.45)'
                        : '1px solid var(--border-subtle)',
                      background: selected ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.03)',
                    }}
                  >
                    <input
                      type="radio"
                      name={`q_${current.id}`}
                      checked={selected}
                      onChange={() => {
                        setAnswers((prev) => ({ ...prev, [current.id]: opt.id }));
                      }}
                    />
                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--foreground)' }}>
                      {opt.text}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {!loading && total > 0 && (
          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              className="btn-secondary"
              disabled={!canPrev}
              style={{
                opacity: canPrev ? 1 : 0.5,
                cursor: canPrev ? 'pointer' : 'not-allowed',
                padding: '10px 14px',
                borderRadius: 12,
              }}
              onClick={() => setIndex((v) => Math.max(0, v - 1))}
            >
              Prev
            </button>

            {index === total - 1 ? (
              <button
                className="btn-primary"
                style={{
                  padding: '10px 16px',
                  borderRadius: 12,
                  fontWeight: 900,
                  border: 'none',
                  background: 'linear-gradient(145deg, #3b82f6, #1d4ed8)',
                  color: '#fff',
                  cursor: 'pointer',
                  boxShadow: '0 10px 30px rgba(59,130,246,0.22)',
                }}
                disabled={submitting}
                onClick={handleSubmit}
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            ) : (
              <button
                className="btn-secondary"
                style={{
                  opacity: canNext ? 1 : 0.5,
                  cursor: canNext ? 'pointer' : 'not-allowed',
                  padding: '10px 14px',
                  borderRadius: 12,
                }}
                disabled={!canNext}
                onClick={() => setIndex((v) => Math.min(total - 1, v + 1))}
              >
                Next
              </button>
            )}
          </div>
        )}

        {submittedScore !== null && total > 0 && !loading && (
          <div style={{ color: 'var(--foreground-dim)', fontSize: 13 }}>
            Javoblar yuborildi.
          </div>
        )}
      </div>
    </BaseModal>
  );
}

