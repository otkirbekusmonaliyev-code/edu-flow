// 'use client';

// import { useEffect, useState, useRef } from 'react';
// import { useAuthStore } from '@/store/auth.store';
// import { useRouter } from 'next/navigation';

// const API = 'http://localhost:3000/api';

// function token() { return typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null; }
// function hdrs() { const t = token(); return { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }; }
// async function apiGet(path: string) { const r = await fetch(`${API}${path}`, { headers: hdrs() }); if (!r.ok) throw new Error(`HTTP ${r.status}`); const j = await r.json(); return j?.data ?? j; }
// async function apiPut(path: string, b?: any) { const r = await fetch(`${API}${path}`, { method: 'PUT', headers: hdrs(), body: b ? JSON.stringify(b) : undefined }); if (!r.ok) { const e = await r.json(); throw new Error(e?.message?.message || e?.message || `HTTP ${r.status}`); } const j = await r.json(); return j?.data ?? j; }

// // ── 3D Tilt Hook ──
// function useTilt(enable: boolean = true) {
//   const ref = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (!enable || !ref.current) return;

//     const el = ref.current;
//     const handleMouseMove = (e: MouseEvent) => {
//       const rect = el.getBoundingClientRect();
//       const x = (e.clientX - rect.left) / rect.width - 0.5;
//       const y = (e.clientY - rect.top) / rect.height - 0.5;
//       el.style.transform = `perspective(800px) rotateX(${y * -12}deg) rotateY(${x * 12}deg) scale(1.02)`;
//       el.style.transition = 'transform 0.1s ease';
//     };
//     const handleMouseLeave = () => {
//       el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
//       el.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
//     };

//     el.addEventListener('mousemove', handleMouseMove);
//     el.addEventListener('mouseleave', handleMouseLeave);
//     return () => {
//       el.removeEventListener('mousemove', handleMouseMove);
//       el.removeEventListener('mouseleave', handleMouseLeave);
//     };
//   }, [enable]);

//   return ref;
// }

// // ── Animated Counter ──
// function AnimatedCounter({ value, duration = 1200 }: { value: number; duration?: number }) {
//   const [display, setDisplay] = useState(0);
//   const ref = useRef<HTMLSpanElement>(null);
//   const started = useRef(false);

//   useEffect(() => {
//     const el = ref.current;
//     if (!el) return;

//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting && !started.current) {
//           started.current = true;
//           let start = 0;
//           const step = Math.ceil(value / (duration / 16));
//           const timer = setInterval(() => {
//             start += step;
//             if (start >= value) {
//               setDisplay(value);
//               clearInterval(timer);
//             } else {
//               setDisplay(start);
//             }
//           }, 16);
//         }
//       },
//       { threshold: 0.3 }
//     );

//     observer.observe(el);
//     return () => observer.disconnect();
//   }, [value, duration]);

//   return <span ref={ref}>{display}</span>;
// }

// export default function ProfilePage() {
//   const user = useAuthStore(s => s.user);
//   const logout = useAuthStore(s => s.logout);
//   const router = useRouter();

//   const [teacherData, setTeacherData] = useState<any>(null);
//   const [studentData, setStudentData] = useState<any>(null);
//   const [userStats, setUserStats] = useState<any>({});
//   const [loading, setLoading] = useState(true);
//   const [hoveredCard, setHoveredCard] = useState<string | null>(null);

//   const [form, setForm] = useState({ firstName: '', lastName: '', email: '' });
//   const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
//   const [saving, setSaving] = useState(false);
//   const [saved, setSaved] = useState(false);
//   const [passSaving, setPassSaving] = useState(false);
//   const [passSaved, setPassSaved] = useState(false);
//   const [err, setErr] = useState('');
//   const [passErr, setPassErr] = useState('');
//   const [showPass, setShowPass] = useState(false);
//   const [success, setSuccess] = useState('');

//   const tiltRef = useTilt(true);

//   useEffect(() => {
//     if (!user) return;
//     setForm({ firstName: user.firstName || '', lastName: user.lastName || '', email: user.email || '' });
//     loadUserData();
//   }, [user]);

