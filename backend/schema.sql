-- Create the table for storing ROI projects
create table public.roi_projects (
  id uuid not null default gen_random_uuid (),
  created_at timestamp with time zone not null default now(),
  name text not null,
  roi numeric not null,
  net_profit numeric not null,
  date date not null,
  initial_cost numeric not null,
  monthly_cost numeric not null,
  duration integer not null,
  revenue numeric not null,
  icon text null,
  color text null,
  user_id text not null, -- Simulated user ID for simple isolation
  constraint roi_projects_pkey primary key (id)
);

-- Enable Row Level Security (RLS)
alter table public.roi_projects enable row level security;

-- Create a policy that allows anyone to insert (for demo purposes)
-- In a real app, this would be authenticated users only
create policy "Allow public access for demo"
  on public.roi_projects
  for all
  to public
  using (true)
  with check (true);
