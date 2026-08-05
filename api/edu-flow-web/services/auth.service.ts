// edu-flow-web/services/auth.service.ts
import { api } from './api';

export const authService = {
  async login(phone: string, password: string) {
    try {
      const response = await api.post('/auth/login', { phone, password });
      const responseData = response.data?.data || response.data;

      const accessToken = responseData?.accessToken;
      const user = responseData?.user;

      if (accessToken) {
        // localStorage ga saqlash
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('user', JSON.stringify(user));

        // ✅ Cookie ga saqlash (middleware tekshirishi uchun)
        document.cookie = `accessToken=${accessToken}; path=/; max-age=604800; SameSite=Lax`;

        return { accessToken, user };
      }

      throw new Error('Token olinmadi');
    } catch (error: any) {
      console.error('❌ Login error:', error);
      throw error;
    }
  },

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    document.cookie = 'accessToken=; path=/; max-age=0';
    window.location.href = '/auth/login';
  },

  getUser() {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('accessToken');
  },

  isAuthenticated() {
    return !!this.getToken();
  },
};