//   const loadUserData = async () => {
//     setLoading(true);
//     try {
//       // Teacher ma'lumotlari
//       if (user?.role === 'TEACHER') {
//         const teachers = await apiGet(`/teachers?limit=10`);
//         const list = Array.isArray(teachers?.data) ? teachers.data : Array.isArray(teachers) ? teachers : [];
//         const found = list.find((t: any) => t.phone === user.phone);
//         if (found) {
//           const detail = await apiGet(`/teachers/${found.id}`);
//           setTeacherData(detail);
//           setUserStats({
//             groups: detail.groups?.length || 0,
//             salary: detail.salaryAmount || 0,
//             speciality: detail.speciality || '',
//           });
//         }
//       }

//       // Student ma'lumotlari
//       if (user?.role === 'STUDENT') {
//         const students = await apiGet('/students?limit=100');
//         const list = Array.isArray(students?.data) ? students.data : Array.isArray(students) ? students : [];
//         const found = list.find((s: any) => s.phone === user.phone);
//         if (found) {
//           setStudentData(found);
//           setUserStats({
//             group: found.group?.name || 'Guruhsiz',
//             course: found.group?.course?.name || '',
//             status: found.status || 'ACTIVE',
//           });
//         }
//       }

//       // Admin/SuperAdmin uchun umumiy statistika
//       if (user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') {
//         const stats = await apiGet('/dashboard/stats');
//         setUserStats(stats || {});
//       }

//       // Test natijalari (barcha rollar uchun)
//       if (user?.role === 'STUDENT') {
//         const tests = await apiGet('/tests');
//         const list = Array.isArray(tests) ? tests : [];
//         const myAttempts = list.filter((t: any) =>
//           t.attempts?.some((a: any) => a.studentId === user.id)
//         );
//         setUserStats((prev: any) => ({
//           ...prev,
//           testsCompleted: myAttempts.length,
//           totalTests: list.length,
//         }));
//       }
//     } catch {} finally { setLoading(false); }
//   };

//   const handleSaveProfile = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!form.firstName.trim() || !form.lastName.trim()) { setErr('Ism va familiya majburiy'); return; }
//     setSaving(true); setErr(''); setSuccess('');
//     try {
//       await apiPut(`/users/${user?.id}`, {
//         firstName: form.firstName.trim(),
//         lastName: form.lastName.trim(),
//         email: form.email.trim() || undefined,
//       });
//       setSaved(true);
//       setSuccess('✅ Profil muvaffaqiyatli yangilandi!');
//       setTimeout(() => { setSaved(false); setSuccess(''); }, 2500);
//     } catch (e: any) { setErr(e?.message || 'Xatolik'); } finally { setSaving(false); }
//   };

//   const handleChangePassword = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!passForm.currentPassword) { setPassErr('Joriy parolni kiriting'); return; }
//     if (passForm.newPassword.length < 6) { setPassErr('Yangi parol kamida 6 belgi'); return; }
//     if (passForm.newPassword !== passForm.confirmPassword) { setPassErr('Parollar mos kelmadi'); return; }
//     setPassSaving(true); setPassErr(''); setSuccess('');
//     try {
//       await apiPut(`/users/${user?.id}`, {
//         currentPassword: passForm.currentPassword,
//         password: passForm.newPassword,
//       });
//       setPassSaved(true);
//       setSuccess('✅ Parol muvaffaqiyatli yangilandi!');
//       setPassForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
//       setTimeout(() => { setPassSaved(false); setSuccess(''); }, 2500);
//     } catch (e: any) { setPassErr(e?.message || 'Xatolik'); } finally { setPassSaving(false); }
//   };

//   const handleLogout = () => { logout(); router.push('/auth/login'); };

//   const roleLabels: Record<string, string> = {
//     SUPER_ADMIN: 'Super Admin', ADMIN: 'Admin', TEACHER: "O'qituvchi", ACCOUNTANT: 'Buxgalter', STUDENT: 'Talaba',
//   };

//   const roleColors: Record<string, string> = {
//     SUPER_ADMIN: '#ff3c78', ADMIN: '#ffb84d', TEACHER: '#00d4ff', ACCOUNTANT: '#a78bfa', STUDENT: '#00ff88',
//   };

//   if (!user) return (
//     <div className="min-h-screen bg-[#060b14] flex items-center justify-center">
//       <div className="w-8 h-8 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin shadow-[0_0_20px_rgba(0,245,255,0.05)]" />
//     </div>
//   );

//   const roleColor = roleColors[user.role] || '#00d4ff';

