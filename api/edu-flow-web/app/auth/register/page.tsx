'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { authService } from '@/services/auth.service';

export default function RegisterPage() {
  const router = useRouter();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    try {
      setLoading(true);
      setError(null);

      await authService.login(email, password);
      // TODO: implement proper registration flow
      // Keeping build passing for now.

      router.push('/login');
    } catch {
      setError('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-6 rounded-xl w-[360px] space-y-3">

        <h1 className="text-xl font-bold">
          Create Account
        </h1>

        <input
          className="border p-2 w-full rounded"
          placeholder="First name"
          onChange={(e) => setFirstName(e.target.value)}
        />

        <input
          className="border p-2 w-full rounded"
          placeholder="Last name"
          onChange={(e) => setLastName(e.target.value)}
        />

        <input
          className="border p-2 w-full rounded"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="border p-2 w-full rounded"
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <p className="text-sm text-red-500">
            {error}
          </p>
        )}

        <button
          onClick={handleRegister}
          disabled={loading}
          className="bg-blue-600 text-white w-full py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Creating...' : 'Sign up'}
        </button>

        <p className="text-sm text-center text-gray-500">
          Already have an account?{' '}
          <a href="/login" className="text-blue-600 underline">
            Sign in
          </a>
        </p>

      </div>

    </div>
  );
}