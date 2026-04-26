# 🎨 Folio — Portfolio Builder CMS

> **Full-stack Portfolio Builder** dengan drag-and-drop visual editor, image processing pipeline, dan auto-save. Dibangun menggunakan **NestJS** (backend) dan **Next.js** (frontend).

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 🖱️ **Drag & Drop Editor** | Visual editor dengan real-time preview, drag-and-drop reorder, dan 8 tipe block |
| 📸 **Image Upload & Processing** | Upload gambar dari local → otomatis generate thumbnail (200px), web-optimized (1200px), dan original |
| 💾 **Auto-Save** | Perubahan tersimpan otomatis dengan debounce 2 detik + undo/redo history |
| 🔐 **Authentication** | Register & Login dengan JWT access token + refresh token |
| 📄 **Multi-Page Portfolio** | Setiap portfolio bisa memiliki banyak halaman dengan page switcher |
| 🌐 **Custom Subdomain** | Setiap portfolio mendapat subdomain unik: `username.platformkita.com` |
| 📱 **Preview Mode** | Preview portfolio sebelum dipublish |
| 🗑️ **Block Management** | Tambah, hapus, duplikat, dan reorder block dengan mudah |

---

## 🧱s Tipe Block yang Tersedia

| Block | Kegunaan |
|-------|----------|
| 🏠 **Hero Banner** | Header utama dengan judul, subtitle, background image, dan CTA button |
| 👤 **About** | Bio section dengan foto profil dan layout kiri/kanan |
| 📝 **Rich Text** | Konten teks dengan formatting dan alignment |
| 🖼️ **Gallery** | Grid galeri gambar dengan upload multi-image, kolom kustom, dan gap |
| ⚡ **Skills** | Tampilan skill dengan progress bar (list) atau grid card |
| 🚀 **Projects** | Showcase project dengan gambar, deskripsi, dan link |
| 💬 **Testimonials** | Testimonial dari klien dengan avatar dan role |
| 📧 **Contact** | Informasi kontak dengan email, telepon, dan social links |

---

## 🏗️ Arsitektur & Tech Stack

```
CMS-Portfolio/
├── packages/
│   ├── backend/          # NestJS REST API
│   │   ├── prisma/       # Database schema & migrations
│   │   └── src/
│   │       ├── auth/     # JWT authentication (register, login, refresh)
│   │       ├── users/    # User profile management
│   │       ├── portfolios/ # Portfolio CRUD + publish/unpublish
│   │       ├── pages/    # Multi-page management + reordering
│   │       ├── blocks/   # Block CRUD + batch update + reorder
│   │       ├── assets/   # Image upload + Sharp processing + local storage
│   │       ├── public/   # Public API untuk portfolio yang di-publish
│   │       ├── prisma/   # Prisma service module
│   │       └── common/   # JSON serialization utilities
│   │
│   └── frontend/         # Next.js 16 App Router
│       └── src/
│           ├── app/
│           │   ├── page.tsx           # Landing page
│           │   ├── register/          # Halaman registrasi
│           │   ├── login/             # Halaman login
│           │   ├── dashboard/         # Dashboard portfolio management
│           │   ├── editor/[id]/       # Visual drag-and-drop editor
│           │   ├── preview/[id]/      # Preview portfolio
│           │   └── portfolio/[user]/  # Public portfolio page
│           ├── components/editor/
│           │   ├── BlockPalette.tsx    # Panel palette block (kiri)
│           │   ├── SortableBlock.tsx   # Block wrapper dengan drag handle
│           │   ├── BlockRenderer.tsx   # Render 8 tipe block
│           │   └── PropertiesPanel.tsx # Panel edit properties + image upload (kanan)
│           ├── stores/
│           │   ├── auth-store.ts      # Zustand auth state management
│           │   └── editor-store.ts    # Zustand editor state + auto-save + undo/redo
│           └── lib/
│               └── api.ts             # Axios API client dengan interceptors
```