//   return (
//     <div className="min-h-screen bg-[#060b14] p-6 overflow-x-hidden">
//       <style>{`
//         @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
//         @keyframes glowPulse { 0%,100%{box-shadow:0 0 8px rgba(0,212,255,0.06)} 50%{box-shadow:0 0 25px rgba(0,212,255,0.12)} }
//         @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
//         @keyframes particleFloat { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(20px,-20px) scale(1.2)} }
//         @keyframes scanLine { 0%{top:-2px} 100%{top:100%} }
        
//         .anim { animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) both; }
//         .float { animation: float 3s ease-in-out infinite; }
        
//         .particle-container {
//           position: fixed; inset: 0; pointer-events: none; z-index: 0;
//           overflow: hidden;
//         }
//         .particle {
//           position: absolute; border-radius: 50%;
//           background: radial-gradient(circle, rgba(0,212,255,0.08), transparent 70%);
//           animation: particleFloat 8s ease-in-out infinite;
//         }
//         .particle:nth-child(1) { width: 60px; height: 60px; top: 10%; left: 5%; animation-delay: 0s; }
//         .particle:nth-child(2) { width: 80px; height: 80px; top: 60%; right: 8%; animation-delay: 2s; background: radial-gradient(circle, rgba(0,255,136,0.06), transparent 70%); }
//         .particle:nth-child(3) { width: 40px; height: 40px; bottom: 20%; left: 15%; animation-delay: 4s; background: radial-gradient(circle, rgba(167,139,250,0.05), transparent 70%); }
//         .particle:nth-child(4) { width: 100px; height: 100px; top: 30%; right: 20%; animation-delay: 1s; background: radial-gradient(circle, rgba(255,60,120,0.04), transparent 70%); }
        
//         .scan-line {
//           position: fixed; left: 0; right: 0; height: 1px;
//           background: linear-gradient(90deg, transparent, rgba(0,212,255,0.05), transparent);
//           pointer-events: none; z-index: 1;
//           animation: scanLine 6s linear infinite;
//         }
        
//         .cyber-card {
//           background: rgba(10,14,24,0.7);
//           border: 1px solid rgba(0,212,255,0.05);
//           border-radius: 18px;
//           backdrop-filter: blur(14px);
//           padding: 24px;
//           transition: all 0.3s ease;
//           position: relative;
//           overflow: hidden;
//           z-index: 1;
//         }
//         .cyber-card::before {
//           content: ''; position: absolute; top: 0; left: 30px; right: 30px;
//           height: 1px; background: linear-gradient(90deg, transparent, rgba(0,212,255,0.08), transparent);
//         }
//         .cyber-card:hover { border-color: rgba(0,212,255,0.12); transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.3); }
        
//         .profile-header-card {
//           background: rgba(10,14,24,0.6);
//           border: 1px solid rgba(0,212,255,0.06);
//           border-radius: 20px;
//           padding: 28px 32px;
//           backdrop-filter: blur(12px);
//           display: flex;
//           align-items: center;
//           gap: 24px;
//           transition: all 0.3s ease;
//           position: relative;
//           overflow: hidden;
//           transform-style: preserve-3d;
//           perspective: 600px;
//         }
//         .profile-header-card:hover {
//           transform: translateY(-3px) scale(1.01);
//           border-color: rgba(0,212,255,0.12);
//           box-shadow: 0 8px 30px rgba(0,0,0,0.3);
//         }
        
//         .avatar-xl {
//           width: 80px; height: 80px; border-radius: 22px;
//           display: flex; align-items: center; justify-content: center;
//           font-size: 32px; font-weight: 700; color: #fff; flex-shrink: 0;
//           background: linear-gradient(135deg, #00d4ff, #a78bfa);
//           box-shadow: 0 6px 24px rgba(0,212,255,0.25);
//           transition: transform 0.3s ease;
//         }
//         .profile-header-card:hover .avatar-xl { transform: scale(1.05) rotate(-3deg); }
        
