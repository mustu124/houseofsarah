-- House of Sarah: December 2026 update. Run ONCE in Supabase -> SQL Editor, then press
-- "Refresh website now" on the admin Dashboard.
--
-- 1. Allows the two new homepage section types (client photos, reviews).
-- 2. Rewrites the product details of the 16 launch products as
--    "Silhouette & Fit" (the original description) + "Care Instructions".
--    Prices, photos, sizes and categories are NOT changed.
-- 3. Adds "Off Duty Track", HIDDEN, with its 4 photos (set price, details and
--    colour in Admin -> Products, then tick "Show in shop").
-- 4. Homepage: new hero photo (text left, photo right on computers), adds
--    "Shipping PAN India" to the scrolling strip, and adds the client photos
--    and the three customer reviews after the product grid.
-- Safe to run twice: nothing is added a second time.

begin;

-- 1. Section types
alter table public.homepage_sections drop constraint if exists homepage_sections_type_check;
alter table public.homepage_sections add constraint homepage_sections_type_check
  check (type in ('hero', 'marquee', 'category_grid', 'product_grid', 'banner', 'text', 'gallery', 'reviews', 'whatsapp_cta'));

-- 2. Product details
update public.products set description = 'Silhouette & Fit: Crafted from premium quality Poplin, this light weight fabric offers a comfortable feel with a structured non stretch finish
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'pink-lemonade';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality Poplin which is breathable and non stretch. The belt features delicate butterfly hand embroidery and metallic rings.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'mint-reverie-set';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality poplin which is breathable and non stretch. The belt features delicate hand embroidery and metallic rings
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'lavender-reverie-set';
update public.products set description = 'Silhouette & Fit: Premium quality breathable poplin fabric with structured non stretch finish, complemented by gold metallic button detailing.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'blush-green-set';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality breathable poplin with non stretch finish with lace detailing on the skirt and metallic zip in the bomber jacket
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'candy-rouge';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality breathable poplin with cotton lining and non stretch finish
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'solenne';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality breathable poplin with hand embroidery detailing
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'soleil-shirt';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality cotton linen with structured non stretch finish and chunky metallic gold button detailing
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'cacao-muse';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality breathable poplin with structured non stretch finish and cotton lining.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'lunelle-skirt';
update public.products set description = 'Silhouette & Fit: Crafted with premium quality breathable poplin with non stretch finish. Comes with a shirt dress and a belt cum skirt.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'ciel-set';
update public.products set description = 'Silhouette & Fit: Crafted from premium quality imported jute fabric, this vest style jacket features a rich textured finish with a structured silhouette. Enhanced with elegant button detailing a statement collar and distinctive belt detailing on the shoulders & back, it brings together refined craftsmanship & contemporary sophistication.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'silver-lining';
update public.products set description = 'Silhouette & Fit: Crafted from premium quality imported satin, this flowy skirt features a smooth lustrous finish with a beautiful fluid drape. Its light weight soft texture adds effortless movement and an elegant, graceful appeal.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'plum-pop';
update public.products set description = 'Silhouette & Fit: Crafted from premium quality Poplin this ensemble features a structured figure-defining tube top paired with a beautiful flowy skirt. The skirt comes with a soft cotton lining for added comfort and complete opacity, ensuring a seamless blend of elegance and ease.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'pink-sorbet';
update public.products set description = 'Silhouette & Fit: Crafted from premium quality heavyweight cotton, this plaid dress offers a breathable yet structured feel with a beautiful drape. Featuring elegant metallic brooch detailing at the waist, it adds a refined touch while ensuring comfort and effortless style.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'plaid-drape';
update public.products set description = 'Silhouette & Fit: Crafted from premium quality poly viscose fabric, this olive green pleated pant features a beautiful fluid drape and a naturally elegant fall. The wrinkle resistant fabric ensures a polished look while offering comfort and effortless sophistication.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'olive-hour';
update public.products set description = 'Silhouette & Fit: Crafted from premium quality imported satin, this top features a soft flowy drape with a subtle sheen. The structured shoulder pads add definition to the silhouette, creating a perfect balance of fluidity and structure.
Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.' where slug = 'wine-whim';

-- 3. Off Duty Track (hidden)
insert into public.products (name, slug, description, price_inr, category_id, images, sizes, is_active, is_new, position)
select 'Off Duty Track', 'off-duty-track', 'Care Instructions: Dry clean only or gentle cold hand wash inside-out; lay flat to dry.', 0,
  (select id from public.categories where slug = 'bottoms'),
  array['/products/off-duty-track-1.webp', '/products/off-duty-track-2.webp', '/products/off-duty-track-3.webp', '/products/off-duty-track-4.webp']::text[], array['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL']::text[], false, true,
  coalesce((select max(position) from public.products), 0) + 1
on conflict (slug) do nothing;

-- 4a. Hero photo and layout
update public.homepage_sections
set config = config || '{"image":"/hero/hero-2026.webp","layout":"split"}'::jsonb
where type = 'hero';

-- 4b. "Shipping PAN India" in the scrolling strip (second item)
update public.homepage_sections
set config = jsonb_insert(config, '{items,1}', '"Shipping PAN India"')
where type = 'marquee' and jsonb_typeof(config->'items') = 'array' and not (config->'items') ? 'Shipping PAN India';

-- 4c. Client photos + reviews, right after the (last) product grid
do $$
declare
  after_pos integer;
begin
  if exists (select 1 from public.homepage_sections where type in ('gallery', 'reviews')) then
    return;
  end if;
  select coalesce(max(position), (select coalesce(max(position), 0) from public.homepage_sections))
    into after_pos from public.homepage_sections where type = 'product_grid';
  update public.homepage_sections set position = position + 2 where position > after_pos;
  insert into public.homepage_sections (type, title, config, position, is_visible) values
    ('gallery', 'The House of Sarah Family', '{"title":"The House of Sarah Family","images":["/clients/client-1.webp","/clients/client-2.webp","/clients/client-3.webp","/clients/client-4.webp","/clients/client-5.webp","/clients/client-6.webp","/clients/client-7.webp"]}'::jsonb, after_pos + 1, true),
    ('reviews', 'Happy Customers', '{"title":"Happy Customers","items":[{"text":"Absolutely loved my experience with House of Sarah! The collection is so thoughtfully curated, effortlessly chic and beautifully designed. I love how each piece strikes the perfect balance between elegance, comfort and style. You can really see the love for women and attention to detail that goes into every outfit ⭐","name":""},{"text":"Love, love wearing the Blue Dress Shirt! 💙 My go-to chic outfit that feels like a second skin — effortlessly stylish, just the right amount of dressy, and best of all, no worrying about a Marilyn Monroe moment!","name":""},{"text":"Had such a lovely experience with House of Sarah! I absolutely love their approach to western wear. Their designs are fresh, playful and effortlessly stylish, with such interesting silhouettes and thoughtful little details that make each piece stand out. I own their white and lilac skirt set with the butterfly belt and absolutely love it. Definitely a brand to watch out for! ❤","name":""}]}'::jsonb, after_pos + 2, true);
end $$;

commit;

-- Check: the homepage order, and the products (Off Duty Track should be last and hidden)
select position, type, title, is_visible from public.homepage_sections order by position;
select position, name, price_inr, is_active, left(description, 40) as details from public.products order by position;
