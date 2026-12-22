-- Store applications from the Trileçeria franchise page (trileceria/index.html).
-- The website may only ADD rows. With the public key nobody can read, change or delete them;
-- you read them in the Supabase dashboard (Table editor > franchise_applications).

create table public.franchise_applications (
  id          uuid        primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text        not null check (char_length(btrim(name)) between 2 and 120),
  email       text        not null check (char_length(email) <= 200 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone       text        check (char_length(phone) <= 40),
  city        text        not null check (char_length(btrim(city)) between 2 and 120),
  country     text        not null check (char_length(btrim(country)) between 2 and 80),
  format      text        not null check (format in ('kiosk', 'shop', 'cafe', 'unsure')),
  location    text        not null check (location in ('have', 'looking', 'none')),
  size_m2     integer     check (size_m2 between 5 and 2000),
  capital     text        not null check (capital in ('under50', '50to100', '100to200', 'over200', 'unsure')),
  opening     text        not null check (opening in ('3months', '6months', '12months', 'later')),
  experience  text        not null check (experience in ('food', 'business', 'none')),
  message     text        check (char_length(message) <= 2000),
  consent     boolean     not null check (consent)
);

comment on table public.franchise_applications is 'Franchise applications sent from the Trileçeria website.';

alter table public.franchise_applications enable row level security;

revoke all on public.franchise_applications from anon, authenticated;
grant insert (name, email, phone, city, country, format, location, size_m2, capital, opening, experience, message, consent)
  on public.franchise_applications to anon;

create policy "Anyone may send a franchise application"
  on public.franchise_applications for insert to anon
  with check (consent);

-- A brake against spam: five applications per email address a day, two hundred an hour in total.
create function public.franchise_applications_brake() returns trigger
  language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.franchise_applications
      where lower(email) = lower(new.email) and created_at > now() - interval '1 day') >= 5 then
    raise exception 'too many applications from this email' using errcode = 'P0001';
  end if;
  if (select count(*) from public.franchise_applications
      where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'too many applications this hour' using errcode = 'P0001';
  end if;
  return new;
end $$;

revoke all on function public.franchise_applications_brake() from public, anon, authenticated;

create trigger franchise_applications_brake
  before insert on public.franchise_applications
  for each row execute function public.franchise_applications_brake();

create index franchise_applications_created_at on public.franchise_applications (created_at desc);