//         .stat-mini {
//           background: rgba(10,14,24,0.6);
//           border: 1px solid rgba(0,212,255,0.04);
//           border-radius: 16px;
//           padding: 18px 16px;
//           text-align: center;
//           transition: all 0.3s ease;
//           transform-style: preserve-3d;
//           perspective: 600px;
//         }
//         .stat-mini:hover {
//           transform: translateY(-3px) scale(1.02);
//           border-color: rgba(0,212,255,0.1);
//           box-shadow: 0 8px 30px rgba(0,0,0,0.3);
//         }
//         .stat-mini-val { 
//           font-size: 26px; font-weight: 800; font-family: 'JetBrains Mono', monospace; 
//           line-height: 1.1; transition: color 0.3s;
//         }
//         .stat-mini-lbl { font-size: 10.5px; color: #5a6a80; text-transform: uppercase; letter-spacing: 0.06em; margin-top: 4px; font-weight: 500; }
        
//         .info-row {
//           display: flex; justify-content: space-between; align-items: center;
//           padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04);
//           font-size: 13px;
//         }
//         .info-row:last-child { border-bottom: none; }
//         .info-label { color: #5a6a80; font-weight: 500; }
//         .info-value { color: #e8f0ff; font-weight: 500; font-family: 'JetBrains Mono', monospace; }
        
//         .card-title { 
//           font-size: 15px; font-weight: 600; color: #e8f0ff; 
//           margin-bottom: 22px; display: flex; align-items: center; gap: 10px; 
//         }
//         .card-title::before { 
//           content: ''; width: 4px; height: 18px; border-radius: 2px; 
//           background: linear-gradient(135deg, #00d4ff, #a78bfa);
//         }
        
//         .form-input {
//           width: 100%; height: 40px; padding: 0 14px;
//           background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
//           border-radius: 12px; color: #c8d0e0; font-size: 13px;
//           outline: none; transition: all 0.2s; font-family: inherit;
//         }
//         .form-input:focus { border-color: rgba(0,212,255,0.08); box-shadow: 0 0 0 3px rgba(0,212,255,0.02); }
//         .form-input:disabled { opacity: 0.5; cursor: not-allowed; }
//         .form-input::placeholder { color: #3a4a60; }
        
//         .form-label {
//           display: block; font-size: 11.5px; font-weight: 600; color: #4a5a70;
//           margin-bottom: 4px; letter-spacing: 0.03em;
//         }
//         .form-group { margin-bottom: 16px; }
//         .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        
//         .pass-wrap { position: relative; }
//         .pass-toggle {
//           position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
//           background: none; border: none; cursor: pointer; color: #5a6a80;
//           display: flex; align-items: center; transition: color 0.2s;
//         }
//         .pass-toggle:hover { color: #00d4ff; }
        
//         .error-text {
//           padding: 10px 14px; border-radius: 12px;
//           background: rgba(255,60,120,0.04); border: 1px solid rgba(255,60,120,0.08);
//           color: #ff3c78; font-size: 12.5px;
//           display: flex; align-items: center; gap: 6px; margin-bottom: 14px;
//         }
//         .success-text {
//           padding: 10px 14px; border-radius: 12px;
//           background: rgba(0,255,136,0.04); border: 1px solid rgba(0,255,136,0.08);
//           color: #00ff88; font-size: 12.5px;
//           display: flex; align-items: center; gap: 6px; margin-bottom: 14px;
//         }
        
//         .btn {
//           height: 38px; padding: 0 18px; border-radius: 12px;
//           font-size: 12.5px; font-weight: 600; border: none; cursor: pointer;
//           font-family: inherit; transition: all 0.2s;
//         }
//         .btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; }
//         .btn-primary {
//           background: linear-gradient(135deg, #00d4ff, #0099cc);
//           color: #060b14; box-shadow: 0 2px 12px rgba(0,212,255,0.08);
//         }
//         .btn-primary:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(0,212,255,0.15); transform: translateY(-2px); }
//         .btn-danger {
//           background: linear-gradient(135deg, #ff3c78, #cc0050);
//           color: #fff;
//         }
//         .btn-danger:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(255,60,120,0.15); transform: translateY(-2px); }
//         .btn-warning {
//           background: linear-gradient(135deg, #ffb84d, #f59e0b);
//           color: #060b14;
//         }
//         .btn-warning:hover:not(:disabled) { box-shadow: 0 4px 20px rgba(255,184,77,0.15); transform: translateY(-2px); }
//         .btn-secondary {
//           background: rgba(255,255,255,0.02); color: #8892b0;
//           border: 1px solid rgba(255,255,255,0.04);
//         }
//         .btn-secondary:hover:not(:disabled) { background: rgba(255,255,255,0.04); color: #c8d0e0; }
        
