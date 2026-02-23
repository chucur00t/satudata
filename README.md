# 🏛️ Portal Satu Data Kalimantan Barat

Monorepo untuk ekosistem **Satu Data Kalimantan Barat** — platform data terbuka Pemerintah Provinsi Kalimantan Barat yang terintegrasi dengan [CKAN](https://data.kalbarprov.go.id).

## Arsitektur

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Compose                        │
│                                                         │
│  ┌──────────────────┐  ┌──────────────────┐             │
│  │  Dashboard        │  │  Beranda          │            │
│  │  Eksekutif        │  │  Satu Data        │            │
│  │  :3000            │  │  :3001            │            │
│  │                   │  │                   │            │
│  │  • Analisis AI    │  │  • Portal publik  │            │
│  │  • Tren data      │  │  • Pencarian      │            │
│  │  • Performa OPD   │  │  • Statistik      │            │
│  │  • Generator      │  │  • Detail dataset │            │
│  │    laporan AI     │  │  • Organisasi     │            │
│  └────────┬─────────┘  └────────┬─────────┘             │
│           │                     │                        │
│           └──────┬──────────────┘                        │
│                  ▼                                       │
│  ┌──────────────────────────────┐                       │
│  │  PostgreSQL 16 + pgvector    │                       │
│  │  :5432                       │                       │
│  │                              │                       │
│  │  • Dataset metadata          │                       │
│  │  • Organisasi & grup         │                       │
│  │  • Vector embeddings (AI)    │                       │
│  └──────────────────────────────┘                       │
│                  ▲                                       │
│                  │ Sync                                  │
│  ┌──────────────────────────────┐                       │
│  │  CKAN API                    │                       │
│  │  data.kalbarprov.go.id       │                       │
│  └──────────────────────────────┘                       │
└─────────────────────────────────────────────────────────┘
```

## Komponen

### 📊 Dashboard Eksekutif (`/dashboard-eksekutif`)

Dashboard analitik internal untuk pejabat eksekutif dengan fitur AI.

| Fitur | Deskripsi |
|-------|----------|
| **Ringkasan Dashboard** | Statistik total dataset, resource, organisasi, dan grup |
| **Analisis Dataset** | Tabel dataset dengan filter, pencarian, dan paginasi |
| **Performa Organisasi** | Ranking OPD berdasarkan kontribusi dataset |
| **Tren Data** | Grafik tren publikasi bulanan per organisasi |
| **AI Chat** | Asisten AI (Gemini) untuk analisis data interaktif |
| **AI Insight** | Insight otomatis berdasarkan statistik portal |
| **Generator Laporan** | Laporan eksekutif AI per periode/OPD |
| **Autentikasi** | Login dengan NextAuth.js |

**Tech stack:** Next.js 16, React 19, Prisma ORM, Google Gemini AI, Recharts, TailwindCSS 4, NextAuth v5

### 🌐 Beranda Satu Data (`/beranda-satu-data`)

Portal publik untuk masyarakat mengakses data terbuka.

| Fitur | Deskripsi |
|-------|----------|
| **Homepage** | Hero search, statistik, dan dataset terbaru |
| **Pencarian Dataset** | Filter berdasarkan organisasi, grup, dan sorting |
| **Detail Dataset** | Metadata lengkap dan daftar resource |
| **Statistik** | Visualisasi total dataset, organisasi, dan grup |
| **Halaman Organisasi** | Daftar OPD dan dataset masing-masing |
| **Halaman Grup** | Kategori/tema data |
| **API Docs** | Dokumentasi API CKAN |
| **Tentang** | Informasi portal |

**Tech stack:** Next.js 15, React 19, Prisma ORM, Lucide Icons, TailwindCSS 4

### 🗄️ Database

- **PostgreSQL 16** dengan ekstensi **pgvector** untuk vector embeddings
- **Prisma ORM** untuk type-safe database access
- Sinkronisasi otomatis dari CKAN API ke database lokal
- Migrasi otomatis saat startup via `db-migrate` service

## Prasyarat

- [Docker](https://docs.docker.com/get-docker/) & Docker Compose
- (Opsional) [Node.js 20+](https://nodejs.org/) untuk pengembangan lokal

## Quick Start

### 1. Clone & Konfigurasi

```bash
git clone <repository-url>
cd Data
```

Buat file `.env` di root:

```env
POSTGRES_USER=satudata
POSTGRES_PASSWORD=satudata2025
POSTGRES_DB=dashboard_eksekutif
CKAN_URL=https://data.kalbarprov.go.id
GEMINI_API_KEY=<your-google-ai-api-key>
```

### 2. Build & Run

```bash
docker compose --profile dev up --build -d
```

Ini akan:
1. Menjalankan PostgreSQL 16 + pgvector
2. Menjalankan migrasi database (Prisma `db push`)
3. Menjalankan Dashboard Eksekutif di `http://localhost:3000`
4. Menjalankan Beranda Satu Data di `http://localhost:3001`

### 3. Sinkronisasi Data

Setelah semua service berjalan, trigger sinkronisasi awal dari CKAN:

```bash
curl -X POST http://localhost:3000/api/sync
```

## Variabel Environment

| Variabel | Deskripsi | Default |
|----------|----------|---------|
| `POSTGRES_USER` | Username PostgreSQL | `satudata` |
| `POSTGRES_PASSWORD` | Password PostgreSQL | `satudata2025` |
| `POSTGRES_DB` | Nama database | `dashboard_eksekutif` |
| `CKAN_URL` | URL instance CKAN | `https://data.kalbarprov.go.id` |
| `GEMINI_API_KEY` | API Key Google Gemini (untuk fitur AI) | — |
| `AUTH_SECRET` | Secret key NextAuth.js | auto-generated |
| `NEXT_PUBLIC_PORTAL_URL` | URL portal publik | `https://satudata.kalbarprov.go.id` |

## Perintah Umum

```bash
# Build dan jalankan semua service
docker compose --profile dev up --build -d

# Lihat logs
docker compose --profile dev logs -f

# Logs service tertentu
docker compose --profile dev logs -f dashboard-eksekutif

# Stop semua service
docker compose --profile dev down

# Reset database (hapus volume)
docker compose --profile dev down -v
```

## Struktur Proyek

```
Data/
├── .env                        # Environment variables
├── docker-compose.yml          # Orchestrasi semua service
├── dashboard-eksekutif/        # Dashboard analitik (port 3000)
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # API routes (sync, AI, reports)
│   │   ├── ai/                 # Halaman AI chat
│   │   ├── dataset/            # Halaman analisis dataset
│   │   ├── organisasi/         # Halaman performa OPD
│   │   ├── tren/               # Halaman tren data
│   │   ├── laporan/            # Generator laporan AI
│   │   └── login/              # Halaman login
│   ├── components/             # React components
│   ├── lib/                    # Utilities (prisma, ckan, gemini, sync)
│   ├── prisma/                 # Schema & migrasi database
│   └── Dockerfile              # Multi-stage Docker build
├── beranda-satu-data/          # Portal publik (port 3001)
│   ├── app/                    # Next.js App Router
│   │   ├── api/                # API routes
│   │   ├── dataset/            # Detail dataset
│   │   ├── search/             # Pencarian
│   │   ├── statistik/          # Halaman statistik
│   │   ├── organisasi/         # Daftar organisasi
│   │   ├── grup/               # Daftar grup/kategori
│   │   └── tentang/            # Tentang portal
│   ├── components/             # React components
│   ├── lib/                    # Utilities (prisma, ckan, db)
│   ├── prisma/                 # Schema database
│   └── Dockerfile              # Multi-stage Docker build
```

## Pengembangan Lokal

Untuk development tanpa Docker:

```bash
# Dashboard Eksekutif
cd dashboard-eksekutif
npm install
npx prisma generate
npm run dev           # http://localhost:3000

# Beranda Satu Data (terminal terpisah)
cd beranda-satu-data
npm install
npx prisma generate
npm run dev           # http://localhost:3001
```

> **Catatan:** Pastikan PostgreSQL sudah berjalan dan `DATABASE_URL` dikonfigurasi di `.env.local` masing-masing project.

## Lisensi

Hak Cipta © 2025 Pemerintah Provinsi Kalimantan Barat — Dinas Komunikasi dan Informatika
