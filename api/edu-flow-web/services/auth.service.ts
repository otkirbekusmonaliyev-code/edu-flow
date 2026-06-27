import { api } from '@/lib/api';

type LoginApiResponse = {
  success: boolean;
  data: {
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: string;
    };
    accessToken: string;
    refreshToken: string;
  };
};

function setCookie(name: string, value: string, days: number) {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);

  document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
}

function deleteCookie(name: string) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

export const authService = {
  async login(email: string, password: string) {
    const res = await api.post<LoginApiResponse>('/auth/login', {
      email,
      password,
    });

    const { user, accessToken, refreshToken } = res.data.data;

    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      setCookie('accessToken', accessToken, 1);
    }

    return { user, accessToken, refreshToken };
  },

  async me() {
    const res = await api.get('/auth/me');
    return res.data.data;
  },

  async logout() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');

      deleteCookie('accessToken');
    }

    await api.post('/auth/logout');
  },
};