### Tech Stack

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | Next.js 16, React 19, TypeScript, Zustand |
| **Backend** | NestJS 10, Prisma ORM, Passport JWT |
| **Database** | SQLite (development) / PostgreSQL (production) |
| **Image Processing** | Sharp (thumbnail, web-optimized, original) |
| **Drag & Drop** | @dnd-kit/core + @dnd-kit/sortable |
| **UI Icons** | Lucide React |
| **Styling** | CSS custom properties + glassmorphism design system |

---

## 🚀 Cara Menjalankan (Development)

### Prerequisites

- **Node.js** v18 atau lebih baru
- **npm** v9+

### 1. Clone Repository

```bash
git clone https://github.com/sakesD/CMS-Portfolio.git
cd CMS-Portfolio
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

```bash
cp .env.example .env
```

Edit file `.env` dan sesuaikan value berikut:

```env
# JWT (wajib diubah untuk production)
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRATION=7d
JWT_REFRESH_SECRET=your-refresh-secret-key
JWT_REFRESH_EXPIRATION=30d

# Backend
BACKEND_PORT=4000
BACKEND_URL=http://localhost:4000

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 4. Setup Database

```bash
cd packages/backend
npx prisma generate
npx prisma db push
```

### 5. Jalankan Backend

```bash
cd packages/backend
npm run dev
```

Backend akan berjalan di `http://localhost:4000`

- API Docs (Swagger): `http://localhost:4000/api/docs`

### 6. Jalankan Frontend

Buka terminal baru:

```bash
cd packages/frontend
npm run dev
```

Frontend akan berjalan di `http://localhost:3000`

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `POST` | `/api/auth/register` | Registrasi user baru |
| `POST` | `/api/auth/login` | Login dengan email & password |
| `GET` | `/api/auth/me` | Ambil profil user (JWT required) |

### Portfolios
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/portfolios` | List semua portfolio user |
| `POST` | `/api/portfolios` | Buat portfolio baru |
| `GET` | `/api/portfolios/:id` | Detail portfolio + pages + blocks |
| `PATCH` | `/api/portfolios/:id` | Update portfolio (title, publish) |
| `DELETE` | `/api/portfolios/:id` | Hapus portfolio |

### Pages
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/portfolios/:id/pages` | List pages dalam portfolio |
| `POST` | `/api/portfolios/:id/pages` | Buat page baru |
| `GET` | `/api/pages/:id` | Detail page + blocks |
| `PATCH` | `/api/pages/:id` | Update page |
| `DELETE` | `/api/pages/:id` | Hapus page |
| `PATCH` | `/api/portfolios/:id/pages/reorder` | Reorder pages |

### Blocks
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/pages/:id/blocks` | List blocks dalam page |
| `POST` | `/api/pages/:id/blocks` | Buat block baru |
| `PATCH` | `/api/blocks/:id` | Update block content/style |
| `DELETE` | `/api/blocks/:id` | Hapus block |
| `PATCH` | `/api/pages/:id/blocks/reorder` | Reorder blocks |
| `PATCH` | `/api/pages/:id/blocks/batch` | Batch update blocks (auto-save) |

### Assets
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `POST` | `/api/assets/upload` | Upload gambar (multipart/form-data) |
| `GET` | `/api/assets` | List semua asset user |
| `DELETE` | `/api/assets/:id` | Hapus asset |

### Public
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/api/public/portfolio/:username` | Portfolio publik by username |
| `GET` | `/api/public/portfolio/:username/pages/:slug` | Page publik by slug |

---

## 🗄️ Database Schema

```
┌──────────┐     ┌────────────┐     ┌──────────┐     ┌──────────┐
│  Users   │────<│ Portfolios │────<│  Pages   │────<│  Blocks  │
│          │     │            │     │          │     │          │
│ id       │     │ id         │     │ id       │     │ id       │
│ email    │     │ userId     │     │ portfolioId│   │ pageId   │
│ username │     │ title      │     │ title    │     │ type     │
│ password │     │ slug       │     │ slug     │     │ orderIndex│
│ avatarUrl│     │ isPublished│     │ orderIndex│    │ content  │
│ createdAt│     │ themeConfig│     │ seoMeta  │     │ styles   │
└──────────┘     │ customDomain│    └──────────┘     └──────────┘
     │           └────────────┘
     │
     └────<┌──────────┐
           │  Assets  │
           │          │
           │ id       │
           │ userId   │
           │ filename │
           │ mimeType │
           │ fileSize │
           │ thumbUrl │
           │ webUrl   │
           │ origUrl  │
           └──────────┘
```