//         .glow-ring {
//           position: absolute; top: -50%; right: -50%; width: 100%; height: 100%;
//           border-radius: 50%; background: radial-gradient(circle, rgba(0,212,255,0.03), transparent 70%);
//           pointer-events: none; transition: transform 0.6s ease;
//         }
//         .stat-mini:hover .glow-ring { transform: scale(1.2); }
        
//         @media (max-width: 768px) {
//           .profile-header-card { flex-direction: column; text-align: center; padding: 20px; }
//           .form-row { grid-template-columns: 1fr; }
//           .stat-mini { padding: 12px; }
//           .stat-mini-val { font-size: 20px; }
//         }
//       `}</style>

//       {/* ── Particles Background ── */}
//       <div className="particle-container">
//         <div className="particle" />
//         <div className="particle" />
//         <div className="particle" />
//         <div className="particle" />
//       </div>

//       {/* ── Scan Line ── */}
//       <div className="scan-line" />

//       {/* HEADER */}
//       <div className="flex flex-wrap items-center justify-between gap-4 mb-6 anim" style={{ position: 'relative', zIndex: 1 }}>
//         <div>
//           <h1 className="text-2xl font-bold text-white flex items-center gap-2">
//             <span className="text-cyan-400 font-mono text-xl animate-pulse">&gt;</span>
//             Mening profilim
//             <span className="text-cyan-400 font-mono text-lg animate-pulse">_</span>
//           </h1>
//           <p className="text-sm text-gray-400">Shaxsiy ma'lumotlar, statistika va sozlamalar</p>
//         </div>
//       </div>

//       {/* ── PROFILE OVERVIEW ── */}
//       <div className="profile-header-card anim" style={{ animationDelay: '0ms', position: 'relative', zIndex: 1 }}>
//         <div className="glow-ring" />
//         <div
//           className="avatar-xl"
//           style={{
//             transform: hoveredCard === 'avatar' ? 'scale(1.08) rotate(-5deg)' : 'scale(1)',
//             transition: 'transform 0.3s ease',
//           }}
//           onMouseEnter={() => setHoveredCard('avatar')}
//           onMouseLeave={() => setHoveredCard(null)}
//         >
//           {user.firstName?.[0]}{user.lastName?.[0]}
//         </div>
//         <div style={{ flex: 1 }}>
//           <div style={{ fontSize: 24, fontWeight: 700, color: '#e8f0ff', marginBottom: 4 }}>
//             {user.firstName} {user.lastName}
//           </div>
//           <span style={{
//             padding: '4px 14px', borderRadius: 20, fontSize: 11, fontWeight: 600,
//             background: `${roleColor}15`, border: `1px solid ${roleColor}30`, color: roleColor,
//           }}>
//             {roleLabels[user.role] || user.role}
//           </span>
//           <div style={{ display: 'flex', gap: 20, marginTop: 14, flexWrap: 'wrap' }}>
//             <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
//               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a6a80" strokeWidth="2"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>
//               <span style={{ fontSize: 12, color: '#8892b0', fontFamily: "'JetBrains Mono', monospace" }}>{user.phone}</span>
//             </div>
//             {user.email && (
//               <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
//                 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a6a80" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
//                 <span style={{ fontSize: 12, color: '#8892b0' }}>{user.email}</span>
//               </div>
//             )}
//             <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
//               <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a6a80" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
//               <span style={{ fontSize: 12, color: '#8892b0', fontFamily: "'JetBrains Mono', monospace" }}>
//                 {new Date(user.createdAt || Date.now()).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })}
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ── ROLE-SPECIFIC STATS ── */}
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-3 anim" style={{ animationDelay: '0.05s', position: 'relative', zIndex: 1 }}>
//         {user.role === 'TEACHER' && (
//           <>
//             <div className="stat-mini" style={{ animationDelay: '0.05s' }}>
//               <div className="glow-ring" />
//               <div className="stat-mini-val" style={{ color: '#a78bfa' }}><AnimatedCounter value={userStats.groups || 0} /></div>
//               <div className="stat-mini-lbl">Guruhlar</div>
//             </div>
//             <div className="stat-mini" style={{ animationDelay: '0.1s' }}>
//               <div className="stat-mini-val" style={{ color: '#00ff88' }}>{(userStats.salary || 0).toLocaleString()} so'm</div>
//               <div className="stat-mini-lbl">Oylik maosh</div>
//             </div>
//             <div className="stat-mini" style={{ animationDelay: '0.15s' }}>
//               <div className="stat-mini-val" style={{ color: '#00d4ff' }}>{userStats.speciality || '—'}</div>
//               <div className="stat-mini-lbl">Mutaxassislik</div>
//             </div>
//           </>
//         )}

