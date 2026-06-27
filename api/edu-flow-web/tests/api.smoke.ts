import { api } from '@/lib/api';

export async function testApiHealth() {
  try {
    const res = await api.get('/health');

    console.log('✅ API HEALTH OK:', res.status);

    return true;
  } catch (err) {
    console.error('❌ API HEALTH FAILED');
    return false;
  }
}