'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { PaymentMethod } from '@/lib/types';
import './payments.css';

/* Users who can place orders (Admin + Managers only — members cannot order) */
const ASSIGNABLE_USERS = [
  { id: 'user-1', name: 'Nick Fury', info: 'Admin' },
  { id: 'user-2', name: 'Captain Marvel', info: 'Manager · India' },
  { id: 'user-3', name: 'Captain America', info: 'Manager · US' },
];

function getUserDisplay(userId: string): string {
  const u = ASSIGNABLE_USERS.find((u) => u.id === userId);
  return u ? `${u.name} (${u.info})` : userId;
}

export default function PaymentsPage() {
  const router = useRouter();
  const { canManagePayments } = useAuth();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState(ASSIGNABLE_USERS[0].id);
  const [label, setLabel] = useState('');
  const [last4, setLast4] = useState('');
  const [brand, setBrand] = useState('Visa');

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await api<PaymentMethod[]>('/payment-methods');
      setMethods(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    }
  }, []);

  useEffect(() => {
    if (!canManagePayments) {
      router.replace('/dashboard/restaurants');
      return;
    }
    load();
  }, [canManagePayments, load, router]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await api('/payment-methods', {
        method: 'POST',
        body: JSON.stringify({ userId, label, last4, brand }),
      });
      setLabel('');
      setLast4('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  async function onDelete(id: string) {
    if (!confirm('Delete this payment method?')) return;
    try {
      await api(`/payment-methods/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  if (!canManagePayments) {
    return null;
  }

  return (
    <div>
      <h1 className="payments__title">Payment methods</h1>
      <p className="payments__subtitle">Admin only — add or remove cards for any user.</p>
      {error && (
        <p className="payments__error">
          {error}
        </p>
      )}

      <form
        onSubmit={onCreate}
        className="payments__form"
      >
        <h2 className="payments__form-heading">Add payment method</h2>
        <label className="payments__label">
          Assign to user
          <select
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="payments__input"
          >
            {ASSIGNABLE_USERS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} — {u.info}
              </option>
            ))}
          </select>
        </label>
        <label className="payments__label">
          Card label
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="payments__input"
            placeholder="e.g. Personal Visa"
            required
          />
        </label>
        <label className="payments__label">
          Last 4 digits
          <input
            value={last4}
            onChange={(e) => setLast4(e.target.value)}
            maxLength={4}
            className="payments__input"
            placeholder="e.g. 4242"
            required
          />
        </label>
        <label className="payments__label">
          Card brand
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="payments__input"
          >
            <option value="Visa">Visa</option>
            <option value="Mastercard">Mastercard</option>
            <option value="RuPay">RuPay</option>
            <option value="Amex">Amex</option>
          </select>
        </label>
        <button
          type="submit"
          className="payments__add-btn"
        >
          Add card
        </button>
      </form>

      <ul className="payments__list">
        {methods.map((pm) => (
          <li
            key={pm.id}
            className="payments__method"
          >
            <div className="payments__method-info">
              <span className="payments__method-label">
                {pm.brand} ····{pm.last4}
              </span>
              <span className="payments__method-detail">
                {pm.label} · {getUserDisplay(pm.userId)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onDelete(pm.id)}
              className="payments__delete-btn"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
