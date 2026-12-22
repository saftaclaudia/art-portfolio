# Art Portfolio & Shop – Claudia Popescu 🎨

A personal art portfolio and online shop for original watercolor, acrylic, and digital artworks. Visitors can browse the gallery, read about each piece, choose the original (with or without a frame), and place an order through the site. Print sales are built in but currently paused.

## 🌐 Live Demo

[claudiapopescuart.com](https://claudiapopescuart.com)

## 🚀 Tech Stack

- Next.js (App Router) + React
- Tailwind CSS
- Framer Motion
- Per-page SEO and link-preview tags built on the server with the Next.js Metadata API
- Supabase (PostgreSQL database, auth, file storage, row level security)
- EmailJS (order and contact notifications)
- @dnd-kit (drag-and-drop reordering in admin)
- Deployed on Vercel, with Vercel Web Analytics (visit statistics, no cookies)

## Screenshots

|                   Home                   |                        Gallery                        |
| :--------------------------------------: | :---------------------------------------------------: |
| ![Home page](docs/screenshots/home.webp) | ![Gallery of artworks](docs/screenshots/gallery.webp) |

|                              Product page                               |                          Cart                          |
| :---------------------------------------------------------------------: | :----------------------------------------------------: |
| ![Product page with details and options](docs/screenshots/product.webp) | ![Cart with order summary](docs/screenshots/cart.webp) |

|                          Commissions                          |
| :-----------------------------------------------------------: |
| ![Custom commissions page](docs/screenshots/commissions.webp) |

Live site: https://claudiapopescuart.com

## ✨ Features

### Storefront

- Responsive design with a modern, warm palette matched to the logo: a white background, warm greys and one soft light-blue turquoise accent for buttons, links, handwritten titles and prices
- All prices are in euro (€); an artwork without a price shows "Price on request"
- Gallery with filtering by medium (watercolor / acrylic / digital)
- Uniform square gallery cards showing title, price, medium, and size; the price adapts to availability (`€50` or `Sold`, and `Prints from €25` when print sales are on)
- Each card is a single accessible link that opens the artwork, with a swipeable image carousel inside
- Product pages with shareable URLs:
  - Main image in a frame shaped like the artwork's main photo, so it keeps the same size when switching photos (other shapes get a sand-colored mat), thumbnails, and a full-screen lightbox with keyboard controls
  - Clear text hierarchy: title, price, story (split into paragraphs), and a short details list
  - Options for the original, an optional frame, and (when print sales are on) print sizes with a quantity selector
  - Digital works are sold as a "Digital Master File" (no frame option)
  - Delivery, returns, and materials information that adapts to what is actually for sale (physical vs. digital)
  - "You may also like" suggestions and Previous / Next navigation between artworks
- Shopping cart persisted in local storage; originals are one of a kind and cannot be added twice
- Visitors get a confirmation email right after sending: buyers with their order and shipping address, contact messages with a copy of the message
- Checkout by email request: the order email lists each item with its variant, quantity, and subtotal, plus the shipping address, country, and a notes field (framing, signature, gift message)
- Commissions page explaining how custom work is ordered (idea, quote, sketch approval, painting and delivery), with a starting price and typical turnaround
- Contact form with an inquiry type (general question, order question, commission request); the Commissions page links to it with "Commission request" already selected
- Checkout and contact fields work with browser autofill and screen readers
- Spam protection on the contact and order forms, without a captcha: a hidden field that only bots fill in (they get a fake "sent" and nothing is emailed), and a check that the form wasn't sent within 3 seconds of opening the page (a person that fast is asked to press again, so a real message is never lost)
- A "Page not found" page for unknown addresses, with a link back to the gallery
- After a new deploy, a visitor who still has the old version open gets the new one with a single automatic reload instead of a blank page
- SEO: per-page meta tags (title, description, Open Graph), `Product` structured data (JSON-LD) with price and availability on every artwork page, `robots.txt`, and `sitemap.xml`

### Admin

- Login-protected panel with password reset and an account page (display name, change password)
- Add, edit, and delete artworks, with multi-image upload (images are resized in the browser before upload)
- Every uploaded image also gets a small copy (max 800 px, WebP) in `thumbs/` in the bucket. The gallery, suggestions, cart and admin list load these small copies, so the gallery downloads about 2.4 MB instead of about 21 MB. If a small copy is missing, the full image is shown instead. A "Create missing small images" button in the admin makes them for older uploads
- Up to three print sizes per artwork, a size field, a story, and a one-per-line "details" list
- Artworks grouped by medium, with drag-and-drop reordering within each group
- Admin pages are code-split, so public visitors never download the admin code

### Configuration

`src/config.js` holds a feature flag, `SELL_PRINTS`, that turns print sales on or off without touching any data. It is currently off. It also holds `SITE_URL`, the public address used for absolute URLs in structured data.

## 🧱 Project Structure

```
src/
├── app/          Next.js routes: one page.jsx per address, layout.jsx, sitemap.js, robots.js
├── views/        ProductPage, CartPage, CheckoutPage, OrderConfirmedPage, About, Commissions, Contact, Admin* pages…
├── components/   Header, Footer, Gallery, ProductInfo, SimilarArtworks, ArtworkPager, ProtectedRoute…
├── lib/          metadata.js (title, description and link-preview tags for each page)
├── context/      Cart and Auth providers, with custom hooks (useCart, useAuth)
├── utils/        price.js (euro formatting), images.js and thumbnails.js (small gallery images)
├── config.js     Shop feature flags and site URL
└── supabaseClient.js
```

## 🛠️ Getting Started

**1. Clone the repo and install dependencies**

```bash
npm install
```

**2. Create a `.env` file in the project root**

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_EMAILJS_SERVICE_ID=...
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=...
NEXT_PUBLIC_EMAILJS_REPLY_TEMPLATE_ID=...
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=...
```

The older `VITE_*` names from the Vite version of the site are still accepted for now (`next.config.mjs` copies them).

The free EmailJS plan allows two templates, so both are generic and the site writes the text (`src/utils/email.js`):

- `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`: the email to the artist, for contact messages and orders. Subject `{{subject}}`, content `{{message}}`, Reply-To `{{email}}`.
- `NEXT_PUBLIC_EMAILJS_REPLY_TEMPLATE_ID`: the email to the visitor (order confirmation, or a "thanks for your message" with a copy of it), sent by the site right after the first one. To Email `{{email}}`, subject `{{reply_subject}}`, content `{{reply_message}}` (in an element with `white-space: pre-line`, so line breaks show). Keep EmailJS's own Auto-Reply switched off: it sent this email with an empty body.

`{{name}}`, `{{email}}`, `{{inquiry_type}}` (contact) and `{{order_summary}}` (orders) are sent too.

The reply is signed with the site address (`SITE_URL` from `src/config.js`) as plain text. Don't use a `*.vercel.app` address there: Yahoo sent replies linking to one to spam.

**3. Run the dev server**

```bash
npm run dev
```

## 🗄️ Database

Artworks live in a Supabase table called `artworks`:

`title`, `description`, `details` (text, one detail per line), `medium`, `price`, `artist`, `image_url`, `images` (jsonb array of additional image URLs), `slug`, `in_stock`, `dimensions`, `print_options` (jsonb array of `{ size, price }`), `sort_order`, `created_at`.

Images are stored in a public Supabase Storage bucket.

## 🔐 Security

- **Row Level Security (RLS)** is enabled: anyone can read artworks, but only authenticated users can insert, update, or delete. Storage has its own policies with the same split.
- The Supabase `anon` key is shipped to the browser by design. Access control comes from the RLS policies, not from hiding the key.
- The `/admin` routes are protected in the interface by a route guard, but that is only a convenience: the database enforces the real rules.
- `.env` is git-ignored. Environment variables are also configured in Vercel.

## 📌 Known Limitations

- Orders are placed by email request, with no online payment. Shipping and framing costs are confirmed manually by email before payment, so they are not included in the cart total.
- Cart prices are stored in the browser. A payment-enabled version would recompute prices on the server at checkout.
- `sitemap.xml` (`src/app/sitemap.js`) lists the fixed pages and one entry per artwork. It is rebuilt at most once an hour, so a new artwork can take up to an hour to appear in it. If Supabase can't be reached, only the fixed pages are listed.
- Link previews (Facebook, WhatsApp, etc.) don't run JavaScript, so each artwork's title, description and image are put in the HTML by the server (`generateMetadata` in `src/app/gallery/[slug]/page.jsx`), read from Supabase on each request.
- The artwork page itself, and its structured data, are still loaded in the browser after the page opens, so search engines may not always use the structured data for rich results. Loading the artwork on the server would make it reliable.

## 🚀 Deployment

The site is deployed on Vercel, connected to this repo: every push to `main` triggers an automatic redeploy. Environment variables are set in the Vercel project settings, and changing one requires a redeploy.

From the Vite version, a Postgres trigger on the `artworks` table still calls a Vercel Deploy Hook (through the `pg_net` extension) when an artwork is added or deleted, or when its slug, title, description, main image or medium changes. Reordering artworks does not trigger a rebuild. The hook URL is kept only in the database function `public.redeploy_site()`, not in this repo; to change it, create a new hook in Vercel (Settings → Git → Deploy Hooks) and update the URL in that function. With Next.js the rebuild is no longer needed (link previews are made on each request and the sitemap refreshes every hour), so the trigger and the hook can be removed.

The custom domain `claudiapopescuart.com` is managed in Vercel (Settings → Domains). `www` and the old `art-portfolio-smoky.vercel.app` address redirect to it. Visit statistics are in the Vercel project's Analytics tab; `/admin` pages are not counted.