---

## 🖼️ Image Processing Pipeline

Setiap gambar yang di-upload melewati pipeline **Sharp**:

```
Upload (original file)
  │
  ├── 1. Thumbnail  → 200x200px, WebP, 80% quality (cover crop)
  ├── 2. Web        → max 1200px wide, WebP, 85% quality (responsive)
  └── 3. Original   → Auto-rotate, strip metadata (privacy)
```

File disimpan di `packages/backend/uploads/` dan di-serve secara statis melalui `/uploads/`.

---

## 🔑 Editor Features

### Keyboard Shortcuts

| Shortcut | Aksi |
|----------|------|
| `Ctrl+Z` | Undo |
| `Ctrl+Shift+Z` / `Ctrl+Y` | Redo |
| `Ctrl+S` | Save manual |
| `Delete` | Hapus block yang dipilih |
| `Escape` | Deselect block |

### Auto-Save Flow

```
User edits block → isDirty = true → debounce 2s → saveToServer()
                                                      │
                                          ┌───────────┼───────────┐
                                          ▼           ▼           ▼
                                    Delete removed  Batch update  Create new
                                    blocks on API   existing      temp blocks
                                                    blocks
                                          │
                                          ▼
                                    Reload blocks from server
                                    (get real IDs for temp blocks)
```

---

## 📁 Struktur File Penting

| File | Fungsi |
|------|--------|
| `packages/backend/prisma/schema.prisma` | Database schema (User, Portfolio, Page, Block, Asset) |
| `packages/backend/src/main.ts` | Entry point NestJS + static file serving |
| `packages/backend/src/assets/local-storage.service.ts` | Local file storage (pengganti MinIO) |
| `packages/backend/src/assets/image-processor.service.ts` | Sharp image processing pipeline |
| `packages/frontend/src/stores/editor-store.ts` | Zustand store: blocks, undo/redo, auto-save, delete tracking |
| `packages/frontend/src/stores/auth-store.ts` | Zustand store: login, register, JWT management |
| `packages/frontend/src/components/editor/PropertiesPanel.tsx` | Panel kanan editor: edit properties + image upload |
| `packages/frontend/src/components/editor/BlockRenderer.tsx` | Render visual untuk 8 tipe block |
| `packages/frontend/src/lib/api.ts` | Axios client + JWT interceptor + auto-redirect |

---

## 🔧 Scripts

### Backend (`packages/backend/`)
```bash
npm run dev          # Start development server (watch mode)
npm run build        # Build production bundle
npm run start:prod   # Run production server
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema ke database
npm run db:studio    # Open Prisma Studio (database GUI)
npm run db:seed      # Seed database dengan data sample
```

### Frontend (`packages/frontend/`)
```bash
npm run dev    # Start Next.js dev server
npm run build  # Build production bundle
npm run start  # Start production server
npm run lint   # Run ESLint
```

---

## 🐳 Docker (Opsional)

Untuk production dengan PostgreSQL + MinIO:

```bash
docker-compose up -d
```

Ini akan menjalankan:
- **PostgreSQL** — Database production
- **MinIO** — S3-compatible object storage untuk assets
- **Nginx** — Reverse proxy + subdomain routing

> **Note:** Untuk development lokal, Docker tidak diperlukan. Project ini menggunakan SQLite dan local file storage secara default.

---

## 📄 Lisensi

MIT License — Bebas digunakan untuk project pribadi maupun komersial.

---

<p align="center">
  <b>Built with ❤️ using NestJS + Next.js</b>
</p>