//         {user.role === 'STUDENT' && (
//           <>
//             <div className="stat-mini" style={{ animationDelay: '0.05s' }}>
//               <div className="stat-mini-val" style={{ color: '#a78bfa' }}>{userStats.group || '—'}</div>
//               <div className="stat-mini-lbl">Guruh</div>
//             </div>
//             <div className="stat-mini" style={{ animationDelay: '0.1s' }}>
//               <div className="stat-mini-val" style={{ color: '#ff3c78' }}>{userStats.course || '—'}</div>
//               <div className="stat-mini-lbl">Kurs</div>
//             </div>
//             <div className="stat-mini" style={{ animationDelay: '0.15s' }}>
//               <div className="stat-mini-val" style={{ color: '#00ff88' }}><AnimatedCounter value={userStats.testsCompleted || 0} />/{userStats.totalTests || 0}</div>
//               <div className="stat-mini-lbl">Testlar</div>
//             </div>
//           </>
//         )}

//         {(user.role === 'SUPER_ADMIN' || user.role === 'ADMIN') && (
//           <>
//             <div className="stat-mini" style={{ animationDelay: '0.05s' }}>
//               <div className="stat-mini-val" style={{ color: '#00d4ff' }}><AnimatedCounter value={userStats.totalStudents || 0} /></div>
//               <div className="stat-mini-lbl">Talabalar</div>
//             </div>
//             <div className="stat-mini" style={{ animationDelay: '0.1s' }}>
//               <div className="stat-mini-val" style={{ color: '#a78bfa' }}><AnimatedCounter value={userStats.totalTeachers || 0} /></div>
//               <div className="stat-mini-lbl">O'qituvchilar</div>
//             </div>
//             <div className="stat-mini" style={{ animationDelay: '0.15s' }}>
//               <div className="stat-mini-val" style={{ color: '#00ff88' }}>{(userStats.monthlyIncome || 0).toLocaleString()} so'm</div>
//               <div className="stat-mini-lbl">Oylik daromad</div>
//             </div>
//             <div className="stat-mini" style={{ animationDelay: '0.2s' }}>
//               <div className="stat-mini-val" style={{ color: '#ff3c78' }}><AnimatedCounter value={userStats.totalCourses || 0} /></div>
//               <div className="stat-mini-lbl">Kurslar</div>
//             </div>
//           </>
//         )}
//       </div>

//       {/* ── EDIT PROFILE ── */}
//       <div className="cyber-card anim" style={{ animationDelay: '0.1s', position: 'relative', zIndex: 1 }}>
//         <div className="card-title">Profilni tahrirlash</div>
//         <form onSubmit={handleSaveProfile}>
//           <div className="form-row">
//             <div className="form-group">
//               <label className="form-label">Ism <span className="text-red-400">*</span></label>
//               <input className="form-input" value={form.firstName} onChange={e => setForm(f => ({...f, firstName: e.target.value}))} />
//             </div>
//             <div className="form-group">
//               <label className="form-label">Familiya <span className="text-red-400">*</span></label>
//               <input className="form-input" value={form.lastName} onChange={e => setForm(f => ({...f, lastName: e.target.value}))} />
//             </div>
//           </div>
//           <div className="form-group">
//             <label className="form-label">Telefon</label>
//             <input className="form-input" value={user.phone} disabled />
//           </div>
//           <div className="form-group">
//             <label className="form-label">Email</label>
//             <input className="form-input" placeholder="example@mail.com" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} />
//           </div>
//           {err && <div className="error-text">⚠️ {err}</div>}
//           {success && <div className="success-text">✅ {success}</div>}
//           <button className="btn btn-primary" type="submit" disabled={saving}>
//             {saving ? '⏳ Saqlanmoqda...' : saved ? '✓ Saqlandi' : '💾 Saqlash'}
//           </button>
//         </form>
//       </div>

