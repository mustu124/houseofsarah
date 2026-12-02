# Keeping Supabase and Vercel usage low

This site is built so that shoppers cost almost nothing to serve. Here's how, and how to check it yourself.

## The short version

- **Shoppers never talk to Supabase.** Every page is built ahead of time and served as a ready-made file. Browsing, adding to the bag and placing an order do not touch the database.
- **The database is read only when something changes.** When you press Save in the admin panel, the site fetches fresh data **once** and rebuilds pages as people visit them. If nothing changes, it still refreshes on its own once every 24 hours as a safety net.
- **Product photos are served by Vercel, not Supabase.** The 16 launch products' photos ship with the website. Only photos you upload later in the admin panel are stored in Supabase.
- **Orders go over WhatsApp.** No orders, carts or customer details are stored on any server.

## Supabase

| What uses Supabase | How often | Why it stays small |
| --- | --- | --- |
| **Database reads for the shop** | Once per save in the admin panel, plus at most once a day | The whole shop uses just 4 small queries (settings, categories, homepage sections, all products), shared by every page. A test build of every page made exactly 4 database requests. |
| **Database reads in the admin panel** | Only while you are using it | Lists ask only for the columns they show. The dashboard asks for counts only, not rows. |
| **Storage downloads (egress)** | When shoppers view photos **you uploaded** in the admin panel | Uploads are shrunk in your browser to at most 1200px (1920px for wide homepage images) and saved as WebP, usually 50 to 200 KB each. They are marked to be cached for a year, so a returning visitor's browser does not download them again. |
| **Auth** | Only when you sign in to the admin panel | Shoppers have no accounts. |
| **Realtime** | Never | Not used anywhere. |

Things that would increase Supabase usage, and that this site avoids:
- the shopper's browser reading the database directly (it never does: the shop pages contain no Supabase code at all)
- reading the database on every page view (pages are pre-built and cached)
- one query per product (the full catalogue is one query)
- uploading original phone photos (only compressed WebP files are uploaded)

## Vercel

| What uses Vercel | Why it stays small |
| --- | --- |
| **Pages** | Pre-built HTML served from Vercel's CDN. No server code runs when a shopper opens a page. |
| **Images** | Served as plain files. Next.js image optimisation is switched off (`images.unoptimized`), so Vercel never resizes images and that quota is never used. The photos were compressed to WebP in advance. |
| **Functions** | Only `/api/revalidate` runs on demand, and only the admin can call it (once per save). Pages that show shop data rebuild at most once a day, or after a save. |
| **Background page loading** | Links pre-load the next page only for the main menu. Product cards, category cards, the footer and the bag do not pre-load, which avoids about 20 extra requests on every homepage visit. |
| **Fonts and scripts** | Served as long-cached files. Shop pages load about 105 KB of JavaScript (the admin panel loads more, only for you). |

## How to check usage

### Supabase
1. Open your project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Open the **Usage** page for your organization (from the organization's settings, or the usage link in the project's menu). It shows **Egress**, **Database size**, **Storage size**, **Monthly active users** and **Realtime** for the billing period.
   - Expect **Monthly active users** to be about 1 (just you) and **Realtime** to be 0.
   - Egress should rise only with photos you upload in the admin panel, not with the number of shoppers.
3. For request counts, open the project's **Reports** (or **Logs**) section. API requests should cluster around the times you saved something in the admin panel, not follow shopper traffic.

### Vercel
1. Open your project at [vercel.com](https://vercel.com).
2. Open the **Usage** tab (project or team). The useful lines are:
   - **Edge Requests** and **Fast Data Transfer**: these grow with visitors, as pages and images are served. They're the normal cost of having traffic.
   - **Function Invocations**: should stay very low, roughly one per admin save plus a small number of daily page refreshes.
   - **Image Optimization**: should stay at **0**.
   - **ISR reads/writes**: small; page rebuilds after saves and once a day.
3. Compare the numbers with the limits of your plan, shown on the same page.

## If usage ever looks high

- **Supabase egress is high:** check for very large photos uploaded in the admin panel, or the same photo uploaded several times. Removing a photo from a product or section also deletes it from storage.
- **Many Supabase requests outside your admin sessions:** something is reading the database directly. The shop pages should contain no Supabase code; ask your developer to check that `publicClient()` (in `src/lib/supabase.js`) is the only way the shop reads data.
- **Vercel function invocations climbing:** check that no page was made dynamic by accident. In the `npm run build` output, only `/api/revalidate` should be marked `ƒ` (dynamic).

## Audit checklist (for developers)

Run these before each release. All should pass.

1. `npm run build`: only `/api/revalidate` is marked `ƒ` (dynamic); every other route is static.
2. The shop's browser JavaScript contains no Supabase client code (only `/admin` loads it).
3. Shop pages use `<img>` with pre-compressed WebP; Next image optimisation is off (`images.unoptimized`).
4. No Realtime subscriptions anywhere.
5. No secret-key string (the `sb_secret` prefix, or the word for the old secret role) anywhere in the repository or in `.next/` build output. The only allowed mention is the guard in `src/lib/supabase.js`, which checks for them on purpose and is stripped from browser code.
6. The only Supabase variables exposed to the browser are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. No other `NEXT_PUBLIC_` variable exists.
