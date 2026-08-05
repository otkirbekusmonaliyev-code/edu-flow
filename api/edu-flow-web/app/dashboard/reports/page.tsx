'use client';

import { useEffect, useState } from 'react';

/* ═══════════════════════════════════════════════
   API
   ═══════════════════════════════════════════════ */
const API = 'http://localhost:3000/api';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
}

function headers() {
  const token = getToken();
  return { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
}

async function apiGet(path: string) {
  const res = await fetch(`${API}${path}`, { headers: headers() });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

async function apiPost(path: string, body?: any) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST', headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  return json?.data ?? json;
}

/* ═══════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════ */
interface Report {
  id: string;
  title: string;
  type: string;
  data: any;
  createdAt: string;
}

/* ═══════════════════════════════════════════════
   MAIN
   ═══════════════════════════════════════════════ */
export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [err, setErr] = useState('');

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await apiGet('/reports');
      setReports(Array.isArray(data) ? data : []);
    } catch { setReports([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadReports(); }, []);

  const generateReport = async (type: 'income' | 'attendance' | 'debts') => {
    setGenerating(type);
    setErr('');
    try {
      await apiPost(`/reports/${type}`);
      await loadReports();
    } catch { setErr('Hisobot yaratishda xatolik'); }
    finally { setGenerating(null); }
  };

  const toggleExpand = (id: string) => setExpandedId(expandedId === id ? null : id);

  const typeLabel: Record<string, string> = {
    INCOME: 'Daromad',
    ATTENDANCE: 'Davomat',
    DEBTORS: 'Qarzdorlik',
  };

  const typeColor: Record<string, string> = {
    INCOME: '#00ff88',
    ATTENDANCE: '#00d4ff',
    DEBTORS: '#ff3c78',
  };

  return (
    <div className="page-root">
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .anim { animation: fadeUp 0.5s ease both; }
        .gen-card {
          background: rgba(10,14,24,0.8); border: 1px solid rgba(0,212,255,0.08);
          border-radius: 20px; padding: 28px 24px; backdrop-filter: blur(12px);
          text-align: center; cursor: pointer; transition: all 0.3s ease;
          position: relative; overflow: hidden;
        }
        .gen-card:hover { border-color: rgba(0,212,255,0.25); transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,0.4); }
        .gen-card .glow { position: absolute; top: -20px; right: -20px; width: 70px; height: 70px; border-radius: 50%; filter: blur(25px); opacity: 0.5; pointer-events: none; transition: opacity 0.3s; }
        .gen-card:hover .glow { opacity: 0.8; }
        .gen-icon { width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 28px; margin: 0 auto 14px; border: 1px solid; position: relative; z-index: 1; }
        .gen-title { font-size: 15px; font-weight: 700; color: #e8f0ff; margin-bottom: 4px; position: relative; z-index: 1; }
        .gen-sub { font-size: 11.5px; color: #5a6a80; position: relative; z-index: 1; }
        .report-card { background: rgba(10,14,24,0.8); border: 1px solid rgba(0,212,255,0.06); border-radius: 16px; padding: 18px 20px; margin-bottom: 10px; transition: all 0.2s; cursor: pointer; }
        .report-card:hover { border-color: rgba(0,212,255,0.15); }
        .report-detail { padding: 16px; background: rgba(0,0,0,0.15); border-radius: 12px; margin-top: 12px; font-size: 12.5px; color: #8892b0; line-height: 1.8; max-height: 300px; overflow-y: auto; }
        .stat-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.03); }
        .stat-row:last-child { border-bottom: none; }
      `}</style>

      <div className="page-header">
        <div><h1 className="page-title">Hisobotlar</h1><p className="page-sub">Daromad, davomat va qarzdorlik hisobotlari</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
        {[
          { type: 'income', label: 'Daromad hisoboti', desc: 'Barcha to\'lovlar yig\'indisi', icon: '💰', color: '#00ff88' },
          { type: 'attendance', label: 'Davomat hisoboti', desc: 'Keldi/kelmadi statistikasi', icon: '📋', color: '#00d4ff' },
          { type: 'debts', label: 'Qarzdorlik hisoboti', desc: 'Qarzdor talabalar ro\'yxati', icon: '⚠️', color: '#ff3c78' },
        ].map((item) => (
          <div key={item.type} className="gen-card" onClick={() => generateReport(item.type as any)}>
            <div className="glow" style={{ background: item.color }} />
            <div className="gen-icon" style={{ background: `${item.color}10`, borderColor: `${item.color}30`, color: item.color }}>
              {item.icon}
            </div>
            <div className="gen-title">{generating === item.type ? 'Yaratilmoqda...' : item.label}</div>
            <div className="gen-sub">{item.desc}</div>
          </div>
        ))}
      </div>

      {err && (
        <div style={{ padding: '12px 16px', borderRadius: 14, background: 'rgba(255,60,120,0.06)', border: '1px solid rgba(255,60,120,0.15)', color: '#ff3c78', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {err}
        </div>
      )}

      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#e8f0ff', marginBottom: 16 }}>Yaratilgan hisobotlar ({reports.length})</div>
        {loading ? <div style={{ padding: 32, textAlign: 'center', color: '#5a6a80' }}>Yuklanmoqda...</div>
        : reports.length === 0 ? <div className="empty-state"><div className="empty-desc">Hozircha hisobotlar mavjud emas. Yuqoridagi tugmalardan birini bosing.</div></div>
        : reports.map((r, i) => (
            <div key={r.id} className="report-card anim" style={{ animationDelay: `${i * 50}ms` }} onClick={() => toggleExpand(r.id)}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <span style={{ fontSize: 13.5, fontWeight: 600, color: '#e8f0ff' }}>{r.title}</span>
                  <span style={{
                    marginLeft: 10, padding: '2px 10px', borderRadius: 20, fontSize: 10.5, fontWeight: 600,
                    background: `${typeColor[r.type] || '#8892b0'}15`, color: typeColor[r.type] || '#8892b0',
                    border: `1px solid ${typeColor[r.type] || '#8892b0'}30`,
                  }}>
                    {typeLabel[r.type] || r.type}
                  </span>
                </div>
                <span style={{ fontSize: 11, color: '#5a6a80' }}>{new Date(r.createdAt).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              {expandedId === r.id && r.data && (
                <div className="report-detail">
                  {r.type === 'INCOME' && (
                    <>
                      <div className="stat-row"><span>Jami daromad</span><strong style={{ color: '#00ff88' }}>{r.data.totalIncome?.toLocaleString()} so'm</strong></div>
                      <div className="stat-row"><span>To'lovlar soni</span><span>{r.data.paymentsCount}</span></div>
                    </>
                  )}
                  {r.type === 'ATTENDANCE' && (
                    <>
                      <div className="stat-row"><span>Keldi</span><strong style={{ color: '#00ff88' }}>{r.data.present}</strong></div>
                      <div className="stat-row"><span>Kelmadi</span><strong style={{ color: '#ff3c78' }}>{r.data.absent}</strong></div>
                      <div className="stat-row"><span>Jami</span><span>{r.data.total}</span></div>
                    </>
                  )}
                  {r.type === 'DEBTORS' && (
                    <>
                      <div className="stat-row"><span>Jami qarzdorlik</span><strong style={{ color: '#ff3c78' }}>{r.data.totalDebt?.toLocaleString()} so'm</strong></div>
                      <div className="stat-row"><span>Qarzdorlar soni</span><span>{r.data.count}</span></div>
                    </>
                  )}
                </div>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}