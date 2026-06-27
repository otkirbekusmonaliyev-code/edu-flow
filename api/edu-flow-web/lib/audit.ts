export function auditLog(action: string, payload?: any) {
  if (typeof window === 'undefined') return;

  const log = {
    action,
    payload,
    time: new Date().toISOString(),
  };

  console.log('[AUDIT]', log);

  // backendga yuborish mumkin
}