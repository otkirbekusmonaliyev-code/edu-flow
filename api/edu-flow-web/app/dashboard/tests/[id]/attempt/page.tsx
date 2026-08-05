// edu-flow-web/app/dashboard/tests/[id]/attempt/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import {
  ArrowLeftIcon,
  PlayIcon,
  CheckIcon,
  XMarkIcon,
  ClockIcon,
  DocumentTextIcon,
  UserGroupIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckCircleIcon,
  XCircleIcon,
  AcademicCapIcon,
  TrophyIcon,
  FireIcon,
  StarIcon,
  RocketLaunchIcon,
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

async function apiPost(path: string, body?: any) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json();
    const msg = err?.message?.message || err?.message || `HTTP ${res.status}`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : msg);
  }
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

interface StudentOption {
  id: string;
  firstName: string;
  lastName: string;
}

interface ResultQuestion extends Question {
  selectedOptionId?: string;
  isUserCorrect?: boolean;
}

export default function TestAttemptPage() {
  const router = useRouter();
  const params = useParams();
  const testId = params.id as string;
  const user = useAuthStore((s) => s.user);

  const [step, setStep] = useState<'loading' | 'select-student' | 'ready' | 'in-progress' | 'submitted'>(
    'loading'
  );
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attemptId, setAttemptId] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [error, setError] = useState('');
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [resultQuestions, setResultQuestions] = useState<ResultQuestion[]>([]);
  const [resultExpanded, setResultExpanded] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  useEffect(() => {
    if (user?.role === 'STUDENT') {
      startTest(user.id);
    } else {
      apiGet('/students?limit=200')
        .then((d) => {
          const list = Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : [];
          setStudents(list);
          setStep('select-student');
        })
        .catch(() => setStep('select-student'));
    }
  }, []);

  const startTest = async (studentId: string) => {
    setStep('loading');
    try {
      const body: any = {};
      if (user?.role !== 'STUDENT') body.studentId = studentId;
      const attempt = await apiPost(`/tests/${testId}/attempts/start`, body);
      setAttemptId(attempt.id);
      const data = await apiGet(`/tests/attempts/${attempt.id}/questions`);
      const qs = data.questions || [];
      setQuestions(qs);
      setTotalQuestions(qs.length);
      setTimeLeft(qs.length * 60);
      setStep('ready');
    } catch (e: any) {
      setError(e?.message || 'Xatolik yuz berdi');
      setStep('select-student');
    }
  };

  const beginTest = () => setStep('in-progress');

  useEffect(() => {
    if (step !== 'in-progress' || timeLeft <= 0 || submitting) return;
    const timer = setInterval(() => {
      setTimeLeft((p) => {
        if (p <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [step, timeLeft, submitting]);

  const selectAnswer = (qId: string, oId: string) => {
    setAnswers((p) => ({ ...p, [qId]: oId }));
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const arr = Object.entries(answers).map(([qId, oId]) => ({
        questionId: qId,
        optionId: oId,
      }));
      const result = await apiPost(`/tests/attempts/${attemptId}/submit`, {
        answers: arr,
      });
      setScore(result.score);
      setTotalQuestions(questions.length);

      const resQs: ResultQuestion[] = questions.map((q) => {
        const selectedId = answers[q.id] || '';
        const correctOpt = q.options.find((o) => o.isCorrect);
        return {
          ...q,
          selectedOptionId: selectedId,
          isUserCorrect: selectedId === correctOpt?.id,
        };
      });
      setResultQuestions(resQs);
      setStep('submitted');
    } catch (e: any) {
      setError(e?.message);
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const q = questions[currentQ];

  // ── LOADING ──
  if (step === 'loading') {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_30px_rgba(0,245,255,0.2)]" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 border-4 border-purple-500/30 border-t-purple-400 rounded-full animate-spin animation-delay-150" />
            </div>
          </div>
          <p className="text-gray-400 text-sm font-mono animate-pulse">Test yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  // ── STUDENT SELECT ──
  if (step === 'select-student') {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes glowPulse {
            0%, 100% { box-shadow: 0 0 20px rgba(0,212,255,0.02); }
            50% { box-shadow: 0 0 50px rgba(0,212,255,0.06); }
          }
          .anim { animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
          .student-card {
            background: rgba(10,14,24,0.6);
            border: 1px solid rgba(0,212,255,0.04);
            border-radius: 20px;
            padding: 20px 24px;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 16px;
            backdrop-filter: blur(12px);
          }
          .student-card:hover {
            border-color: rgba(0,212,255,0.12);
            transform: translateY(-3px);
            box-shadow: 0 8px 32px rgba(0,0,0,0.3);
          }
          .student-card.selected {
            border-color: rgba(0,212,255,0.2);
            background: rgba(0,212,255,0.04);
            box-shadow: 0 0 40px rgba(0,212,255,0.05);
          }
          .student-avatar {
            width: 44px;
            height: 44px;
            border-radius: 14px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            font-weight: 700;
            border: 1px solid rgba(0,212,255,0.08);
            background: rgba(0,212,255,0.04);
            color: #00d4ff;
            flex-shrink: 0;
          }
          .btn-start {
            padding: 12px 32px;
            border-radius: 16px;
            background: linear-gradient(135deg, rgba(0,212,255,0.12), rgba(0,153,204,0.12));
            border: 1px solid rgba(0,212,255,0.08);
            color: #e8f0ff;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            font-family: inherit;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .btn-start:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 0 50px rgba(0,212,255,0.05);
          }
          .btn-start:disabled {
            opacity: 0.4;
            cursor: not-allowed;
          }
        `}</style>

        <div className="flex items-center justify-between mb-6 anim">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-3">
              <span className="text-purple-400 font-mono text-xl">&gt;</span>
              <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Test ishlash
              </span>
            </h1>
            <p className="text-gray-400 text-sm mt-1">Testni qaysi talaba nomidan ishlaysiz?</p>
          </div>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 rounded-xl border border-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800/30 transition-all flex items-center gap-2 text-sm"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Ortga
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/5 border border-red-500/10 text-red-400 text-sm flex items-center gap-2">
            <XMarkIcon className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {students.map((s) => (
            <div
              key={s.id}
              className={`student-card anim ${selectedStudentId === s.id ? 'selected' : ''}`}
              style={{ animationDelay: `${students.indexOf(s) * 50}ms` }}
              onClick={() => setSelectedStudentId(s.id)}
            >
              <div className="student-avatar">
                {s.firstName?.[0]}{s.lastName?.[0]}
              </div>
              <div>
                <div className="text-sm font-medium text-gray-200">
                  {s.firstName} {s.lastName}
                </div>
                <div className="text-xs text-gray-500">Talaba</div>
              </div>
              {selectedStudentId === s.id && (
                <CheckIcon className="w-5 h-5 text-cyan-400 ml-auto" />
              )}
            </div>
          ))}
        </div>

        {students.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <UserGroupIcon className="w-12 h-12 mx-auto text-gray-600 mb-3" />
            <p>Talabalar ro'yxati mavjud emas</p>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            className="btn-start"
            disabled={!selectedStudentId}
            onClick={() => startTest(selectedStudentId)}
          >
            <PlayIcon className="w-5 h-5" />
            Testni boshlash
          </button>
        </div>
      </div>
    );
  }

  // ── READY ──
  if (step === 'ready') {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 flex items-center justify-center">
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes glowPulse {
            0%, 100% { box-shadow: 0 0 30px rgba(0,212,255,0.1); }
            50% { box-shadow: 0 0 60px rgba(0,212,255,0.2); }
          }
          .anim { animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
          .ready-card {
            background: rgba(10,14,24,0.6);
            border: 1px solid rgba(0,212,255,0.06);
            border-radius: 30px;
            padding: 48px 40px;
            max-width: 480px;
            width: 100%;
            backdrop-filter: blur(20px);
            text-align: center;
            box-shadow: 0 32px 80px rgba(0,0,0,0.4);
          }
          .ready-icon {
            width: 80px;
            height: 80px;
            border-radius: 50%;
            background: linear-gradient(135deg, rgba(0,212,255,0.12), rgba(0,153,204,0.12));
            border: 1px solid rgba(0,212,255,0.08);
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 20px;
            animation: glowPulse 3s ease-in-out infinite;
          }
          .btn-start-test {
            width: 100%;
            padding: 14px;
            border-radius: 16px;
            background: linear-gradient(135deg, #00d4ff, #0099cc);
            border: none;
            color: #060b14;
            font-size: 16px;
            font-weight: 700;
            cursor: pointer;
            font-family: inherit;
            transition: all 0.3s ease;
            box-shadow: 0 4px 24px rgba(0,212,255,0.2);
          }
          .btn-start-test:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 40px rgba(0,212,255,0.3);
          }
          .btn-start-test:active {
            transform: scale(0.97);
          }
        `}</style>

        <div className="ready-card anim">
          <div className="ready-icon">
            <RocketLaunchIcon className="w-9 h-9 text-cyan-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Testga tayyormisiz?</h2>
          <p className="text-gray-400 text-sm mb-2">
            {totalQuestions} ta savol • {totalQuestions} daqiqa vaqt
          </p>
          <p className="text-gray-500 text-xs mb-6">Har bir savol uchun 60 soniya vaqtingiz bor</p>
          <button className="btn-start-test" onClick={beginTest}>
            Testni boshlash
          </button>
        </div>
      </div>
    );
  }

  // ── IN PROGRESS ──
  if (step === 'in-progress') {
    const progress = ((currentQ + 1) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(15px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes pulse {
            0%, 100% { box-shadow: 0 0 8px rgba(0,212,255,0.2); }
            50% { box-shadow: 0 0 25px rgba(0,212,255,0.4); }
          }
          @keyframes scanLine {
            0% { top: -2px; }
            100% { top: 100%; }
          }
          .anim { animation: fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
          .scan-line-test {
            position: fixed; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent, rgba(0,212,255,0.06), transparent);
            pointer-events: none; z-index: 0;
            animation: scanLine 6s linear infinite;
          }
          .option-btn {
            width: 100%;
            padding: 16px 20px;
            border-radius: 16px;
            border: 1.5px solid rgba(255,255,255,0.04);
            cursor: pointer;
            font-size: 14px;
            text-align: left;
            transition: all 0.25s ease;
            font-family: inherit;
            background: transparent;
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 8px;
            color: #8892b0;
          }
          .option-btn:hover {
            transform: translateX(6px);
            border-color: rgba(0,212,255,0.1);
            background: rgba(0,212,255,0.02);
          }
          .option-btn.selected {
            border-color: #00d4ff;
            background: rgba(0,212,255,0.04);
            color: #e8f0ff;
            box-shadow: 0 0 30px rgba(0,212,255,0.04);
          }
          .option-letter {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            border: 2px solid rgba(255,255,255,0.06);
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 13px;
            flex-shrink: 0;
            transition: all 0.25s ease;
            color: #5a6a80;
          }
          .selected .option-letter {
            border-color: #00d4ff;
            background: rgba(0,212,255,0.08);
            color: #00d4ff;
            box-shadow: 0 0 16px rgba(0,212,255,0.08);
          }
          .progress-dot {
            width: 12px;
            height: 12px;
            border-radius: 50%;
            border: 2px solid rgba(255,255,255,0.06);
            flex-shrink: 0;
            cursor: pointer;
            transition: all 0.25s ease;
          }
          .progress-dot.answered {
            background: #00d4ff;
            border-color: #00d4ff;
            box-shadow: 0 0 10px rgba(0,212,255,0.2);
          }
          .progress-dot.current {
            border-color: #00d4ff;
            background: transparent;
            box-shadow: 0 0 16px rgba(0,212,255,0.3);
            animation: pulse 1.5s infinite;
          }
          .progress-dot.empty:hover {
            border-color: rgba(0,212,255,0.2);
          }
          .timer-danger {
            animation: pulse 1s infinite;
          }
          .question-card {
            background: rgba(10,14,24,0.5);
            backdrop-filter: blur(16px);
            border: 1px solid rgba(0,212,255,0.04);
            border-radius: 24px;
            padding: 28px;
          }
          .progress-bar-test {
            height: 4px;
            background: rgba(255,255,255,0.04);
            border-radius: 30px;
            overflow: hidden;
          }
          .progress-bar-fill {
            height: 100%;
            border-radius: 30px;
            background: linear-gradient(90deg, #00d4ff, #a78bfa);
            transition: width 0.5s ease;
          }
        `}</style>

        <div className="scan-line-test" />

        <div className="relative z-10">
          {/* Top bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-purple-400 rounded-full" />
                Savol {currentQ + 1} / {questions.length}
              </div>
              <div className="progress-bar-test w-48 mt-2">
                <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-500">
                {answeredCount}/{questions.length} javob
              </span>
              <span
                className={`px-3 py-1.5 rounded-xl text-sm font-bold font-mono flex items-center gap-1.5 ${
                  timeLeft < 60 ? 'timer-danger' : ''
                }`}
                style={{
                  background: timeLeft < 60 ? 'rgba(255,60,120,0.06)' : 'rgba(0,212,255,0.04)',
                  border: `1px solid ${
                    timeLeft < 60 ? 'rgba(255,60,120,0.12)' : 'rgba(0,212,255,0.06)'
                  }`,
                  color: timeLeft < 60 ? '#ff3c78' : '#00d4ff',
                }}
              >
                <ClockIcon className="w-4 h-4" />
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
            </div>
          </div>

          {/* Progress dots */}
          <div className="flex gap-1.5 flex-wrap mb-5">
            {questions.map((_, i) => (
              <div
                key={i}
                className={`progress-dot ${
                  answers[questions[i]?.id]
                    ? 'answered'
                    : i === currentQ
                    ? 'current'
                    : 'empty'
                }`}
                onClick={() => setCurrentQ(i)}
              />
            ))}
          </div>

          {/* Question */}
          {q && (
            <div className="question-card anim" key={currentQ}>
              <div className="text-lg font-semibold text-gray-100 mb-6 leading-relaxed">
                {q.text}
              </div>
              <div className="space-y-2">
                {q.options.map((o, oi) => {
                  const isSelected = answers[q.id] === o.id;
                  return (
                    <button
                      key={o.id}
                      className={`option-btn ${isSelected ? 'selected' : ''}`}
                      onClick={() => selectAnswer(q.id, o.id)}
                    >
                      <span className="option-letter">
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="flex-1">{o.text}</span>
                      {isSelected && (
                        <CheckIcon className="w-5 h-5 text-cyan-400" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex gap-3 mt-5">
            <button
              className="flex-1 px-4 py-3 rounded-xl border border-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800/30 transition-all font-medium disabled:opacity-30 disabled:cursor-not-allowed"
              disabled={currentQ === 0}
              onClick={() => setCurrentQ((p) => p - 1)}
            >
              ← Oldingi
            </button>
            {currentQ < questions.length - 1 ? (
              <button
                className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 text-cyan-400 hover:border-cyan-500/40 transition-all font-medium"
                onClick={() => setCurrentQ((p) => p + 1)}
              >
                Keyingi →
              </button>
            ) : (
              <button
                className="flex-1 px-4 py-3 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 text-green-400 hover:border-green-500/40 transition-all font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                    Yakunlanmoqda...
                  </span>
                ) : (
                  <>
                    <CheckIcon className="w-4 h-4 inline mr-1.5" />
                    Testni yakunlash
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── SUBMITTED ──
  if (step === 'submitted') {
    const pct = totalQuestions > 0 ? Math.round((score! / totalQuestions) * 100) : 0;
    const gradeColor = pct >= 80 ? '#00ff88' : pct >= 50 ? '#ffb84d' : '#ff3c78';
    const gradeIcon = pct >= 90 ? '🏆' : pct >= 70 ? '⭐' : pct >= 50 ? '📚' : '💪';
    const grade =
      pct >= 90 ? 'Ajoyib!' : pct >= 70 ? 'Yaxshi' : pct >= 50 ? "O'rta" : 'Past';

    return (
      <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes scoreReveal {
            from { stroke-dashoffset: 452px; }
            to { stroke-dashoffset: ${2 * Math.PI * 72 * (1 - pct / 100)}px; }
          }
          @keyframes confetti {
            0% { transform: translateY(0) rotate(0deg); opacity: 1; }
            100% { transform: translateY(-100px) rotate(360deg); opacity: 0; }
          }
          @keyframes scanLine {
            0% { top: -2px; }
            100% { top: 100%; }
          }
          .anim { animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
          .score-ring {
            animation: scoreReveal 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          }
          .result-card {
            background: rgba(10,14,24,0.4);
            border: 1px solid rgba(0,212,255,0.03);
            border-radius: 16px;
            padding: 16px 20px;
            margin-bottom: 10px;
            cursor: pointer;
            transition: all 0.3s ease;
          }
          .result-card:hover {
            border-color: rgba(0,212,255,0.06);
            background: rgba(10,14,24,0.6);
          }
          .result-card.correct {
            border-color: rgba(0,255,136,0.08);
          }
          .result-card.wrong {
            border-color: rgba(255,60,120,0.08);
          }
          .btn-retry {
            padding: 12px 28px;
            border-radius: 16px;
            background: linear-gradient(135deg, rgba(0,212,255,0.12), rgba(0,153,204,0.12));
            border: 1px solid rgba(0,212,255,0.08);
            color: #e8f0ff;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            font-family: inherit;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .btn-retry:hover {
            transform: translateY(-2px);
            border-color: rgba(0,212,255,0.15);
          }
          .btn-back {
            padding: 12px 28px;
            border-radius: 16px;
            border: 1px solid rgba(255,255,255,0.04);
            background: transparent;
            color: #8892b0;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            font-family: inherit;
            transition: all 0.3s ease;
          }
          .btn-back:hover {
            background: rgba(255,255,255,0.02);
            color: #c8d0e0;
          }
          .scan-line-result {
            position: fixed; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent, rgba(0,212,255,0.06), transparent);
            pointer-events: none; z-index: 0;
            animation: scanLine 6s linear infinite;
          }
        `}</style>

        <div className="scan-line-result" />

        <div className="relative z-10 max-w-3xl mx-auto">
          {/* Score Card */}
          <div className="bg-[rgba(10,14,24,0.5)] backdrop-blur-[16px] border border-[rgba(0,212,255,0.03)] rounded-3xl p-8 text-center anim">
            <div className="flex items-center justify-center gap-4 mb-4">
              <span className="text-5xl">{gradeIcon}</span>
              <div>
                <div className="text-2xl font-bold" style={{ color: gradeColor }}>
                  {grade}
                </div>
                <div className="text-sm text-gray-400">Test yakunlandi!</div>
              </div>
            </div>

            <div className="relative w-40 h-40 mx-auto">
              <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke="rgba(255,255,255,0.03)"
                  strokeWidth="8"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  fill="none"
                  stroke={gradeColor}
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 72}
                  strokeDashoffset={2 * Math.PI * 72 * (1 - pct / 100)}
                  strokeLinecap="round"
                  className="score-ring"
                  style={{
                    filter: `drop-shadow(0 0 20px ${gradeColor}33)`,
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-4xl font-bold font-mono" style={{ color: gradeColor }}>
                  {pct}%
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {score?.toFixed(0)}/{totalQuestions}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center mt-6">
              <button
                className="btn-retry"
                onClick={() => {
                  setAnswers({});
                  setScore(null);
                  setResultQuestions([]);
                  if (user?.role === 'STUDENT') {
                    startTest(user.id);
                  } else {
                    setStep('select-student');
                  }
                }}
              >
                <RocketLaunchIcon className="w-4 h-4" />
                Testni qayta boshlash
              </button>
              <button className="btn-back" onClick={() => router.push('/dashboard/tests')}>
                Testlar ro'yxati
              </button>
            </div>
          </div>

          {/* Detailed Results */}
          <div className="bg-[rgba(10,14,24,0.5)] backdrop-blur-[16px] border border-[rgba(0,212,255,0.03)] rounded-3xl p-6 mt-6 anim" style={{ animationDelay: '200ms' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-300 flex items-center gap-2">
                <DocumentTextIcon className="w-5 h-5 text-purple-400" />
                Javoblar tahlili
              </h3>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-green-400">
                  <CheckCircleIcon className="w-3.5 h-3.5" />
                  {resultQuestions.filter((q) => q.isUserCorrect).length}
                </span>
                <span className="flex items-center gap-1 text-red-400">
                  <XCircleIcon className="w-3.5 h-3.5" />
                  {resultQuestions.filter((q) => !q.isUserCorrect).length}
                </span>
              </div>
            </div>

            {resultQuestions.map((q, qi) => {
              const isCorrect = q.isUserCorrect || false;
              return (
                <div
                  key={q.id}
                  className={`result-card ${isCorrect ? 'correct' : 'wrong'} anim`}
                  style={{ animationDelay: `${qi * 50}ms` }}
                  onClick={() => setResultExpanded(resultExpanded === q.id ? null : q.id)}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{
                        background: isCorrect
                          ? 'rgba(0,255,136,0.06)'
                          : 'rgba(255,60,120,0.06)',
                        border: `1px solid ${
                          isCorrect ? 'rgba(0,255,136,0.1)' : 'rgba(255,60,120,0.1)'
                        }`,
                        color: isCorrect ? '#00ff88' : '#ff3c78',
                      }}
                    >
                      {isCorrect ? (
                        <CheckCircleIcon className="w-4 h-4" />
                      ) : (
                        <XCircleIcon className="w-4 h-4" />
                      )}
                    </span>
                    <span className="text-sm text-gray-200 flex-1 line-clamp-1">
                      {q.text}
                    </span>
                    {resultExpanded === q.id ? (
                      <ChevronUpIcon className="w-4 h-4 text-gray-500" />
                    ) : (
                      <ChevronDownIcon className="w-4 h-4 text-gray-500" />
                    )}
                  </div>

                  {resultExpanded === q.id && (
                    <div className="mt-3 pt-3 border-t border-gray-800/50 space-y-1">
                      {q.options.map((o, oi) => {
                        const isSelected = o.id === q.selectedOptionId;
                        const isCorrectOpt = o.isCorrect;
                        let statusIcon = null;
                        let statusColor = '#5a6a80';
                        let bgColor = 'transparent';
                        let borderColor = 'rgba(255,255,255,0.03)';

                        if (isCorrectOpt && isSelected) {
                          statusIcon = <CheckCircleIcon className="w-3.5 h-3.5 text-green-400" />;
                          statusColor = '#00ff88';
                          bgColor = 'rgba(0,255,136,0.03)';
                          borderColor = 'rgba(0,255,136,0.08)';
                        } else if (isCorrectOpt) {
                          statusIcon = <CheckCircleIcon className="w-3.5 h-3.5 text-green-400/60" />;
                          statusColor = '#00ff88';
                          bgColor = 'rgba(0,255,136,0.02)';
                          borderColor = 'rgba(0,255,136,0.04)';
                        } else if (isSelected && !isCorrectOpt) {
                          statusIcon = <XCircleIcon className="w-3.5 h-3.5 text-red-400" />;
                          statusColor = '#ff3c78';
                          bgColor = 'rgba(255,60,120,0.03)';
                          borderColor = 'rgba(255,60,120,0.08)';
                        }

                        return (
                          <div
                            key={o.id}
                            className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm"
                            style={{
                              background: bgColor,
                              border: `1px solid ${borderColor}`,
                              color: statusColor,
                            }}
                          >
                            <span
                              className="w-6 h-6 rounded-full border flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                              style={{
                                borderColor:
                                  isCorrectOpt || isSelected
                                    ? `${statusColor}30`
                                    : 'rgba(255,255,255,0.04)',
                                background:
                                  isCorrectOpt || isSelected
                                    ? `${statusColor}08`
                                    : 'transparent',
                                color:
                                  isCorrectOpt || isSelected ? statusColor : '#5a6a80',
                              }}
                            >
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span className="flex-1">{o.text}</span>
                            {statusIcon}
                            {isCorrectOpt && (
                              <span className="text-[10px] font-semibold text-green-400/60">
                                To'g'ri javob
                              </span>
                            )}
                            {isSelected && !isCorrectOpt && (
                              <span className="text-[10px] font-semibold text-red-400/60">
                                Sizning javob
                              </span>
                            )}
                            {isSelected && isCorrectOpt && (
                              <span className="text-[10px] font-semibold text-green-400">
                                ✓ Sizning javob
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
}