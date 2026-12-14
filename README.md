# LOKAEYTE — Full-stack Vercel deployment

This package upgrades the supplied LOKAEYTE HTML prototype into a deployable website with:
- Existing responsive LOKAEYTE frontend preserved.
- Vercel serverless backend endpoints.
- Supabase PostgreSQL database.
- Admin content manager at `/admin.html`.
- CRUD management for businesses, products, events, people and opportunities.
- Public content API used by the Explore, Shop, Radar and People pages.
- Public submission endpoint for future contact/idea forms.

## Important truth about this package

The source design contains sample/demo listings and prototype checkout. Those are not verified real businesses or live events. The shopping bag remains a demonstration and does not take payments. This package does not invent a payment integration or claim the system is already connected to your accounts.

The backend becomes operational after you create a Supabase project, run the SQL schema and add the three environment variables in Vercel. No secret key is included in this ZIP.

## 1. Create the database

1. Create a project at https://supabase.com.
2. Open **SQL Editor** in the Supabase dashboard.
3. Open `sql/schema.sql` from this package, copy all its contents and run it.
4. In Supabase **Project Settings → API**, copy:
   - Project URL
   - `service_role` secret key (not the anon key)

The database tables are: `businesses`, `products`, `people`, `events`, `opportunities`, `submissions`.

## 2. Add Vercel environment variables

1. Push this folder to a GitHub repository.
2. Import the repository into https://vercel.com.
3. Framework preset: **Other**. Root directory: project root.
4. In **Project → Settings → Environment Variables**, add:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service_role key |
| `ADMIN_API_KEY` | A long random private secret |

Add them for Production (and Preview/Development if needed), then redeploy.

Generate a strong admin secret locally with:
`node -e "console.log(require('crypto').randomBytes(40).toString('hex'))"`

Never put the service-role key or admin key in frontend JavaScript, GitHub, screenshots or public messages.

## 3. Open the website and admin

- Public site: `https://YOUR-DOMAIN.vercel.app/`
- Admin: `https://YOUR-DOMAIN.vercel.app/admin.html`

Enter the `ADMIN_API_KEY` value in the admin page. You can create, load, update and delete records. Keep the key private and use it only on a trusted device. The admin page stores it in session storage for the current browser tab/session.

## 4. Add your first content

In Admin → Content type → Businesses, paste an example like this into Record data:

```json
{
  "name": "Your real business name",
  "category": "Food & Drink",
  "area": "Yaba",
  "description": "A short, accurate description.",
  "image_url": "https://example.com/public-image.jpg",
  "price_level": "₦₦",
  "tag": "Featured",
  "website_url": "https://example.com",
  "instagram_url": "https://instagram.com/example",
  "is_published": true
}
```

Choose **Create new**. The business will appear in the Explore/Radar content after the next API fetch. The same pattern applies to products, people, events and opportunities. Use publicly accessible HTTPS image URLs.

## 5. API routes

- `GET /api/content` — public content feed.
- `GET /api/admin?table=businesses` — admin list.
- `POST /api/admin?table=businesses` — create record.
- `PATCH /api/admin?table=businesses&id=UUID` — update record.
- `DELETE /api/admin?table=businesses&id=UUID` — delete record.
- `POST /api/submit` — save a public submission.

Admin endpoints require the `x-admin-key` request header. Supported `table` values: `businesses`, `products`, `people`, `events`, `opportunities`.

## 6. Local development

Requires Node.js 20 or newer and the Vercel CLI.

```bash
npm install -g vercel
vercel dev
```

Create a local `.env` file using `.env.example` as a guide. Do not commit `.env`.

## Deployment notes / limitations to address before public launch

1. **Admin security:** This starter uses a single shared admin API key. Restrict access to trusted administrators, use a strong random key, rotate it if exposed, and consider replacing it with Supabase Auth + role-based access before adding multiple staff members.
2. **Public content filtering:** The public API returns rows from the content tables. Only add content intended for public display. `is_published` is stored for workflow; this starter does not yet filter unpublished rows automatically.
3. **Forms:** `/api/submit` is ready for a form to call, but the supplied prototype does not yet contain a fully wired submission form.
4. **Payments:** Checkout is still demo-only. Before taking money, integrate a payment provider such as Paystack/Flutterwave with verified server-side payment webhooks and order records.
5. **Images:** Use a proper image hosting/storage service for uploads; this version accepts public image URLs.
6. **Sample content:** Existing prototype cards, dates, prices, people and business names are illustrative. Replace them with verified information before launch.
7. **Testing:** After deployment, test each CRUD operation, refresh the public pages, and inspect Vercel Function Logs. Confirm database connectivity before announcing the site.

## Project structure

```text
lokaeyte-fullstack-vercel/
├── api/
│   ├── admin.js
│   ├── content.js
│   └── submit.js
├── public/
├── sql/
│   └── schema.sql
├── index.html
├── admin.html
├── favicon.svg
├── robots.txt
├── vercel.json
├── .env.example
└── README.md
```
