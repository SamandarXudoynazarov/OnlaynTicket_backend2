# Onlayn Tikket Backend (Express + MongoDB + Supabase Storage)

## 1) O'rnatish
```bash
npm i
cp .env.example .env
npm run dev
```

## 2) Admin yaratish (seed)
```bash
npm run seed:admin
```

## 3) Muhim eslatmalar
- Supabase Storage bucket `SUPABASE_BUCKET` public bo'lishi kerak (Storage -> Buckets -> public).
- Upload limiti: 5MB (poster/banner).
- Payment MVP: `POST /api/payments/mock` (paid/failed).

## 4) Asosiy endpointlar
- Auth: `/api/auth/*`
- Public Events: `/api/events`
- My: `/api/my/*`
- Organizer: `/api/organizer/*`
- Admin: `/api/admin/*`
- Ads: `/api/ads` (public) va `/api/admin/ads` (admin)

