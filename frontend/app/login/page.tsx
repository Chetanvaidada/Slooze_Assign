'use client';

import { FormEvent, useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { DEMO_PASSWORD, DEMO_USERS } from '@/lib/demo-users';
import './login.css';

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, login } = useAuth();
  const [email, setEmail] = useState<string>(DEMO_USERS[0].email);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace('/dashboard/restaurants');
    }
  }, [loading, user, router]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login">
      <div className="login__card">
        <div className="login__brand">
          <Image
            src="/FFFFFF-1.png"
            alt="Slooze"
            width={120}
            height={40}
            className="login__logo"
            priority
          />
          <h1 className="login__heading">Sign in</h1>
        </div>

        <form onSubmit={onSubmit} className="login__form">
          <label className="login__label">
            <span className="login__label-text">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login__input"
              required
            />
          </label>
          <label className="login__label">
            <span className="login__label-text">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login__input"
              required
            />
          </label>

          {error && (
            <p className="login__error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="login__submit"
          >
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="login__quick">
          <p className="login__quick-title">Quick login</p>
          <div className="login__quick-list">
            {DEMO_USERS.map((u) => (
              <button
                key={u.email}
                type="button"
                onClick={() => setEmail(u.email)}
                className="login__quick-btn"
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
