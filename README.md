# 💰 SPENDLY - Smart Personal Finance for Gen Z 🚀

**Spendly** adalah asisten keuangan pintar yang dirancang khusus untuk gaya hidup modern. Aplikasi ini membantu Anda mengelola pemasukan, pengeluaran, target tabungan, hingga urusan patungan bersama teman dengan antarmuka yang estetis dan interaktif.

---

## 🏗️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Lucide Icons, Sonner.
- **Backend**: Node.js, Fastify Framework.
- **Database**: PostgreSQL dengan Prisma ORM.
- **Intelligence**: LLM Integration via OpenRouter & OCR Space.

---

## 🚀 Cara Menjalankan (Local Setup)

### 1. Prasyarat
- Node.js (v18+)
- PostgreSQL

### 2. Setup Backend (API)
```bash
cd apps/api
cp .env.example .env
# Edit .env dan masukkan DATABASE_URL & API Keys Anda
npm install
npx prisma db push
npm run dev
```

### 3. Setup Frontend (Web)
```bash
cd apps/web
cp .env.example .env
npm install
npm run dev
```

**Buka browser**: `http://localhost:5173`

---

## 📁 Struktur Proyek

- `apps/api`: Server backend, logika bisnis, dan konfigurasi database.
- `apps/web`: Aplikasi frontend React dengan desain modern & responsif.
- `package.json`: Konfigurasi workspace dan dependensi root.

---

**Built with ❤️ for a smarter financial future.** ✨🌗🚀🔥🧾
