// edu-flow-web/services/api.ts
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Login va register endpointlarida token yubormaslik
    if (config.url?.includes('/auth/login') || config.url?.includes('/auth/register')) {
      return config;
    }
    
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 xatolikda logout qilish
    if (error?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/auth/login')) {
        window.location.href = '/auth/login';
      }
    }
    
    const errorData = error?.response?.data;
    let errorMessage = 'Server bilan bog\'lanishda xatolik';
    
    if (errorData?.message?.message) {
      errorMessage = errorData.message.message;
    } else if (errorData?.message) {
      errorMessage = typeof errorData.message === 'string' 
        ? errorData.message 
        : JSON.stringify(errorData.message);
    } else if (error?.message) {
      errorMessage = error.message;
    }
    
    console.error('❌ API Error:', {
      status: error?.response?.status,
      message: errorMessage,
      data: errorData,
    });
    
    const customError = new Error(errorMessage);
    (customError as any).status = error?.response?.status;
    return Promise.reject(customError);
  }
);