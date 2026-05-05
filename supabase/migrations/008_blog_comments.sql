-- In-house blog comments: no auth required to submit; public sees approved only.

create table if not exists public.blog_comments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  blog_post_id uuid not null references public.blog_posts (id) on delete cascade,
  author_name text not null,
  body text not null,
  approved boolean not null default false,
  constraint blog_comments_author_len check (
    char_length(trim(author_name)) between 1 and 100
  ),
  constraint blog_comments_body_len check (
    char_length(trim(body)) between 1 and 4000
  )
);

create index if not exists blog_comments_post_created_idx
  on public.blog_comments (blog_post_id, created_at);

alter table public.blog_comments enable row level security;

-- Anyone may read approved comments; admins see all.
drop policy if exists "blog_comments_select" on public.blog_comments;
create policy "blog_comments_select"
  on public.blog_comments for select
  to anon, authenticated
  using (approved = true or public.is_admin());

-- Visitors insert pending comments only on published posts.
drop policy if exists "blog_comments_insert_public" on public.blog_comments;
create policy "blog_comments_insert_public"
  on public.blog_comments for insert
  to anon, authenticated
  with check (
    approved = false
    and exists (
      select 1
      from public.blog_posts bp
      where bp.id = blog_post_id
        and bp.published = true
    )
  );

drop policy if exists "blog_comments_admin_update" on public.blog_comments;
create policy "blog_comments_admin_update"
  on public.blog_comments for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "blog_comments_admin_delete" on public.blog_comments;
create policy "blog_comments_admin_delete"
  on public.blog_comments for delete
  to authenticated
  using (public.is_admin());
