'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import styles from './login.module.css';

export default function LoginPage() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  const sceneRef = useRef<HTMLDivElement>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>,
  ) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Email va password kiriting');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const result = await authService.login(
        email,
        password,
      );

      console.log('LOGIN RESULT:', result);

      setUser(result.user);

      router.push('/dashboard');
    } catch (err: any) {
      console.error(err);

      setError(
        err?.response?.data?.message?.message ||
          err?.response?.data?.message ||
          'Login failed',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const el = sceneRef.current;

    if (!el) return;

    const move = (e: MouseEvent) => {
      const x =
        (e.clientX / window.innerWidth - 0.5) * 30;

      const y =
        (e.clientY / window.innerHeight - 0.5) * 30;

      el.style.setProperty('--x', `${x}px`);
      el.style.setProperty('--y', `${y}px`);
    };

    window.addEventListener('mousemove', move);

    return () => {
      window.removeEventListener('mousemove', move);
    };
  }, []);

  return (
    <div className={styles.page}>
      <div className={styles.noise}></div>

      <div className={styles.lightBeam}></div>

      <div className={styles.wrapper}>
        <form
          className={styles.card}
          onSubmit={handleLogin}
        >
          <div className={styles.logoRow}>
            <div className={styles.logo}></div>
            <span>EduFlow</span>
          </div>

          <h1>Welcome back</h1>

          <p>
            Sign in to continue your learning
            journey
          </p>

          <input
            className={styles.input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <input
            className={styles.input}
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          {error && (
            <div className={styles.error}>
              {error}
            </div>
          )}

          <button
            className={styles.button}
            type="submit"
            disabled={loading}
          >
            {loading
              ? 'Authenticating...'
              : 'Sign in'}
          </button>

          <div className={styles.bottomText}>
            Forgot password?
          </div>
        </form>

        <div
          ref={sceneRef}
          className={styles.scene}
        >
          <div className={styles.glow}></div>

          <div className={styles.glass1}></div>
          <div className={styles.glass2}></div>
          <div className={styles.glass3}></div>

          <div className={styles.orbBlue}></div>
          <div className={styles.orbPurple}></div>
          <div className={styles.orbGreen}></div>

          <div className={styles.dashboardMock}>
            <div className={styles.mockHeader}></div>
            <div className={styles.mockLine}></div>
            <div className={styles.mockLine2}></div>
          </div>
        </div>
      </div>
    </div>
  );
}