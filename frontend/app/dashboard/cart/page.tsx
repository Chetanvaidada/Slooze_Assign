'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, formatMoney } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart-context';
import type { Cart, PaymentMethod } from '@/lib/types';
import './cart.css';

export default function CartPage() {
  const router = useRouter();
  const { canCheckout } = useAuth();
  const { refreshCart } = useCart();
  const [cart, setCart] = useState<Cart | null>(null);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await api<Cart>('/cart');
      setCart(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cart');
    }
  }, []);

  useEffect(() => {
    load();
    if (canCheckout) {
      api<PaymentMethod[]>('/payment-methods')
        .then((pms) => {
          setPaymentMethods(pms);
          if (pms[0]) setPaymentMethodId(pms[0].id);
        })
        .catch(() => {});
    }
  }, [load, canCheckout]);

  async function updateQty(menuItemId: string, quantity: number) {
    setBusy(true);
    try {
      await api(`/cart/items/${menuItemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      });
      await load();
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(menuItemId: string) {
    setBusy(true);
    try {
      await api(`/cart/items/${menuItemId}`, { method: 'DELETE' });
      await load();
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Remove failed');
    } finally {
      setBusy(false);
    }
  }

  async function checkout() {
    if (!paymentMethodId) {
      setError('Select a payment method');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({ paymentMethodId }),
      });
      setMessage('Order placed');
      await refreshCart();
      router.push('/dashboard/orders');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setBusy(false);
    }
  }

  if (!cart) {
    return <p className="cart__loading">Loading cart…</p>;
  }

  const country = cart.items[0]?.country;

  return (
    <div>
      <h1 className="cart__title">Cart</h1>
      {message && (
        <p className="cart__msg--success">
          {message}
        </p>
      )}
      {error && (
        <p className="cart__msg--error">
          {error}
        </p>
      )}

      {cart.items.length === 0 ? (
        <p className="cart__empty">Your cart is empty.</p>
      ) : (
        <>
          <ul className="cart__items">
            {cart.items.map((item) => (
              <li
                key={item.menuItemId}
                className="cart__item"
              >
                <div>
                  <p className="cart__item-name">{item.name}</p>
                  <p className="cart__item-restaurant">{item.restaurantName}</p>
                </div>
                <div className="cart__item-controls">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    disabled={busy}
                    onChange={(e) =>
                      updateQty(item.menuItemId, Number(e.target.value))
                    }
                    className="cart__qty-input"
                  />
                  <span>{formatMoney(item.lineTotalCents, item.country)}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => removeItem(item.menuItemId)}
                    className="cart__remove-btn"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="cart__total">
            Total: {formatMoney(cart.totalCents, country)}
          </p>

          {canCheckout ? (
            <div className="cart__checkout-box">
              <label className="cart__payment-label">
                <span className="cart__payment-label-text">Payment method</span>
                <select
                  value={paymentMethodId}
                  onChange={(e) => setPaymentMethodId(e.target.value)}
                  className="cart__payment-select"
                >
                  {paymentMethods.map((pm) => (
                    <option key={pm.id} value={pm.id}>
                      {pm.label} ({pm.brand} ···{pm.last4})
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                disabled={busy}
                onClick={checkout}
                className="cart__checkout-btn"
              >
                Checkout &amp; pay
              </button>
            </div>
          ) : (
            <p className="cart__member-notice">
              Members can add items but cannot checkout (Manager or Admin
              required).
            </p>
          )}
        </>
      )}
    </div>
  );
}
