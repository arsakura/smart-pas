# SMART PAS - Cloudflare Free Tier Full-Stack Web App

Aplikasi Penilaian Akhir Semester (PAS) interaktif berbasis web yang berjalan sepenuhnya di Cloudflare Free Tier menggunakan **Cloudflare Workers**, **Cloudflare Pages**, dan **Cloudflare D1 Database**.

## Stack Teknologi
- **Frontend**: React + TypeScript + Tailwind CSS (di-deploy ke Cloudflare Pages)
- **Backend / API**: Cloudflare Workers + Hono (menyediakan endpoint untuk manajemen soal dan sesi)
- **Database**: Cloudflare D1 (SQLite serverless di edge)

## Cara Deploy ke Cloudflare (Free Tier)

1. **Install Wrangler CLI & Autentikasi**
   ```bash
   npm install -g wrangler
   wrangler login
   ```

2. **Buat Database D1 di Cloudflare**
   ```bash
   wrangler d1 create smart-pas-db
   ```
   Salin `database_id` yang dihasilkan dan masukkan ke `wrangler.toml`:
   ```toml
   [[d1_databases]]
   binding = "DB"
   database_name = "smart-pas-db"
   database_id = "MASUKKAN_DATABASE_ID_DISINI"
   ```

3. **Inisialisasi Tabel di D1 (Production)**
   ```bash
   wrangler d1 execute smart-pas-db --remote --command="CREATE TABLE IF NOT EXISTS exams (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, school_name TEXT, subject TEXT, grade TEXT, semester TEXT, teacher_name TEXT);"
   ```

4. **Build & Deploy**
   ```bash
   npm run build
   wrangler deploy
   ```

Aplikasi siap diakses secara global di edge Cloudflare dengan kuota gratis penuh (100.000 request Workers/hari, 5GB penyimpanan D1).
