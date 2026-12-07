-- Seed the three Showcase sample portfolios for the landing page.
-- Run this AFTER creating a demo account in Supabase Auth, then AFTER
-- running supabase/migrations/0001_hoistme.sql.
-- Replace DEMO_USER_ID below with the demo user id from Authentication
-- in the Supabase dashboard. The three portfolios are published, so
-- they load at /p/asoge-tailoring, /p/fola-the-tailor and
-- /p/weavetheweevil. Delete them any time from the dashboard.

-- Asoge Tailoring, Template 1
insert into public.portfolios (owner_id, template_id, business_name, slug, tagline, about, contact_email, phone, is_published)
select 'DEMO_USER_ID', id, 'Asoge Tailoring', 'asoge-tailoring',
  'Sharp fits, sewn to measure in Ibadan',
  'Asoge Tailoring makes made-to-measure suits, agbada and everyday wear. Book a fitting, pick your fabric and get a fit that is made for you.',
  'hello@asoge.example', '', true
from public.templates where slug = 'template-1'
on conflict (slug) do nothing;

insert into public.portfolio_sections (portfolio_id, section_type, title, body, content, sort_order)
select id, 'services', 'What we do', '', '{"services": [{"title": "Made-to-measure suits", "description": "Suits cut to your measurements."}, {"title": "Agbada and native wear", "description": "Native styles for events and everyday wear."}, {"title": "Alterations and repairs", "description": "Fixes and adjustments for clothes you already own."}]}'::jsonb, 1
from public.portfolios where slug = 'asoge-tailoring'
on conflict (portfolio_id, section_type) do nothing;

insert into public.portfolio_sections (portfolio_id, section_type, title, body, content, sort_order)
select id, 'samples', 'Our work', '', '{"samples": []}'::jsonb, 2
from public.portfolios where slug = 'asoge-tailoring'
on conflict (portfolio_id, section_type) do nothing;

-- Fola the Tailor, Template 1
insert into public.portfolios (owner_id, template_id, business_name, slug, tagline, about, contact_email, phone, is_published)
select 'DEMO_USER_ID', id, 'Fola the Tailor', 'fola-the-tailor',
  'Clean cuts for work and weddings',
  'Fola the Tailor sews workwear and wedding outfits with a clean finish. Send your measurements, choose a style and get a fitting date.',
  'hello@fola.example', '', true
from public.templates where slug = 'template-1'
on conflict (slug) do nothing;

insert into public.portfolio_sections (portfolio_id, section_type, title, body, content, sort_order)
select id, 'services', 'What we do', '', '{"services": [{"title": "Wedding outfits", "description": "Outfits made for the big day."}, {"title": "Workwear", "description": "Smart clothes for the office."}, {"title": "Ankara styles", "description": "Bold Ankara looks, made to fit."}]}'::jsonb, 1
from public.portfolios where slug = 'fola-the-tailor'
on conflict (portfolio_id, section_type) do nothing;

insert into public.portfolio_sections (portfolio_id, section_type, title, body, content, sort_order)
select id, 'samples', 'Our work', '', '{"samples": []}'::jsonb, 2
from public.portfolios where slug = 'fola-the-tailor'
on conflict (portfolio_id, section_type) do nothing;

-- WeaveTheWeevil, Template 2
insert into public.portfolios (owner_id, template_id, business_name, slug, tagline, about, contact_email, phone, is_published)
select 'DEMO_USER_ID', id, 'WeaveTheWeevil', 'weavetheweevil',
  'Handwoven fabrics and home pieces',
  'WeaveTheWeevil weaves fabrics and home pieces by hand. Browse the latest weaves, order a piece and have it delivered to your door.',
  'hello@weave.example', '', true
from public.templates where slug = 'template-2'
on conflict (slug) do nothing;

insert into public.portfolio_sections (portfolio_id, section_type, title, body, content, sort_order)
select id, 'services', 'What we do', '', '{"services": [{"title": "Handwoven fabrics", "description": "Fabrics woven by hand."}, {"title": "Home pieces", "description": "Woven pieces for the home."}, {"title": "Custom orders", "description": "A piece made to your order."}]}'::jsonb, 1
from public.portfolios where slug = 'weavetheweevil'
on conflict (portfolio_id, section_type) do nothing;

insert into public.portfolio_sections (portfolio_id, section_type, title, body, content, sort_order)
select id, 'samples', 'Our work', '', '{"samples": []}'::jsonb, 2
from public.portfolios where slug = 'weavetheweevil'
on conflict (portfolio_id, section_type) do nothing;