//       {/* ── CHANGE PASSWORD ── */}
//       <div className="cyber-card anim" style={{ animationDelay: '0.15s', position: 'relative', zIndex: 1 }}>
//         <div className="card-title" style={{ '--bg': '#ffb84d' } as any}>🔐 Parolni o'zgartirish</div>
//         <form onSubmit={handleChangePassword}>
//           <div className="form-group">
//             <label className="form-label">Joriy parol <span className="text-red-400">*</span></label>
//             <div className="pass-wrap">
//               <input className="form-input" type={showPass ? 'text' : 'password'} placeholder="••••••••" value={passForm.currentPassword} onChange={e => setPassForm(f => ({...f, currentPassword: e.target.value}))} style={{ paddingRight: 40 }} />
//               <button type="button" className="pass-toggle" onClick={() => setShowPass(p => !p)}>
//                 {showPass ? (
//                   <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
//                 ) : (
//                   <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
//                 )}
//               </button>
//             </div>
//           </div>
//           <div className="form-row">
//             <div className="form-group">
//               <label className="form-label">Yangi parol <span className="text-red-400">*</span></label>
//               <input className="form-input" type="password" placeholder="Kamida 6 belgi" value={passForm.newPassword} onChange={e => setPassForm(f => ({...f, newPassword: e.target.value}))} />
//             </div>
//             <div className="form-group">
//               <label className="form-label">Yangi parol (takror) <span className="text-red-400">*</span></label>
//               <input className="form-input" type="password" placeholder="Takrorlang" value={passForm.confirmPassword} onChange={e => setPassForm(f => ({...f, confirmPassword: e.target.value}))} />
//             </div>
//           </div>
//           {passErr && <div className="error-text">⚠️ {passErr}</div>}
//           {success && <div className="success-text">✅ {success}</div>}
//           <button type="submit" className="btn btn-warning" disabled={passSaving}>
//             {passSaving ? '⏳ Saqlanmoqda...' : passSaved ? '✓ Yangilandi' : '🔑 Parolni yangilash'}
//           </button>
//         </form>
//       </div>

//       {/* ── LOGOUT ── */}
//       <div className="cyber-card anim" style={{ animationDelay: '0.2s', position: 'relative', zIndex: 1, textAlign: 'center', borderColor: 'rgba(255,60,120,0.1)' }}>
//         <button className="btn btn-danger" onClick={handleLogout} style={{ width: '100%', height: 44 }}>
//           <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
//           Tizimdan chiqish
//         </button>
//       </div>
//     </div>
//   );
// }

