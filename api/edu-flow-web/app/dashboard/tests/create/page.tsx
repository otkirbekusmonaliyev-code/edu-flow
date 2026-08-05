// edu-flow-web/app/dashboard/tests/create/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  XMarkIcon,
  CheckIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  UserGroupIcon,
  CalendarIcon,
  ClipboardDocumentListIcon,
  PencilIcon, // ✅ Yangi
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

interface Course {
  id: string;
  name: string;
}
interface Group {
  id: string;
  name: string;
  courseId: string;
}
interface OptionData {
  id: string;
  text: string;
  isCorrect: boolean;
}
interface QuestionData {
  id: string;
  text: string;
  options: OptionData[];
}

export default function CreateTestPage() {
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [filteredGroups, setFilteredGroups] = useState<Group[]>([]);

  // ✅ Title qo'shildi
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [courseId, setCourseId] = useState('');
  const [groupId, setGroupId] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [questionCount, setQuestionCount] = useState(5);
  const [optionCount, setOptionCount] = useState(4);
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'config' | 'questions'>('config');

  useEffect(() => {
    apiGet('/courses?limit=100')
      .then((d) => setCourses(Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : []))
      .catch(() => {});
    apiGet('/groups?limit=200')
      .then((d) => {
        const list = Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : [];
        setGroups(list);
        setFilteredGroups(list);
      })
      .catch(() => {});
  }, []);

  const handleCourseChange = (cid: string) => {
    setCourseId(cid);
    setGroupId('');
    if (cid) setFilteredGroups(groups.filter((g) => g.courseId === cid));
    else setFilteredGroups(groups);
  };

  const generateQuestions = () => {
    if (!questionCount || questionCount < 1 || questionCount > 100) {
      setError('Savollar soni 1 dan 100 gacha bo\'lishi kerak');
      return;
    }
    if (!optionCount || optionCount < 2 || optionCount > 6) {
      setError('Variantlar soni 2 dan 6 gacha bo\'lishi kerak');
      return;
    }

    const qs: QuestionData[] = [];
    for (let i = 0; i < questionCount; i++) {
      const opts: OptionData[] = [];
      for (let j = 0; j < optionCount; j++) {
        opts.push({ id: `opt-${i}-${j}`, text: '', isCorrect: j === 0 });
      }
      qs.push({ id: `q-${i}`, text: '', options: opts });
    }
    setQuestions(qs);
    setStep('questions');
    setError('');
  };

  const updateQuestionText = (qId: string, text: string) => {
    setQuestions((prev) => prev.map((q) => (q.id === qId ? { ...q, text } : q)));
  };

  const updateOptionText = (qId: string, oId: string, text: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qId
          ? {
              ...q,
              options: q.options.map((o) => (o.id === oId ? { ...o, text } : o)),
            }
          : q
      )
    );
  };

  const setCorrectOption = (qId: string, oId: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === qId
          ? {
              ...q,
              options: q.options.map((o) => ({ ...o, isCorrect: o.id === oId })),
            }
          : q
      )
    );
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError('Test nomini kiriting');
      return;
    }
    if (!courseId) {
      setError('Kurs tanlash majburiy');
      return;
    }
    if (!groupId) {
      setError('Guruh tanlash majburiy');
      return;
    }

    for (const q of questions) {
      if (!q.text.trim()) {
        setError(`Savol matni bo'sh bo'lishi mumkin emas`);
        return;
      }
      for (const o of q.options) {
        if (!o.text.trim()) {
          setError(`Variant matni bo'sh bo'lishi mumkin emas`);
          return;
        }
      }
      const correctCount = q.options.filter((o) => o.isCorrect).length;
      if (correctCount !== 1) {
        setError(`Har bir savolda aynan 1 ta to'g'ri javob bo'lishi kerak`);
        return;
      }
    }

    setSaving(true);
    setError('');
    try {
      const payload = {
        title: title.trim(), // ✅ Title yuboriladi
        description: description.trim() || null,
        courseId,
        groupId,
        scheduledAt: scheduledAt || new Date().toISOString(),
        duration: questionCount * 60,
        questionCount: questions.length,
        optionCountPerQuestion: optionCount,
        questions: questions.map((q) => ({
          text: q.text.trim(),
          options: q.options.map((o) => ({
            text: o.text.trim(),
            isCorrect: o.isCorrect,
          })),
        })),
      };
      await apiPost('/tests', payload);
      router.push('/dashboard/tests');
    } catch (e: any) {
      setError(e?.message || 'Xatolik yuz berdi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#060b14] via-[#0a0f1f] to-[#060b14] p-6">
      <style>{`
        @keyframes fadeUp { 
          from { opacity: 0; transform: translateY(20px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
        @keyframes slideIn { 
          from { opacity: 0; transform: translateX(30px); } 
          to { opacity: 1; transform: translateX(0); } 
        }
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .slide { animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .step-indicator {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 32px;
          padding: 16px 24px;
          background: rgba(10,14,24,0.5);
          border-radius: 16px;
          border: 1px solid rgba(0,212,255,0.04);
          backdrop-filter: blur(12px);
        }
        .step-dot {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          border: 2px solid;
          transition: all 0.4s ease;
        }
        .step-dot.active {
          border-color: #00d4ff;
          background: rgba(0,212,255,0.12);
          color: #00d4ff;
          box-shadow: 0 0 30px rgba(0,212,255,0.1);
        }
        .step-dot.done {
          border-color: #00ff88;
          background: rgba(0,255,136,0.12);
          color: #00ff88;
        }
        .step-dot.waiting {
          border-color: rgba(255,255,255,0.06);
          color: #3a4a60;
        }
        .step-line {
          flex: 1;
          height: 2px;
          border-radius: 1px;
          background: rgba(255,255,255,0.04);
          transition: background 0.4s;
        }
        .step-line.done {
          background: linear-gradient(90deg, #00ff88, rgba(0,255,136,0.2));
        }
        .form-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 20px;
          padding: 32px;
          backdrop-filter: blur(16px);
          box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        }
        .question-card {
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 16px;
          transition: all 0.3s ease;
          position: relative;
        }
        .question-card:hover {
          border-color: rgba(0,212,255,0.08);
          box-shadow: 0 0 30px rgba(0,212,255,0.02);
        }
        .question-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 20px;
          right: 20px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,212,255,0.06), transparent);
        }
        .field-label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #5a6a80;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 6px;
        }
        .field-input {
          width: 100%;
          padding: 10px 14px;
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 12px;
          color: #e8f0ff;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          transition: all 0.3s ease;
        }
        .field-input:focus {
          border-color: rgba(0,212,255,0.15);
          box-shadow: 0 0 30px rgba(0,212,255,0.03);
        }
        .field-input::placeholder {
          color: #3a4a60;
        }
        .field-select {
          width: 100%;
          padding: 10px 14px;
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 12px;
          color: #e8f0ff;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          transition: all 0.3s ease;
          cursor: pointer;
        }
        .field-select:focus {
          border-color: rgba(0,212,255,0.15);
        }
        .field-select option {
          background: #0a0f1f;
          color: #e8f0ff;
        }
        .field-textarea {
          width: 100%;
          padding: 10px 14px;
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 12px;
          color: #e8f0ff;
          font-size: 14px;
          font-family: inherit;
          outline: none;
          resize: vertical;
          transition: all 0.3s ease;
          min-height: 60px;
        }
        .field-textarea:focus {
          border-color: rgba(0,212,255,0.15);
          box-shadow: 0 0 30px rgba(0,212,255,0.03);
        }
        .option-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 6px 0;
        }
        .correct-dot {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          border: 2px solid;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .correct-dot.active {
          border-color: #00ff88;
          background: rgba(0,255,136,0.15);
          box-shadow: 0 0 20px rgba(0,255,136,0.1);
        }
        .correct-dot.active::after {
          content: '';
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #00ff88;
          box-shadow: 0 0 10px rgba(0,255,136,0.3);
        }
        .correct-dot.inactive {
          border-color: rgba(255,255,255,0.06);
        }
        .correct-dot.inactive:hover {
          border-color: rgba(0,255,136,0.3);
        }
        .btn-neon {
          padding: 12px 24px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }
        .btn-neon:hover {
          transform: translateY(-2px);
        }
        .btn-neon:active {
          transform: scale(0.97);
        }
        .btn-neon:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          transform: none !important;
        }
        .error-box {
          padding: 12px 16px;
          border-radius: 12px;
          background: rgba(255,60,120,0.04);
          border: 1px solid rgba(255,60,120,0.08);
          color: #ff3c78;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .title-input {
          font-size: 18px;
          font-weight: 600;
          padding: 12px 16px;
          background: rgba(10,14,24,0.5);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 12px;
          color: #e8f0ff;
          outline: none;
          transition: all 0.3s ease;
          width: 100%;
          font-family: inherit;
        }
        .title-input:focus {
          border-color: rgba(0,212,255,0.15);
          box-shadow: 0 0 30px rgba(0,212,255,0.03);
        }
        .title-input::placeholder {
          color: #3a4a60;
        }
      `}</style>

      {/* HEADER */}
      <div className="flex items-center justify-between mb-6 anim">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <span className="text-purple-400 font-mono text-xl">&gt;</span>
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Test yaratish
            </span>
            <span className="text-purple-400 font-mono text-xl animate-pulse">_</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {step === 'config' ? 'Test sozlamalarini kiriting' : 'Savol va javoblarni kiriting'}
          </p>
        </div>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 rounded-xl border border-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800/30 transition-all flex items-center gap-2 text-sm"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Ortga
        </button>
      </div>

      {/* STEP INDICATOR */}
      <div className="step-indicator anim" style={{ animationDelay: '0.05s' }}>
        <div className={`step-dot ${step === 'config' ? 'active' : 'done'}`}>1</div>
        <div className={`step-line ${step === 'questions' ? 'done' : ''}`} />
        <div className={`step-dot ${step === 'questions' ? 'active' : 'waiting'}`}>2</div>
        <div className="text-xs text-gray-500 ml-2">
          {step === 'config' ? 'Sozlamalar' : 'Savollar'}
        </div>
      </div>

      {error && (
        <div className="error-box anim" style={{ animationDelay: '0.1s' }}>
          <XMarkIcon className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* ── CONFIG STEP ── */}
      {step === 'config' && (
        <div className="form-card anim" style={{ animationDelay: '0.1s' }}>
          {/* ✅ TITLE INPUT - YANGI */}
          <div className="mb-5">
            <label className="field-label">
              <PencilIcon className="w-4 h-4 inline mr-1.5" />
              Test nomi <span className="text-red-400">*</span>
            </label>
            <input
              className="title-input"
              placeholder="Masalan: Matematika 1-chorak testi"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* DESCRIPTION - YANGI */}
          <div className="mb-5">
            <label className="field-label">
              <DocumentTextIcon className="w-4 h-4 inline mr-1.5" />
              Tavsif <span className="text-gray-500 text-xs font-normal">(ixtiyoriy)</span>
            </label>
            <input
              className="field-input"
              placeholder="Test haqida qisqacha ma'lumot..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="field-label">
                <AcademicCapIcon className="w-4 h-4 inline mr-1.5" />
                Kurs <span className="text-red-400">*</span>
              </label>
              <select
                className="field-select"
                value={courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
              >
                <option value="">Kurs tanlang</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">
                <UserGroupIcon className="w-4 h-4 inline mr-1.5" />
                Guruh <span className="text-red-400">*</span>
              </label>
              <select
                className="field-select"
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                disabled={!courseId}
              >
                <option value="">{courseId ? 'Guruh tanlang' : 'Avval kurs tanlang'}</option>
                {filteredGroups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="field-label">
              <CalendarIcon className="w-4 h-4 inline mr-1.5" />
              Test sanasi
            </label>
            <input
              className="field-input"
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            <div>
              <label className="field-label">
                <DocumentTextIcon className="w-4 h-4 inline mr-1.5" />
                Savollar soni (1-100)
              </label>
              <input
                className="field-input"
                type="number"
                min={1}
                max={100}
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="field-label">
                <ClipboardDocumentListIcon className="w-4 h-4 inline mr-1.5" />
                Variantlar soni (2-6)
              </label>
              <input
                className="field-input"
                type="number"
                min={2}
                max={6}
                value={optionCount}
                onChange={(e) => setOptionCount(Number(e.target.value))}
              />
            </div>
          </div>

          <button
            className="btn-neon w-full mt-6"
            style={{
              background: 'linear-gradient(135deg, rgba(0,212,255,0.12), rgba(167,139,250,0.12))',
              border: '1px solid rgba(0,212,255,0.08)',
              color: '#e8f0ff',
            }}
            onClick={generateQuestions}
          >
            Savollarni kiritish
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── QUESTIONS STEP ── */}
      {step === 'questions' && (
        <>
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-400">
              Jami: <span className="text-cyan-400 font-mono">{questions.length}</span> ta savol
            </span>
            <button
              className="text-sm text-gray-400 hover:text-cyan-400 transition-colors flex items-center gap-1"
              onClick={() => setStep('config')}
            >
              <ArrowLeftIcon className="w-3.5 h-3.5" />
              Sozlamalarga qaytish
            </button>
          </div>

          {questions.map((q, qi) => (
            <div
              key={q.id}
              className="question-card slide"
              style={{ animationDelay: `${qi * 40}ms` }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                  Savol {qi + 1} / {questions.length}
                </span>
                <span className="text-xs text-gray-500 font-mono">
                  {q.options.filter((o) => o.isCorrect).length > 0
                    ? '✅ To‘g‘ri javob belgilangan'
                    : '⚠️ To‘g‘ri javob belgilang'}
                </span>
              </div>

              <div className="mb-3">
                <label className="field-label">
                  Savol matni <span className="text-red-400">*</span>
                </label>
                <textarea
                  className="field-textarea"
                  rows={2}
                  placeholder="Savol matnini kiriting..."
                  value={q.text}
                  onChange={(e) => updateQuestionText(q.id, e.target.value)}
                />
              </div>

              <div>
                <label className="field-label mb-2">Variantlar (to'g'ri javobni belgilang)</label>
                {q.options.map((o, oi) => (
                  <div key={o.id} className="option-row">
                    <div
                      className={`correct-dot ${o.isCorrect ? 'active' : 'inactive'}`}
                      onClick={() => setCorrectOption(q.id, o.id)}
                      title="To'g'ri javob"
                    />
                    <input
                      className="field-input flex-1"
                      placeholder={`${String.fromCharCode(65 + oi)} variant`}
                      value={o.text}
                      onChange={(e) => updateOptionText(q.id, o.id, e.target.value)}
                    />
                    {o.isCorrect && (
                      <span className="text-xs text-green-400 font-semibold flex items-center gap-1">
                        <CheckIcon className="w-3.5 h-3.5" />
                        To'g'ri
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <button
              className="btn-neon flex-1"
              style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.04)',
                color: '#8892b0',
              }}
              onClick={() => setStep('config')}
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Sozlamalar
            </button>
            <button
              className="btn-neon flex-[2]"
              style={{
                background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(167,139,250,0.15))',
                border: '1px solid rgba(0,212,255,0.08)',
                color: '#e8f0ff',
                boxShadow: '0 0 40px rgba(0,212,255,0.03)',
              }}
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saqlanmoqda...
                </span>
              ) : (
                <>
                  <CheckIcon className="w-4 h-4" />
                  Testni yaratish
                </>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}