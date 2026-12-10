# House of Sarah

The online shop and admin panel for House of Sarah, a women's fashion brand.

- **Shoppers** browse, add pieces to a bag, and send the whole bag to the shop as **one WhatsApp message**. There are no customer accounts and no payment on the website.
- **The owner** manages products, categories, the homepage and contact details at `/admin`.
- Built with Next.js 15 (JavaScript) and Supabase (database, login, photo storage), and hosted on Vercel.

How the site keeps Supabase and Vercel usage low, and how to check it: [docs/LIMITS.md](docs/LIMITS.md).

---

## 1. Create the Supabase project

1. Sign in at [supabase.com](https://supabase.com) and create a **new project**. For a shop in India, choose the **Mumbai** region. Save the database password somewhere safe; this site never needs it.
2. When the project is ready, open **SQL Editor → New query**.
3. Open [`supabase/schema.sql`](supabase/schema.sql) from this repository, copy **all** of it, paste it in, and press **Run**. This creates the tables, the security rules and the `media` storage bucket for photos.
4. Open a new query, paste **all** of [`supabase/seed.sql`](supabase/seed.sql), and press **Run**. This adds the 16 products, 5 categories, the default homepage and the settings row.
   Both files are safe to run again. Note that re-running `seed.sql` resets the 16 seed products and 5 categories to their original values, while settings and homepage edits are kept.

## 2. Create the admin user

The steps are also written at the bottom of `supabase/schema.sql`.

1. In Supabase, open **Authentication → Sign In / Providers**. Keep **Email** turned on, and turn **off** "Allow new users to sign up", so nobody else can create an account.
2. Open **Authentication → Users → Add user → Create new user**. Enter the owner's email and a strong password, tick **Auto Confirm User**, and create the user.
3. Click the new user and copy their **User UID**.
4. Open **SQL Editor → New query**, run this with the UID pasted in, and keep the quotes:
   ```sql
   insert into public.admin_users (user_id) values ('PASTE-USER-UID-HERE');
   ```
5. To add another admin later, repeat steps 2 to 4. To remove one:
   `delete from public.admin_users where user_id = '...';`

No email address or password is stored anywhere in this repository.

## 3. Put the site on Vercel

1. Push this folder to a GitHub repository. The `.gitignore` already keeps env files, the large original photos and the build output out of git.
2. In Supabase, open **Project Settings → API Keys** and copy:
   - the **Project URL**
   - the default **publishable** key (it starts with `sb_publishable_`)

   Do **not** copy the **secret** key. This site never uses it (see the note below).
3. Sign in at [vercel.com](https://vercel.com) → **Add New → Project** → import the GitHub repository. Vercel detects Next.js by itself; leave the build settings as they are.
4. Before deploying, open **Project → Settings → Environment Variables** and add exactly these two, ticking **Production**, **Preview** and **Development** for each:

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | the Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | the publishable key (`sb_publishable_...`) |

   Do not add the secret key to Vercel.
5. Press **Deploy**. When it finishes, open `https://<your-site>/admin/login` and sign in.

There are no Vercel keys or tokens anywhere in this project, and you don't need to create any. If the two variables are missing, the site still builds and shows the seed products, but the admin panel stays switched off. If you change a variable later, redeploy so the site picks it up.

**About the secret key.** Supabase also gives every project a secret key. It bypasses all the security rules, so it is kept out of this app completely: it isn't in the code, the env files or Vercel. The owner keeps it private in the Supabase dashboard and never shares it. The site doesn't need it: the shop only reads published data with the publishable key, and admin changes run as the signed-in admin, checked by the database's security rules. If a secret key is ever pasted into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` by mistake, the build stops with "Secret key found in a public variable. Refusing to build." instead of publishing it.

## 4. Everyday changes (no code needed)

Every **Save** in the admin panel updates the live website within seconds. If a change doesn't show, open the **Dashboard** and press **Refresh website now**.

| To change… | Go to |
| --- | --- |
| **WhatsApp number** for orders | **Admin → Settings → WhatsApp number**. Include the country code, e.g. 91 followed by the 10-digit number. Spaces and + are removed automatically. **Ordering is switched off until this is set.** |
| WhatsApp greeting (the first line of every order message) | Admin → Settings |
| **Logo** | Admin → Settings → Logo → Upload. Leave it empty to show the name in script lettering instead. |
| Announcement bar, footer text, opening hours, phone, email, Instagram | Admin → Settings. Empty fields are hidden on the site. |
| Free gift above a bag total | Admin → Settings → Free gift above (₹). Leave it empty if there is no free gift. |
| Size chart image | Admin → Settings → Size chart image |
| **Categories** (add, rename, reorder, hide, card photo) | **Admin → Categories**. Deleting a category doesn't delete its products; they become uncategorised. |
| A product's category | Admin → Products → Edit → Category |
| Products, prices, photos, sizes, "new arrival" | Admin → Products |
| **Homepage** (hero, info strip, category cards, product grids, banners, text, client photos, customer reviews, WhatsApp block) | **Admin → Homepage**: add, edit, hide, reorder or remove sections |
| Client photos and customer reviews | Admin → Homepage → **Client photos** / **Customer reviews** → Edit. Only real photos and reviews, shared with permission. |
| Product details (Silhouette & Fit, Care Instructions, Colour) | Admin → Products → Edit → Product details. One point per line as `Label: text`; the label shows in bold. |

Photos uploaded in the admin panel are resized and converted to WebP in the browser before upload. iPhone HEIC photos only work in Safari; in other browsers, export them as JPG first.

## 5. Swap in the real brand fonts

The brand fonts are Canva fonts that aren't on Google Fonts, so the site uses free stand-ins with a similar feel:

| Role | Brand font | Stand-in used now |
| --- | --- | --- |
| Headings | The Seasons | Cormorant Garamond |
| Sub-headings (script) | Symphony | Pinyon Script |
| Body text | Beautifully Delicious | Jost |

To use a real font, once you have a web licence and a `.woff2` file:

1. Put the file in `src/fonts/`, e.g. `src/fonts/the-seasons.woff2`.
2. In [`src/lib/fonts.js`](src/lib/fonts.js), change that font's **one line**, keeping the `variable` name:
   ```js
   export const headerFont = localFont({ src: "../fonts/the-seasons.woff2", variable: "--font-header", display: "swap" });
   ```
3. Commit and push. Vercel redeploys automatically.

The stand-in fonts ship with the site in `src/fonts/` (SIL Open Font License, licence files included), so a build never has to download fonts.

## 6. Open questions for the owner

1. **WhatsApp number for orders.** Required: checkout is disabled until it's set in Admin → Settings.
2. **Admin email.** Which email address should the admin login use? (See step 2 above.)
3. **Product categories.** The seed uses Sets, Dresses, Tops, Bottoms and Outerwear, as a first guess. Some don't match the photos: Solenne looks like a dress but is under Tops, Pink Lemonade looks like a set but is under Dresses, and Plum Pop is a skirt but is under Sets. Outerwear has only one product.
4. **The fourth brand colour.** The moodboard labels it `#FAA1BF` (pink), but the swatch is drawn light blue. The site uses pink `#FAA1BF` (the info strip, bag count badge and "Added to bag" button). Which is right?
5. **The sky-blue background hex.** The site uses `#DEF0FE`, taken from the logo file's background, as a fifth colour on the WhatsApp section and image placeholders. The moodboard background looks slightly different. What's the exact value?
6. **Contact details.** Phone, email, opening hours and Instagram link. All are blank and hidden until filled in.
7. **Free gift rule.** Is there a free gift, and above what bag total? Leave it empty if not.
8. **"Tax included."** This line is shown under every product price. Confirm it's true for the business (GST registration and pricing), or it should be removed.
9. **Sizes 3XL and 4XL.** The brand size chart lists them, but products are set up with XXS to XXL. Are the larger sizes available?

## For developers

```bash
npm install
cp .env.example .env.local   # optional: Project URL + publishable key (never the secret key)
npm run dev                  # http://localhost:3000
npm run build                # production build
npm run lint                 # ESLint (Next.js rules)
```

| What | Where |
| --- | --- |
| Colours (brand tokens) | top of `src/app/globals.css` |
| Fonts | `src/lib/fonts.js`, `src/fonts/` |
| Supabase clients (cached shop reads, admin client) | `src/lib/supabase.js` |
| Shop data (one cached query per table) | `src/lib/data.js` |
| Homepage section types, fields, defaults, sanitising | `src/lib/sections.js` |
| Prices (₹, en-IN), slugs, WhatsApp link and order message | `src/lib/format.js` |
| Bag (localStorage only) | `src/components/CartProvider.js` |
| Admin panel | `src/app/admin/`, `src/components/admin/` |
| Database schema and admin setup steps | `supabase/schema.sql` |
| Seed data (regenerate SQL with `node scripts/generate-seed-sql.mjs`) | `src/lib/seed.js` → `supabase/seed.sql` |
| Photo conversion from the original HEIC/JPG files | `scripts/prepare-images.py` |
| Usage notes | `docs/LIMITS.md` |
