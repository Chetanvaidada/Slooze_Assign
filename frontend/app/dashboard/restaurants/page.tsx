'use client';

import { useCallback, useEffect, useState } from 'react';
import { api, formatMoney } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import type { Restaurant } from '@/lib/types';
import './restaurants.css';

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const { refreshCart, itemCounts, cartCountry } = useCart();

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await api<Restaurant[]>('/restaurants');
      setRestaurants(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function addToCart(menuItemId: string) {
    setBusyId(menuItemId);
    setMessage('');
    try {
      await api('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ menuItemId, quantity: 1 }),
      });
      setMessage('Added to cart');
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add item');
    } finally {
      setBusyId(null);
    }
  }

  async function decrementItem(menuItemId: string, currentCount: number) {
    setBusyId(menuItemId);
    setMessage('');
    try {
      if (currentCount <= 1) {
        // Remove the item entirely
        await api(`/cart/items/${menuItemId}`, { method: 'DELETE' });
        setMessage('Removed from cart');
      } else {
        // Decrease quantity by 1
        await api(`/cart/items/${menuItemId}`, {
          method: 'PATCH',
          body: JSON.stringify({ quantity: currentCount - 1 }),
        });
      }
      await refreshCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update item');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <h1 className="restaurants__title">Restaurants</h1>
      {message && (
        <p className="restaurants__msg--success">
          {message}
        </p>
      )}
      {error && (
        <p className="restaurants__msg--error">
          {error}
        </p>
      )}
      <div className="restaurants__list">
        {restaurants.map((r) => {
          // Lock this restaurant if cart already has items from the other country
          const isLocked = cartCountry !== null && cartCountry !== r.country;
          return (
            <article
              key={r.id}
              className={`restaurant-card${isLocked ? ' restaurant-card--locked' : ''}`}
            >
              <div className="restaurant-card__header">
                <div>
                  <h2 className="restaurant-card__name">{r.name}</h2>
                  <p className="restaurant-card__description">{r.description}</p>
                </div>
                <span className="restaurant-card__country-badge">
                  {r.country}
                </span>
              </div>
              {isLocked && (
                <p className="restaurant-card__locked-msg">
                  Your cart has items from {cartCountry === 'INDIA' ? 'India' : 'America'}. Remove them to order from here.
                </p>
              )}
              <ul className="menu-list">
                {r.menuItems.map((item) => {
                  const count = itemCounts[item.id] || 0;
                  return (
                    <li
                      key={item.id}
                      className="menu-item"
                    >
                      <div>
                        <p className="menu-item__name">{item.name}</p>
                        <p className="menu-item__desc">{item.description}</p>
                      </div>
                      <div className="menu-item__right">
                        <span className="menu-item__price">
                          {formatMoney(item.priceCents, r.country)}
                        </span>
                        {count > 0 ? (
                          <div className="qty-stepper">
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => decrementItem(item.id, count)}
                              className="qty-stepper__btn qty-stepper__btn--minus"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="qty-stepper__count">{count}</span>
                            <button
                              type="button"
                              disabled={busyId === item.id}
                              onClick={() => addToCart(item.id)}
                              className="qty-stepper__btn qty-stepper__btn--plus"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isLocked || busyId === item.id}
                            onClick={() => addToCart(item.id)}
                            className="add-btn"
                          >
                            Add
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </article>
          );
        })}
      </div>
    </div>
  );
}
