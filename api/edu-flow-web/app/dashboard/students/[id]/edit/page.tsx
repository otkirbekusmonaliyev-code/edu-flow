'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { studentService } from '@/services/student.service';

export default function EditStudentPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '+998', groupId: '', note: '' });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      studentService.getById(id),
      import('@/services/group.service').then(({ groupService }) => groupService.getAll({ limit: 100 })),
    ]).then(([studentRes, groupsRes]) => {
      const s = studentRes.data;
      setForm({
        firstName: s.firstName || '',
        lastName: s.lastName || '',
        phone: s.phone || '+998',
        groupId: s.groupId || '',
        note: s.note || '',
      });
      setGroups(groupsRes.data ?? []);
    }).catch(() => setError("Ma'lumotlarni yuklashda xatolik"))
      .finally(() => setFetching(false));
  }, [id]);

  const handlePhoneChange = (val: string) => {
    let digits = val.replace(/[^\d+]/g, '');
    if (!digits.startsWith('+998')) digits = '+998' + digits.replace(/^\+998/, '');
    if (digits.length <= 13) setForm(f => ({ ...f, phone: digits }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Ism va familiya to\'ldirilishi shart');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await studentService.update(id, {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        groupId: form.groupId || undefined,
        note: form.note.trim() || undefined,
      });
      router.push('/dashboard/students');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="page-root">
        <div style={{ textAlign: 'center', padding: 60, color: '#5a6a80' }}>Yuklanmoqda...</div>
      </div>
    );
  }

  return (
    <div className="page-root">
      <div className="page-header">
        <div>
          <h1 className="page-title">Talabani tahrirlash</h1>
          <p className="page-sub">{form.firstName} {form.lastName}</p>
        </div>
        <button className="btn btn-secondary" onClick={() => router.back()}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
          Ortga
        </button>
      </div>

      <div className="card" style={{ maxWidth: 600 }}>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="field">
                <label className="label">Ism <span style={{color:'#ff3c78'}}>*</span></label>
                <input className="input" value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
              </div>
              <div className="field">
                <label className="label">Familiya <span style={{color:'#ff3c78'}}>*</span></label>
                <input className="input" value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
              </div>
            </div>

            <div className="field">
              <label className="label">Telefon raqam</label>
              <div style={{
                display: 'flex', alignItems: 'center', height: 42,
                background: 'rgba(10,14,24,0.5)', border: '1px solid rgba(0,212,255,0.08)',
                borderRadius: 14, overflow: 'hidden',
              }}>
                <div style={{ padding: '0 14px', height: '100%', display: 'flex', alignItems: 'center', fontSize: 13, fontWeight: 600, color: '#00d4ff', background: 'rgba(0,212,255,0.06)', borderRight: '1px solid rgba(0,212,255,0.08)', flexShrink: 0 }}>+998</div>
                <input type="tel" inputMode="numeric" placeholder="90 123 45 67"
                  value={form.phone.replace('+998', '')}
                  onChange={e => handlePhoneChange('+998' + e.target.value.replace(/\D/g, ''))}
                  maxLength={9}
                  style={{ flex: 1, height: '100%', padding: '0 14px', background: 'transparent', border: 'none', outline: 'none', color: '#e8f0ff', fontSize: 13.5, fontFamily: 'inherit' }} />
              </div>
            </div>

            <div className="field">
              <label className="label">Guruh</label>
              <select className="select" value={form.groupId} onChange={e => setForm(f => ({ ...f, groupId: e.target.value }))}>
                <option value="">Guruh tanlanmagan</option>
                {groups.map((g: any) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>

            <div className="field">
              <label className="label">Izoh</label>
              <textarea className="textarea" rows={3} value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
            </div>

            {error && (
              <div style={{ padding: '12px 16px', borderRadius: 14, background: 'rgba(255,60,120,0.06)', border: '1px solid rgba(255,60,120,0.15)', color: '#ff3c78', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => router.back()}>Bekor qilish</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saqlanmoqda...' : 'Saqlash'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}