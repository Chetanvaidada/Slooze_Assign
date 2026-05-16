# Architecture & Design

This document covers the technical architecture, access control, and API endpoints for the Slooze take-home challenge.

## Tech stack

| Layer | Choice |
|-------|--------|
| API | **NestJS** REST (`/api/*`) |
| UI | **Next.js** (minimal App Router) |
| Auth | JWT + role guards |
| Data | In-memory seed  |

## Project layout

```
backend/src/     NestJS REST API
frontend/app/    Next.js pages (login + dashboard)
```

## Demo users

All accounts use password: **`password123`**

| User | Email | Role | Country |
|------|-------|------|---------|
| Nick Fury | nick.fury@slooze.xyz | Admin | — (global) |
| Captain Marvel | captain.marvel@slooze.xyz | Manager | India |
| Captain America | captain.america@slooze.xyz | Manager | America |
| Thanos | thanos@slooze.xyz | Member | India |
| Thor | thor@slooze.xyz | Member | India |
| Travis | travis@slooze.xyz | Member | America |

## Auth

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "thanos@slooze.xyz", "password": "password123" }
```

Use the returned `accessToken` as:

```http
Authorization: Bearer <token>
```

`GET /api/auth/me` — current user profile from JWT.

## REST endpoints

**Note:** For interactive API testing, start the backend and visit **http://localhost:3000/api/docs** for the Swagger UI.

| Method | Path | Roles | Notes |
|--------|------|-------|-------|
| GET | `/api/restaurants` | All | Country-filtered (Re-BAC) |
| GET | `/api/restaurants/:id` | All | |
| GET | `/api/restaurants/:id/menu` | All | |
| GET | `/api/cart` | All | |
| POST | `/api/cart/items` | All | `{ menuItemId, quantity }` |
| PATCH | `/api/cart/items/:menuItemId` | All | `{ quantity }` |
| DELETE | `/api/cart/items/:menuItemId` | All | |
| GET | `/api/orders` | All | Scoped by role/country |
| GET | `/api/orders/:id` | All | |
| POST | `/api/orders/checkout` | Admin, Manager | `{ paymentMethodId }` |
| POST | `/api/orders/:id/cancel` | Admin, Manager | |
| GET | `/api/payment-methods` | All | View scope varies by role |
| GET | `/api/payment-methods/:id` | All | |
| POST | `/api/payment-methods` | Admin | Create for a user |
| PATCH | `/api/payment-methods/:id` | Admin | |
| DELETE | `/api/payment-methods/:id` | Admin | |

### Role matrix (assignment)

| Feature | Admin | Manager | Member |
|---------|:-----:|:-------:|:------:|
| View restaurants & menu | ✅ | ✅ | ✅ |
| Add items to cart | ✅ | ✅ | ✅ |
| Checkout & pay | ✅ | ✅ | ❌ |
| Cancel order | ✅ | ✅ | ❌ |
| Manage payment methods | ✅ | ❌ | ❌ |

### Re-BAC (bonus)

- **Managers & members** only see restaurants (and place cart items) in their country.
- **Managers** see orders in their country; **members** see only their own orders.
- **Admins** are org-wide.

## Example flow (Manager — India)

1. Login as `captain.marvel@slooze.xyz`
2. `GET /api/restaurants` — only India venues
3. `POST /api/cart/items` with `{ "menuItemId": "item-india-1", "quantity": 2 }`
4. `POST /api/orders/checkout` with `{ "paymentMethodId": "pm-2" }`

A member (`thanos@slooze.xyz`) can add to cart but receives **403** on checkout.

## Frontend (minimal)

After login, use the nav to:

1. **Restaurants** — browse country-scoped menus and add to cart  
2. **Cart** — update quantities; checkout if Manager/Admin  
3. **Orders** — view and cancel (Manager/Admin)  
4. **Payments** — admin-only payment method management  

Use the quick-login buttons on the sign-in page to switch demo users.
