'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, formatMoney } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import type { Order } from '@/lib/types';
import './orders.css';

export default function OrdersPage() {
  const { canCancelOrders } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await api<Order[]>('/orders');
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function cancelOrder(id: string) {
    setBusyId(id);
    try {
      await api(`/orders/${id}/cancel`, { method: 'POST' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cancel failed');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <h1 className="orders__title">Orders</h1>
      {error && (
        <p className="orders__error">
          {error}
        </p>
      )}
      {orders.length === 0 ? (
        <p className="orders__empty">No orders yet.</p>
      ) : (
        <ul className="orders__list">
          {orders.map((order) => (
            <li
              key={order.id}
              className="order-card"
            >
              <div className="order-card__header">
                <span className="order-card__id">{order.id}</span>
                <span
                  className={`order-card__status ${
                    order.status === 'CANCELLED'
                      ? 'order-card__status--cancelled'
                      : 'order-card__status--active'
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <p className="order-card__meta">
                {new Date(order.createdAt).toLocaleString()} · {order.country}
              </p>
              <ul className="order-card__items">
                {order.items.map((item) => (
                  <li key={item.menuItemId}>
                    {item.quantity}× {item.name}
                  </li>
                ))}
              </ul>
              <p className="order-card__total">
                {formatMoney(order.totalCents, order.country)}
              </p>
              {canCancelOrders && order.status !== 'CANCELLED' && (
                <button
                  type="button"
                  disabled={busyId === order.id}
                  onClick={() => cancelOrder(order.id)}
                  className="order-card__cancel-btn"
                >
                  Cancel order
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
