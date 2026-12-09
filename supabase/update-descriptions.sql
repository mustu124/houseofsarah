-- One-off update: structured product descriptions with wash care.
-- Run once in Supabase -> SQL Editor. Replaces the description of these 16 products only
-- (prices, photos, sizes and everything else are untouched).

begin;
update public.products set description = 'Fabric: Premium quality poplin, light weight and comfortable.
Finish: Structured, non-stretch.
Wash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.' where slug = 'pink-lemonade';
update public.products set description = 'Fabric: Premium quality poplin, breathable and non-stretch.
Details: Belt with delicate butterfly hand embroidery and metallic rings.
Wash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the embroidery.' where slug = 'mint-reverie-set';
update public.products set description = 'Fabric: Premium quality poplin, breathable and non-stretch.
Details: Belt with delicate hand embroidery and metallic rings.
Wash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the embroidery.' where slug = 'lavender-reverie-set';
update public.products set description = 'Fabric: Premium quality breathable poplin.
Finish: Structured, non-stretch.
Details: Gold metallic button detailing.
Wash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the buttons.' where slug = 'blush-green-set';
update public.products set description = 'Fabric: Premium quality breathable poplin, non-stretch.
Details: Lace detailing on the skirt and a metallic zip on the bomber jacket.
Wash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the lace and zip.' where slug = 'candy-rouge';
update public.products set description = 'Fabric: Premium quality breathable poplin with cotton lining.
Finish: Non-stretch.
Wash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.' where slug = 'solenne';
update public.products set description = 'Fabric: Premium quality breathable poplin.
Details: Hand embroidery detailing.
Wash care: Hand wash cold separately or dry clean. Do not wring or bleach. Dry in shade and iron on the reverse, avoiding the embroidery.' where slug = 'soleil-shirt';
update public.products set description = 'Fabric: Premium quality cotton linen.
Finish: Structured, non-stretch.
Details: Chunky metallic gold buttons.
Wash care: Hand wash cold or gentle machine wash inside out. Do not bleach. Iron on medium heat while slightly damp.' where slug = 'cacao-muse';
update public.products set description = 'Fabric: Premium quality breathable poplin with cotton lining.
Finish: Structured, non-stretch.
Wash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.' where slug = 'lunelle-skirt';
update public.products set description = 'Fabric: Premium quality breathable poplin, non-stretch.
Set includes: A shirt dress and a belt cum skirt.
Wash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.' where slug = 'ciel-set';
update public.products set description = 'Fabric: Premium quality imported jute with a rich textured finish.
Silhouette: Structured vest-style jacket.
Details: Elegant buttons, a statement collar and belt detailing on the shoulders and back.
Wash care: Dry clean only.' where slug = 'silver-lining';
update public.products set description = 'Fabric: Premium quality imported satin, light weight and soft.
Silhouette: Flowy skirt with a smooth, lustrous finish and a fluid drape.
Wash care: Dry clean recommended, or hand wash cold with a mild detergent. Do not wring. Dry in shade and iron on low heat on the reverse.' where slug = 'plum-pop';
update public.products set description = 'Fabric: Premium quality poplin.
Silhouette: Structured, figure-defining tube top with a flowy skirt.
Details: The skirt has a soft cotton lining for comfort and full opacity.
Wash care: Hand wash or gentle machine wash cold with similar colours. Do not bleach. Dry in shade and iron on medium heat.' where slug = 'pink-sorbet';
update public.products set description = 'Fabric: Premium quality heavyweight cotton, breathable yet structured.
Silhouette: Plaid dress with a beautiful drape.
Details: Metallic brooch detailing at the waist.
Wash care: Dry clean recommended to protect the brooch. If hand washing, use cold water, do not wring, and dry in shade.' where slug = 'plaid-drape';
update public.products set description = 'Fabric: Premium quality poly viscose, wrinkle resistant.
Silhouette: Olive green pleated pant with a fluid drape and an elegant fall.
Wash care: Gentle hand wash cold. Do not wring or tumble dry. Dry in shade and iron on low heat along the pleats if needed.' where slug = 'olive-hour';
update public.products set description = 'Fabric: Premium quality imported satin with a subtle sheen.
Silhouette: Soft, flowy drape with structured shoulder pads.
Wash care: Dry clean recommended, or hand wash cold with a mild detergent. Do not wring. Dry in shade and iron on low heat on the reverse.' where slug = 'wine-whim';
commit;

select slug, left(description, 60) as starts_with from public.products order by position;
