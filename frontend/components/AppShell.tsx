'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart-context';
import './AppShell.css';

const allLinks = [
  { href: '/dashboard/restaurants', label: 'Restaurants', requiresCheckout: false },
  { href: '/dashboard/cart', label: 'Cart', requiresCheckout: false },
  { href: '/dashboard/orders', label: 'Orders', requiresCheckout: true },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, canManagePayments, canCheckout } = useAuth();
  const { cartCount } = useCart();

  const links = allLinks.filter((l) => !l.requiresCheckout || canCheckout);

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div className="app-shell__header-inner">
          <div>
            <p className="app-shell__brand-name">Slooze Food</p>
            <p className="app-shell__brand-sub">
              {user?.name} · {user?.role}
              {user?.country ? ` · ${user.country}` : ''}
            </p>
          </div>
          <nav className="app-shell__nav">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`app-shell__nav-link ${
                  pathname === link.href ? 'app-shell__nav-link--active' : ''
                }`}
              >
                {link.label}
                {link.href === '/dashboard/cart' && cartCount > 0 && (
                  <span className="app-shell__cart-badge">{cartCount}</span>
                )}
              </Link>
            ))}
            {canManagePayments && (
              <Link
                href="/dashboard/payments"
                className={`app-shell__nav-link ${
                  pathname === '/dashboard/payments' ? 'app-shell__nav-link--active' : ''
                }`}
              >
                Payments
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="app-shell__logout-btn"
            >
              Logout
            </button>
          </nav>
        </div>
      </header>
      <main className="app-shell__main">{children}</main>
    </div>
  );
}
