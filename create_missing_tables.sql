-- =========================================================================
-- SQL SCRIPT TO CREATE MISSING TABLES IN THE NEW SUPABASE PROJECT (zyippmybtohoyqfbzfxa)
-- Copy and paste this script into the SQL Editor in your Supabase Dashboard
-- to enable Ranks, Tabs, Books, Book Pages, and Constitution Chapters/Articles.
-- =========================================================================

-- 1. Create main_tabs table
CREATE TABLE IF NOT EXISTS main_tabs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  content_type text NOT NULL DEFAULT 'custom'
    CHECK (content_type IN ('rules', 'sectors', 'gangs', 'management', 'books', 'custom')),
  icon text NOT NULL DEFAULT 'FileText',
  sort_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  is_protected boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS main_tabs_builtin_unique
ON main_tabs(content_type)
WHERE content_type <> 'custom';

CREATE INDEX IF NOT EXISTS main_tabs_sort_order_idx
ON main_tabs(sort_order);

ALTER TABLE main_tabs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_all_main_tabs" ON main_tabs;
CREATE POLICY "anon_all_main_tabs"
ON main_tabs FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

INSERT INTO main_tabs (name, content_type, icon, sort_order, is_visible, is_protected)
VALUES
  ('القوانين', 'rules', 'FileText', 1, true, true),
  ('القطاعات', 'sectors', 'Building2', 2, true, false),
  ('العصابات', 'gangs', 'Swords', 3, true, false),
  ('الإدارة', 'management', 'Crown', 4, true, false)
ON CONFLICT DO NOTHING;

-- 2. Create books table
CREATE TABLE IF NOT EXISTS books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  cover_image_url text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'BookOpen',
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Create book_pages table
CREATE TABLE IF NOT EXISTS book_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  page_number integer NOT NULL DEFAULT 1,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE books ENABLE ROW LEVEL SECURITY;
ALTER TABLE book_pages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_all_books" ON books;
CREATE POLICY "anon_all_books"
ON books FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "anon_all_book_pages" ON book_pages;
CREATE POLICY "anon_all_book_pages"
ON book_pages FOR ALL
TO anon, authenticated
USING (true)
WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_books_sort_order ON books(sort_order);
CREATE INDEX IF NOT EXISTS idx_book_pages_book_id ON book_pages(book_id);
CREATE INDEX IF NOT EXISTS idx_book_pages_sort_order ON book_pages(sort_order);

INSERT INTO books (title, description, cover_image_url, icon, is_visible, sort_order)
SELECT
  'دستور مدينة ساندي',
  'دستور المدينة الرسمي الذي يوضح المبادئ العامة، الحقوق والواجبات، والهيكل الإداري والقضائي.',
  '',
  'BookOpen',
  true,
  0
WHERE NOT EXISTS (
  SELECT 1 FROM books WHERE title = 'دستور مدينة ساندي'
);

INSERT INTO main_tabs (name, content_type, icon, sort_order, is_visible, is_protected)
SELECT 'الكتب والدستور', 'books', 'BookOpen', 5, true, false
WHERE NOT EXISTS (
  SELECT 1 FROM main_tabs WHERE content_type = 'books'
);

-- 4. Create constitution_chapters and constitution_articles tables
create table if not exists constitution_chapters (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references books(id) on delete cascade,
  title text not null,
  description text default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists constitution_articles (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references books(id) on delete cascade,
  chapter_id uuid not null references constitution_chapters(id) on delete cascade,
  article_number integer not null default 1,
  title text not null,
  content text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists constitution_chapters_book_id_sort_order_idx on constitution_chapters(book_id, sort_order);
create index if not exists constitution_articles_book_id_chapter_id_sort_order_idx on constitution_articles(book_id, chapter_id, sort_order);

alter table constitution_chapters enable row level security;
alter table constitution_articles enable row level security;

drop policy if exists constitution_chapters_select_all on constitution_chapters;
drop policy if exists constitution_chapters_modify_all on constitution_chapters;
drop policy if exists constitution_articles_select_all on constitution_articles;
drop policy if exists constitution_articles_modify_all on constitution_articles;

create policy constitution_chapters_select_all on constitution_chapters for select using (true);
create policy constitution_chapters_modify_all on constitution_chapters for all using (true) with check (true);
create policy constitution_articles_select_all on constitution_articles for select using (true);
create policy constitution_articles_modify_all on constitution_articles for all using (true) with check (true);