// edu-flow-web/app/dashboard/profile/page.tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import {
  UserCircleIcon,
  PhoneIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  PencilSquareIcon,
  ArrowLeftIcon,
  ArrowRightOnRectangleIcon,
  Cog6ToothIcon,
} from '@heroicons/react/24/outline';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#060b14] p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin mx-auto shadow-[0_0_30px_rgba(0,245,255,0.1)]" />
          <p className="text-gray-400 mt-4 text-sm font-mono animate-pulse">Yuklanmoqda...</p>
        </div>
      </div>
    );
  }

  const roleColors: Record<string, string> = {
    SUPER_ADMIN: '#ff3c78',
    ADMIN: '#ffb84d',
    TEACHER: '#00d4ff',
    ACCOUNTANT: '#00ff88',
    STUDENT: '#a78bfa',
  };

  const roleLabels: Record<string, string> = {
    SUPER_ADMIN: '👑 Super Admin',
    ADMIN: '⚙️ Admin',
    TEACHER: '👩‍🏫 O\'qituvchi',
    ACCOUNTANT: '💳 Buxgalter',
    STUDENT: '👨‍🎓 Talaba',
  };

  const roleColor = roleColors[user.role] || '#00d4ff';

  const handleLogout = () => {
    logout();
    router.push('/auth/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#060b14] via-[#0a0f1f] to-[#060b14] p-6">
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes glowPulse {
          0%, 100% { box-shadow: 0 0 20px rgba(0,212,255,0.05); }
          50% { box-shadow: 0 0 40px rgba(0,212,255,0.12); }
        }
        .anim { animation: fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both; }
        .profile-card {
          background: rgba(10,14,24,0.6);
          border: 1px solid rgba(0,212,255,0.04);
          border-radius: 20px;
          backdrop-filter: blur(16px);
          padding: 24px;
          transition: all 0.3s ease;
        }
        .profile-card:hover {
          border-color: rgba(0,212,255,0.08);
          box-shadow: 0 8px 40px rgba(0,0,0,0.3);
        }
        .avatar-large {
          width: 80px;
          height: 80px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: 700;
          color: #fff;
          margin: 0 auto 16px;
        }
        .info-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1px solid rgba(0,212,255,0.04);
          background: rgba(0,212,255,0.02);
          transition: all 0.2s;
        }
        .info-row:hover {
          background: rgba(0,212,255,0.04);
          border-color: rgba(0,212,255,0.08);
        }
        .info-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .action-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 16px;
          border-radius: 12px;
          transition: all 0.3s ease;
          font-size: 14px;
          font-weight: 500;
          border: 1px solid transparent;
        }
        .action-btn:hover {
          transform: translateX(4px);
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center justify-between mb-6 anim">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <span className="text-cyan-400 font-mono text-xl">#</span>
            <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Profil
            </span>
            <span className="text-cyan-400 font-mono text-xl animate-pulse">_</span>
          </h1>
          <p className="text-gray-400 text-sm mt-1">Shaxsiy ma'lumotlaringiz</p>
        </div>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 rounded-xl border border-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-800/30 transition-all flex items-center gap-2 text-sm"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Ortga
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-2">
          <div className="profile-card anim" style={{ animationDelay: '0.05s' }}>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div
                className="avatar-large flex-shrink-0"
                style={{
                  background: `linear-gradient(135deg, ${roleColor}, ${roleColor}66)`,
                  boxShadow: `0 4px 30px ${roleColor}33`,
                }}
              >
                {user.firstName?.[0]}
                {user.lastName?.[0]}
              </div>
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-2xl font-bold text-white">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-gray-400 text-sm mt-1 flex items-center justify-center md:justify-start gap-2">
                  <span
                    className="inline-block w-2 h-2 rounded-full animate-pulse"
                    style={{ background: roleColor, boxShadow: `0 0 12px ${roleColor}` }}
                  />
                  {user.role}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 justify-center md:justify-start">
                  <span
                    className="px-3 py-1 rounded-full text-xs font-medium border"
                    style={{
                      color: roleColor,
                      borderColor: `${roleColor}30`,
                      background: `${roleColor}10`,
                    }}
                  >
                    {roleLabels[user.role] || user.role}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-400 border border-green-500/20">
                    {user.isActive ? '✅ Faol' : '❌ Faol emas'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Information */}
          <div className="profile-card anim mt-4" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              Ma'lumotlar
            </h3>

            <div className="space-y-3">
              <div className="info-row">
                <div className="info-icon bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <UserCircleIcon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Ism Familiya</p>
                  <p className="text-sm text-white font-medium">
                    {user.firstName} {user.lastName}
                  </p>
                </div>
              </div>

              <div className="info-row">
                <div className="info-icon bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <PhoneIcon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Telefon</p>
                  <p className="text-sm text-white font-medium">{user.phone}</p>
                </div>
              </div>

              <div className="info-row">
                <div className="info-icon bg-pink-500/10 text-pink-400 border border-pink-500/20">
                  <EnvelopeIcon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Email</p>
                  <p className="text-sm text-white font-medium">
                    {user.email || 'Email kiritilmagan'}
                  </p>
                </div>
              </div>

              <div className="info-row">
                <div className="info-icon bg-green-500/10 text-green-400 border border-green-500/20">
                  <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Rol</p>
                  <p className="text-sm text-white font-medium">{user.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div>
          <div className="profile-card anim" style={{ animationDelay: '0.15s' }}>
            <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <PencilSquareIcon className="w-4 h-4" />
              Amallar
            </h3>

            <div className="space-y-3">
              <button
                onClick={() => router.push('/dashboard/settings')}
                className="action-btn text-cyan-400 border-cyan-500/20 hover:bg-cyan-500/10"
              >
                <Cog6ToothIcon className="w-5 h-5" />
                Sozlamalar
              </button>

              <button
                onClick={handleLogout}
                className="action-btn text-red-400 border-red-500/20 hover:bg-red-500/10"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5" />
                Chiqish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}