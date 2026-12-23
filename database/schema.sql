-- Skema Database Monsakun (PostgreSQL / Supabase)
-- Aman dijalankan ulang karena memakai IF NOT EXISTS

create table if not exists users (
  id serial primary key,
  nama text not null,
  username text unique not null,
  password_hash text not null,
  role text not null check (role in ('admin','siswa')),
  kelas int check (kelas in (4,5,6)),
  check (role = 'admin' or kelas is not null),
  created_at timestamptz default now()
);

create table if not exists soal (
  id serial primary key,
  level int not null check (level between 1 and 3),
  kelas int not null check (kelas in (4,5,6)),
  ekspresi text not null,
  instruksi text not null,
  urutan int not null default 0
);

create table if not exists opsi (
  id serial primary key,
  soal_id int not null references soal(id) on delete cascade,
  label char(1) not null check (label in ('A','B','C','D','E','F')),
  teks text not null,
  bentuk text not null check (bentuk in ('kejadian','hasil')),
  unique (soal_id, label)
);

create table if not exists kunci (
  id serial primary key,
  soal_id int not null references soal(id) on delete cascade,
  jawaban text not null check (
    jawaban ~ '^[A-F]{3}$'
    and substring(jawaban, 1, 1) <> substring(jawaban, 2, 1)
    and substring(jawaban, 1, 1) <> substring(jawaban, 3, 1)
    and substring(jawaban, 2, 1) <> substring(jawaban, 3, 1)
  ),
  unique (soal_id, jawaban)
);

create table if not exists percobaan (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  soal_id int not null references soal(id) on delete cascade,
  jawaban_siswa text not null,
  benar boolean not null,
  created_at timestamptz default now()
);

create table if not exists progres_soal (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  soal_id int not null references soal(id) on delete cascade,
  selesai boolean not null default false,
  bintang_terbaik int not null default 0 check (bintang_terbaik between 0 and 3),
  percobaan_sampai_benar int not null default 0,
  updated_at timestamptz default now(),
  unique (user_id, soal_id)
);

create table if not exists skor_level (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  level int not null check (level between 1 and 3),
  bintang int not null default 0,
  skor int not null default 0,
  terbuka boolean not null default false,
  updated_at timestamptz default now(),
  unique (user_id, level)
);

alter table skor_level add column if not exists terbuka boolean not null default false;

create index if not exists idx_soal_kelas_level on soal(kelas, level);
create index if not exists idx_opsi_soal on opsi(soal_id);
create index if not exists idx_kunci_soal on kunci(soal_id);
create index if not exists idx_percobaan_user_soal on percobaan(user_id, soal_id);
create index if not exists idx_progres_user on progres_soal(user_id);
