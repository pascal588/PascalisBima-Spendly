import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { pipeline } from "stream/promises";
import ExcelJS from "exceljs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Siapin folder upload kalau misal belum ada
const uploadDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const app = Fastify({ logger: true });
const prisma = new PrismaClient();

// Daftarin semua plugin yang dibutuhin Fastify
await app.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
});
await app.register(jwt, { secret: process.env.JWT_SECRET || "dev-secret" });
await app.register(multipart);
await app.register(fastifyStatic, { root: uploadDir, prefix: "/uploads/" });

// Middleware buat mastiin user sudah login (cek JWT)
app.decorate("authenticate", async function (request, reply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({ error: "Unauthorized" });
  }
});

// Fungsi pembantu buat update streak harian user biar makin semangat
async function updateUserStreak(userId) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let streak = await prisma.userStreak.findUnique({ where: { userId } });

  if (!streak) {
    await prisma.userStreak.create({ data: { userId, currentStreak: 1, longestStreak: 1 } });
    return;
  }

  const last = new Date(streak.lastActivityAt); last.setHours(0, 0, 0, 0);
  const diff = Math.floor((today - last) / (86400000));

  if (diff === 1) {
    // Lanjut streak
    await prisma.userStreak.update({
      where: { userId },
      data: {
        currentStreak: streak.currentStreak + 1,
        longestStreak: Math.max(streak.currentStreak + 1, streak.longestStreak),
        lastActivityAt: new Date()
      }
    });
  } else if (diff > 1) {
    // Reset streak
    await prisma.userStreak.update({ where: { userId }, data: { currentStreak: 1, lastActivityAt: new Date() } });
  } else {
    // Kalau di hari yang sama, cuma update waktu aktivitas terakhirnya aja
    await prisma.userStreak.update({ where: { userId }, data: { lastActivityAt: new Date() } });
  }
}

// Fungsi buat ngecek dan kasih medali (achievements) ke user
async function checkAchievements(userId) {
  const count = await prisma.transaction.count({ where: { userId } });
  const achs = [
    { type: "first_tx", title: "Langkah Awal", desc: "Transaksi pertama kamu! 🌱", count: 1, icon: "🌱" },
    { type: "casual", title: "Mulai Rutin", desc: "Sudah mencatat 10 transaksi 📝", count: 10, icon: "📝" },
    { type: "pro", title: "Ahli Anggaran", desc: "Mencapai 50 transaksi 🚀", count: 50, icon: "�" }
  ];

  for (const a of achs) {
    if (count >= a.count) {
      const exist = await prisma.achievement.findFirst({ where: { userId, type: a.type } });
      if (!exist) {
        await prisma.achievement.create({
          data: { userId, type: a.type, title: a.title, description: a.desc, icon: a.icon }
        });
      }
    }
  }
}

// --- ROUTES ---

// --- BAGIAN 1: OTENTIKASI (LOGIN & REGISTER) ---
app.post("/auth/register", async (req, reply) => {
  const { email, password, name } = req.body;
  if (await prisma.user.findUnique({ where: { email } })) return reply.status(400).send({ error: "Email sudah terdaftar" });

  const user = await prisma.user.create({
    data: { email, passwordHash: await bcrypt.hash(password, 10), name }
  });

  await prisma.userStreak.create({ data: { userId: user.id } });

  const token = app.jwt.sign({ userId: user.id, email });
  return reply.status(201).send({ token, user });
});

app.post("/auth/login", async (req, reply) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return reply.status(401).send({ error: "Email atau password salah" });
  }

  const token = app.jwt.sign({ userId: user.id, email });
  return reply.send({ token, user });
});

app.get("/auth/me", { onRequest: [app.authenticate] }, async (req, reply) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
  return reply.send(user || {});
});

// --- BAGIAN 2: SISTEM UPLOAD FILE ---
app.post("/upload", { onRequest: [app.authenticate] }, async (req, reply) => {
  const data = await req.file();
  if (!data) return reply.status(400).send({ error: "File tidak ditemukan" });

  const filename = `${Date.now()}-${data.filename.replace(/\s+/g, '-')}`;
  await pipeline(data.file, fs.createWriteStream(path.join(uploadDir, filename)));

  return reply.send({ url: `/uploads/${filename}` });
});

// --- BAGIAN 3: MANAJEMEN TRANSAKSI ---
app.post("/transactions", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { amount, category, type, description, attachment, date, paymentMethod } = req.body;
  const userId = req.user.userId;
  const parsedAmount = parseFloat(amount);

  if (isNaN(parsedAmount)) {
    return reply.status(400).send({ error: "Jumlah tidak valid" });
  }

  const tx = await prisma.transaction.create({
    data: {
      userId,
      amount: parsedAmount,
      category,
      type,
      description,
      paymentMethod,
      attachment,
      createdAt: date ? new Date(date) : undefined
    }
  });
  await updateUserStreak(userId);
  await checkAchievements(userId);
  return reply.status(201).send(tx);
});

app.get("/transactions/summary", { onRequest: [app.authenticate] }, async (req, reply) => {
  const userId = req.user.userId;
  const txs = await prisma.transaction.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });

  const inc = txs.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const exp = txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const bal = inc - exp;

  // --- LOGIKA SKOR KESEHATAN KEUANGAN (SIMPEL) ---
  // Kita itung berdasarkan sisa uang (Savings Rate)
  const savingsRate = inc > 0 ? (bal / inc) : 0;
  let score = 50; // Base score

  if (inc > 0) {
    score = (savingsRate * 100);
    // Normalisasi: kalau savings rate 20%, skornya 80 (udah sehat banget)
    score = Math.min(100, Math.max(0, (savingsRate / 0.2) * 80));
  } else if (exp > 0) {
    score = 10; // Cuma ada pengeluaran
  }

  // Potong skor kalau saldonya sampe minus (bahaya!)
  if (bal < 0) score = Math.max(5, score - 20);

  let status = bal < 0 ? "DANGER" : bal < exp * 0.2 ? "WARNING" : "SAFE";

  return reply.send({
    balance: bal,
    totalIncome: inc,
    totalExpense: exp,
    status,
    healthScore: Math.round(score),
    recentTransactions: txs.slice(0, 10)
  });
});

app.get("/transactions/filter", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { startDate, endDate, type, search } = req.query;
  const where = { userId: req.user.userId };

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  if (type && type !== 'all') where.type = type;
  if (search) {
    where.OR = [
      { category: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ];
  }

  const txs = await prisma.transaction.findMany({ where, orderBy: { createdAt: 'desc' } });
  return reply.send(txs);
});

app.get("/transactions/month/:monthYear", { onRequest: [app.authenticate] }, async (req, reply) => {
  const [y, m] = req.params.monthYear.split('-');
  const txs = await prisma.transaction.findMany({
    where: {
      userId: req.user.userId,
      createdAt: {
        gte: new Date(y, m - 1, 1),
        lte: new Date(y, m, 0, 23, 59, 59)
      }
    }
  });
  return reply.send({ transactions: txs });
});

app.delete("/transactions/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const tx = await prisma.transaction.findUnique({ where: { id: req.params.id } });
  if (tx?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  await prisma.transaction.delete({ where: { id: req.params.id } });
  return reply.send({ success: true });
});

// --- BAGIAN 4: EDIT & DETAIL TRANSAKSI ---
app.put("/transactions/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const tx = await prisma.transaction.findUnique({ where: { id: req.params.id } });
  if (tx?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  const { amount, category, type, description, paymentMethod, date } = req.body;

  const updated = await prisma.transaction.update({
    where: { id: req.params.id },
    data: {
      amount: amount !== undefined ? parseFloat(amount) : tx.amount,
      category: category || tx.category,
      type: type || tx.type,
      description: description !== undefined ? description : tx.description,
      paymentMethod: paymentMethod || tx.paymentMethod,
      createdAt: date ? new Date(date) : tx.createdAt
    }
  });

  return reply.send(updated);
});

// --- BAGIAN 5: MANAJEMEN ASET (TABUNGAN, EMAS, DSB) ---
app.get("/assets", { onRequest: [app.authenticate] }, async (req, reply) => {
  return reply.send(await prisma.asset.findMany({ where: { userId: req.user.userId } }));
});

app.post("/assets", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { name, type, value, notes } = req.body;
  const asset = await prisma.asset.create({
    data: { userId: req.user.userId, name, type, value: parseFloat(value), notes }
  });
  return reply.send(asset);
});

app.delete("/assets/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const a = await prisma.asset.findUnique({ where: { id: req.params.id } });
  if (a?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  await prisma.asset.delete({ where: { id: req.params.id } });
  return reply.send({ success: true });
});

app.put("/assets/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const a = await prisma.asset.findUnique({ where: { id: req.params.id } });
  if (a?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  const { name, type, value, notes } = req.body;
  const updated = await prisma.asset.update({
    where: { id: req.params.id },
    data: {
      name: name || a.name,
      type: type || a.type,
      value: value !== undefined ? parseFloat(value) : a.value,
      notes: notes !== undefined ? notes : a.notes
    }
  });
  return reply.send(updated);
});

// --- BAGIAN 6: KATEGORI KUSTOM ---
app.get("/categories", { onRequest: [app.authenticate] }, async (req, reply) => {
  return reply.send(await prisma.category.findMany({ where: { userId: req.user.userId } }));
});

app.post("/categories", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { name, type, icon, color } = req.body;
  try {
    const c = await prisma.category.create({
      data: { userId: req.user.userId, name, type, icon, color }
    });
    return reply.send(c);
  } catch { return reply.status(400).send({ error: "Kategori sudah ada" }); }
});

app.delete("/categories/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const c = await prisma.category.findUnique({ where: { id: req.params.id } });
  if (c?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  await prisma.category.delete({ where: { id: req.params.id } });
  return reply.send({ success: true });
});

app.put("/categories/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const c = await prisma.category.findUnique({ where: { id: req.params.id } });
  if (c?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  const { name, type, icon, color } = req.body;
  const updated = await prisma.category.update({
    where: { id: req.params.id },
    data: {
      name: name || c.name,
      type: type || c.type,
      icon: icon || c.icon,
      color: color || c.color
    }
  });
  return reply.send(updated);
});

// --- BAGIAN 7: EKSPOR LAPORAN (EXCEL) ---
app.get("/export/excel", { onRequest: [app.authenticate] }, async (req, reply) => {
  const userId = req.user.userId;
  const txs = await prisma.transaction.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });

  const wb = new ExcelJS.Workbook();
  const txSheet = wb.addWorksheet('Transaksi');

  // Atur Kolom
  txSheet.columns = [
    { header: 'Tanggal', key: 'date', width: 20 },
    { header: 'Tipe', key: 'type', width: 15 },
    { header: 'Kategori', key: 'category', width: 20 },
    { header: 'Jumlah (Rp)', key: 'amount', width: 20 },
    { header: 'Deskripsi', key: 'description', width: 30 }
  ];

  // Desain Header
  txSheet.getRow(1).font = { bold: true, size: 12, color: { argb: 'FFFFFFFF' } };
  txSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } }; // Warna biru Spendly
  txSheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

  // Masukkan Data
  txs.forEach(t => {
    const row = txSheet.addRow({
      date: t.createdAt,
      type: t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
      category: t.category,
      amount: t.amount,
      description: t.description || '-'
    });

    // Format Angka
    const amountCell = row.getCell('amount');
    amountCell.numFmt = '"Rp" #,##0';
    amountCell.font = { color: { argb: t.type === 'income' ? 'FF10B981' : 'FFEF4444' } }; // Hijau atau Merah
  });

  reply.header('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  reply.header('Content-Disposition', 'attachment; filename="Laporan_Keuangan_Spendly.xlsx"');
  return reply.send(await wb.xlsx.writeBuffer());
});

// --- BAGIAN 8: STATISTIK & ANALISA ---
// Laporan perbandingan buat 12 bulan terakhir
app.get("/stats/comparison", { onRequest: [app.authenticate] }, async (req, reply) => {
  const userId = req.user.userId;
  const today = new Date();
  const results = [];

  for (let i = 11; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const y = date.getFullYear();
    const m = date.getMonth();
    const monthName = date.toLocaleString('id-ID', { month: 'short' });

    const startDate = new Date(y, m, 1);
    const endDate = new Date(y, m + 1, 0, 23, 59, 59);

    const txs = await prisma.transaction.findMany({
      where: {
        userId,
        createdAt: { gte: startDate, lte: endDate }
      }
    });

    const income = txs.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    results.push({
      month: `${monthName} ${y}`,
      income,
      expense
    });
  }

  return reply.send(results);
});

// Hitung "Napas Finansial" (Runway) - berapa lama lagi duit bakal bertahan
app.get("/stats/runway", { onRequest: [app.authenticate] }, async (req, reply) => {
  const userId = req.user.userId;

  // 1. Cek dulu total saldo yang ada
  const txs = await prisma.transaction.findMany({ where: { userId } });
  const inc = txs.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const exp = txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const currentBalance = inc - exp;

  if (currentBalance <= 0) {
    return reply.send({ days: 0, status: "DANGER", message: "Saldo habis atau minus. Hemat mode ON! 🚨" });
  }

  // 2. Cari tau rata-rata pengeluaran harian sebulan terakhir
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const recentExpenses = await prisma.transaction.findMany({
    where: {
      userId,
      type: "expense",
      createdAt: { gte: thirtyDaysAgo }
    }
  });

  const totalRecentExpense = recentExpenses.reduce((s, t) => s + t.amount, 0);
  // Jika pengguna baru (< 30 hari), bagi dengan jumlah hari sejak tx pertama (min 1)
  // Tapi untuk simpelnya kita bagi 30 atau 1 jika 0
  const avgDailyExpense = totalRecentExpense / 30;

  if (avgDailyExpense <= 0) {
    return reply.send({ days: 999, status: "SAFE", message: "Belum ada pengeluaran signifikan. Aman terkendali! 😎" });
  }

  // 3. Eksekusi perhitungan Runway-nya
  const runwayDays = Math.floor(currentBalance / avgDailyExpense);

  let status = "SAFE";
  let message = `Aman! Uangmu cukup untuk ${runwayDays} hari lagi.`;

  if (runwayDays < 7) {
    status = "DANGER";
    message = `Bahaya! Uangmu cuma cukup buat ${runwayDays} hari. 😱`;
  } else if (runwayDays < 14) {
    status = "WARNING";
    message = `Waspada! Sisa napas finansial: ${runwayDays} hari. ⚠️`;
  }

  return reply.send({ days: runwayDays, status, message, avgDailyExpense });
});

// --- BAGIAN 9: ANGGARAN (BUDGETING) ---
app.get("/budgets/progress/:monthYear", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { monthYear } = req.params;
  const bs = await prisma.budget.findMany({ where: { userId: req.user.userId, monthYear } });

  const userId = req.user.userId;
  const [y, m] = monthYear.split('-');
  const txs = await prisma.transaction.findMany({
    where: {
      userId,
      type: 'expense',
      createdAt: {
        gte: new Date(y, m - 1, 1),
        lte: new Date(y, m, 0, 23, 59, 59)
      }
    }
  });

  const prog = bs.map(b => {
    const spent = txs.filter(t => t.category === b.category).reduce((s, t) => s + t.amount, 0);
    return {
      ...b,
      spent,
      remaining: b.amount - spent,
      percentage: (spent / b.amount) * 100,
      status: spent > b.amount ? 'exceeded' : spent > 0.8 * b.amount ? 'warning' : 'safe'
    };
  });
  return reply.send(prog);
});

// Ambil daftar budget per bulan (biar gak 404 lagi)
app.get("/budgets/:monthYear", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { monthYear } = req.params;
  const bs = await prisma.budget.findMany({ where: { userId: req.user.userId, monthYear } });
  return reply.send(bs);
});


app.post("/budgets", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { category, amount, monthYear } = req.body;
  const b = await prisma.budget.upsert({
    where: { userId_category_monthYear: { userId: req.user.userId, category, monthYear } },
    create: { userId: req.user.userId, category, amount: parseFloat(amount), monthYear },
    update: { amount: parseFloat(amount) }
  });
  return reply.send(b);
});

app.delete("/budgets/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const b = await prisma.budget.findUnique({ where: { id: req.params.id } });
  if (b?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  await prisma.budget.delete({ where: { id: req.params.id } });
  return reply.send({ success: true });
});

app.get("/wishlists", { onRequest: [app.authenticate] }, async (req, reply) => {
  const ws = await prisma.wishlist.findMany({ where: { userId: req.user.userId } });
  return reply.send(ws.map(w => ({
    ...w,
    progress: (w.savedAmount / w.targetPrice) * 100,
    remaining: w.targetPrice - w.savedAmount
  })));
});

app.post("/wishlists", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { itemName, targetPrice } = req.body;
  const price = parseFloat(targetPrice);
  if (isNaN(price)) return reply.status(400).send({ error: "Harga target tidak valid" });

  return reply.send(await prisma.wishlist.create({
    data: { userId: req.user.userId, itemName, targetPrice: price }
  }));
});

app.delete("/wishlists/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const w = await prisma.wishlist.findUnique({ where: { id: req.params.id } });
  if (w?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  await prisma.wishlist.delete({ where: { id: req.params.id } });
  return reply.send({ success: true });
});

app.put("/wishlists/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const w = await prisma.wishlist.findUnique({ where: { id: req.params.id } });
  if (w?.userId !== req.user.userId) return reply.status(404).send({ error: "Tidak ditemukan" });

  const { itemName, targetPrice, savedAmount } = req.body;

  // Pastikan inputnya angka beneran, bukan aneh-aneh
  const price = targetPrice !== undefined ? parseFloat(targetPrice) : w.targetPrice;
  const saved = savedAmount !== undefined ? parseFloat(savedAmount) : w.savedAmount;

  if ((targetPrice !== undefined && isNaN(price)) || (savedAmount !== undefined && isNaN(saved))) {
    return reply.status(400).send({ error: "Nilai harga atau tabungan tidak valid" });
  }

  const updated = await prisma.wishlist.update({
    where: { id: req.params.id },
    data: {
      itemName: itemName || w.itemName,
      targetPrice: price,
      savedAmount: saved
    }
  });
  return reply.send(updated);
});

app.get("/streak", { onRequest: [app.authenticate] }, async (req, reply) => {
  const s = await prisma.userStreak.findUnique({ where: { userId: req.user.userId } });
  return reply.send(s || { currentStreak: 0 });
});

app.get("/achievements", { onRequest: [app.authenticate] }, async (req, reply) => {
  const types = ["first_tx", "casual", "pro"];
  const userAch = await prisma.achievement.findMany({ where: { userId: req.user.userId } });
  return reply.send(types.map(t => {
    const f = userAch.find(a => a.type === t);
    return f ? { ...f, unlocked: true } : { type: t, title: t, unlocked: false, icon: "🔒" };
  }));
});

app.get("/ai/insights", { onRequest: [app.authenticate] }, async (req, reply) => {
  return reply.send({ insights: [{ content: "Terus pantau pengeluaranmu!", type: "info" }] });
});

// --- BAGIAN 10: ASISTEN PINTAR (AI) ---
app.post("/ai/chat", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { message } = req.body;
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return reply.send({
      message: "Maaf, fitur AI belum dikonfigurasi (API Key missing).",
      enabled: false
    });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000", // Wajib buat OpenRouter
        "X-Title": "Spendly App"
      },
      body: JSON.stringify({
        model: "xiaomi/mimo-v2-flash:free", // Pakai model gratisan yang disaranin
        messages: [
          { role: "system", content: "Kamu adalah 'InsightBot', asisten keuangan pribadi yang bijak, ramah, dan memotivasi untuk aplikasi Spendly. Jawablah dengan ringkas (maksimal 3 kalimat) dalam Bahasa Indonesia. Fokus pada tips hemat dan pengelolaan uang." },
          { role: "user", content: message }
        ]
      })
    });

    const data = await response.json();

    // Kalo OpenRouter-nya lagi ngadat atau limit abis
    if (data.error) {
      console.error("OpenRouter Error:", data.error);
      return reply.send({ message: "Waduh, otak AI saya sedang istirahat sebentar (Overloaded). Coba lagi beberapa saat lagi ya! 🤖" });
    }

    const replyMsg = data.choices?.[0]?.message?.content || "Maaf, saya sedang bingung. Coba tanya lagi?";
    return reply.send({ message: replyMsg, enabled: true });

  } catch (error) {
    console.error("AI Fetch Error:", error);
    return reply.send({ message: "Terjadi kesalahan koneksi ke otak AI saya." });
  }
});

// --- BAGIAN 11: SCAN STRUK OTOMATIS (OCR) ---
app.post("/ocr/scan", { onRequest: [app.authenticate] }, async (req, reply) => {
  const fileData = await req.file();
  if (!fileData) return reply.status(400).send({ error: "Foto tidak ditemukan" });

  const ocrKey = process.env.OCR_SPACE_API_KEY;
  if (!ocrKey) return reply.status(500).send({ error: "API Key OCR.space belum dipasang di .env" });

  try {
    // Tahap 1: lempar gambar ke OCR.space buat dibaca teksnya
    const formData = new FormData();
    formData.append('apikey', ocrKey);
    formData.append('language', 'eng'); // Bahasa Inggris biasanya lebih akurat buat angka/simbol struk
    formData.append('isOverlayRequired', 'false');

    // Convert stream ke Buffer untuk dikirim via FormData
    const buffer = await fileData.toBuffer();
    const blob = new Blob([buffer], { type: fileData.mimetype });
    formData.append('file', blob, fileData.filename);

    const ocrResponse = await fetch("https://api.ocr.space/parse/image", {
      method: "POST",
      body: formData
    });

    const ocrResult = await ocrResponse.json();

    if (ocrResult.OCRExitCode !== 1) {
      console.error("OCR.space Error:", ocrResult);
      return reply.status(500).send({ error: "Gagal membaca struk. Coba foto lebih jelas ya." });
    }

    const rawText = ocrResult.ParsedResults?.[0]?.ParsedText || "";
    if (!rawText.trim()) return reply.status(400).send({ error: "Tidak ada teks yang terbaca di foto." });

    // Tahap 2: Minta AI buat rapihin teks mentah jadi JSON (kategori, jumlah, dsb)
    const aiKey = process.env.OPENROUTER_API_KEY;
    if (!aiKey) return reply.send({ success: true, data: { description: "Scan (Tanpa AI)" }, rawText });

    const aiResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${aiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Spendly App"
      },
      body: JSON.stringify({
        model: "xiaomi/mimo-v2-flash:free",
        messages: [
          {
            role: "system",
            content: "Kamu adalah asisten keuangan. Ekstrak data dari teks struk mentah ini menjadi JSON valid. Format: { \"amount\": number, \"category\": string, \"description\": string }. Kategori pilih: food, transport, shopping, entertainment, bills. Jawab HANYA JSON."
          },
          { role: "user", content: `Teks Struk:\n${rawText}` }
        ]
      })
    });

    const aiData = await aiResponse.json();
    const aiContent = aiData.choices?.[0]?.message?.content || "";

    // Ambil bagian JSON-nya aja biar gak error pas diparse
    const jsonStr = aiContent.replace(/```json|```/g, "").trim();
    let extractedData = {};
    try {
      extractedData = JSON.parse(jsonStr);
    } catch (e) {
      console.error("AI Parsing Error:", e);
      extractedData = { amount: 0, description: "Scan Struk (Gagal Parse)" };
    }

    return reply.send({ success: true, data: extractedData, raw: rawText });

  } catch (error) {
    console.error("OCR/Scan Error:", error);
    return reply.status(500).send({ error: "Gagal memproses struk." });
  }
});

// --- BAGIAN 12: PREFERENSI TAMPILAN (THEME) ---
app.put("/auth/theme", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { theme } = req.body;
  await prisma.user.update({
    where: { id: req.user.userId },
    data: { theme }
  });
  return reply.send({ success: true, theme });
});

// --- BAGIAN 13: PENGINGAT TAGIHAN (REMINDERS) ---
app.get("/reminders", { onRequest: [app.authenticate] }, async (req, reply) => {
  const rs = await prisma.reminder.findMany({
    where: { userId: req.user.userId },
    orderBy: { dueDate: 'asc' }
  });

  // Cek status reminder (logika simpel saat fetch)
  const today = new Date();
  const updatedRs = await Promise.all(rs.map(async (r) => {
    let newStatus = r.status;
    if (r.status === 'pending' && new Date(r.dueDate) < today) {
      newStatus = 'overdue';
      // Update otomatis ke DB jika berubah (opsional, untuk persistensi)
      await prisma.reminder.update({ where: { id: r.id }, data: { status: 'overdue' } });
    }
    return { ...r, status: newStatus };
  }));

  return reply.send(updatedRs);
});

app.post("/reminders", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { title, amount, type, dueDate, frequency } = req.body;
  const reminder = await prisma.reminder.create({
    data: {
      userId: req.user.userId,
      title,
      amount: parseFloat(amount),
      type,
      dueDate: new Date(dueDate),
      frequency,
      status: 'pending'
    }
  });
  return reply.send(reminder);
});

app.patch("/reminders/:id/pay", { onRequest: [app.authenticate] }, async (req, reply) => {
  // Fungsi buat tandain lunas + otomatis catat di transaksi biar gak repot
  const r = await prisma.reminder.findUnique({ where: { id: req.params.id } });
  if (r?.userId !== req.user.userId) return reply.status(404).send({ error: "Gak ketemu" });

  await prisma.$transaction([
    prisma.reminder.update({
      where: { id: r.id },
      data: { status: 'paid' }
    }),
    prisma.transaction.create({
      data: {
        userId: req.user.userId,
        amount: r.amount,
        type: r.type === 'bill' ? 'expense' : 'income', // Tagihan = Pengeluaran, Nabung Rutin = Pengeluaran/Transfer
        category: r.type === 'bill' ? 'Tagihan' : 'Tabungan',
        description: `Bayar Reminder: ${r.title}`,
        createdAt: new Date()
      }
    })
  ]);

  return reply.send({ success: true });
});

app.delete("/reminders/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const r = await prisma.reminder.findUnique({ where: { id: req.params.id } });
  if (r?.userId !== req.user.userId) return reply.status(404).send({ error: "Not found" });
  await prisma.reminder.delete({ where: { id: req.params.id } });
  return reply.send({ success: true });
});

app.put("/reminders/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const r = await prisma.reminder.findUnique({ where: { id: req.params.id } });
  if (r?.userId !== req.user.userId) return reply.status(404).send({ error: "Not found" });

  const { title, amount, type, dueDate, frequency, status } = req.body;
  const updated = await prisma.reminder.update({
    where: { id: req.params.id },
    data: {
      title: title || r.title,
      amount: amount !== undefined ? parseFloat(amount) : r.amount,
      type: type || r.type,
      dueDate: dueDate ? new Date(dueDate) : r.dueDate,
      frequency: frequency || r.frequency,
      status: status || r.status
    }
  });
  return reply.send(updated);
});

// --- SPLIT BILL (Patungan) ---
app.get("/split-bills", { onRequest: [app.authenticate] }, async (req, reply) => {
  const bills = await prisma.splitBill.findMany({
    where: { userId: req.user.userId },
    include: { participants: true },
    orderBy: { createdAt: 'desc' }
  });
  return reply.send(bills);
});

app.post("/split-bills", { onRequest: [app.authenticate] }, async (req, reply) => {
  const { title, totalAmount, participants, items } = req.body;

  // Buat transaksi database agar konsisten
  const result = await prisma.$transaction(async (tx) => {
    const bill = await tx.splitBill.create({
      data: {
        userId: req.user.userId,
        title,
        totalAmount: parseFloat(totalAmount) || 0,
      }
    });

    // Tambah partisipan
    if (participants && participants.length > 0) {
      await tx.splitBillParticipant.createMany({
        data: participants.map(p => ({
          splitBillId: bill.id,
          name: p.name,
          amount: parseFloat(p.amount) || 0
        }))
      });
    }

    // Tambah item (opsional)
    if (items && items.length > 0) {
      await tx.splitBillItem.createMany({
        data: items.map(i => ({
          splitBillId: bill.id,
          name: i.name,
          price: parseFloat(i.price) || 0,
          quantity: parseInt(i.quantity) || 1,
          assignedTo: i.assignedTo || null
        }))
      });
    }

    return tx.splitBill.findUnique({
      where: { id: bill.id },
      include: { participants: true, items: true }
    });
  });

  return reply.send(result);
});

app.get("/split-bills/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const bill = await prisma.splitBill.findUnique({
    where: { id: req.params.id },
    include: { participants: true, items: true }
  });

  if (!bill || bill.userId !== req.user.userId) {
    return reply.status(404).send({ error: "Data tidak ditemukan" });
  }

  return reply.send(bill);
});

app.patch("/split-bills/participants/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const participant = await prisma.splitBillParticipant.findUnique({
    where: { id: req.params.id },
    include: { splitBill: true }
  });

  if (!participant || participant.splitBill.userId !== req.user.userId) {
    return reply.status(404).send({ error: "Data tidak ditemukan" });
  }

  const { isPaid } = req.body;
  const updated = await prisma.splitBillParticipant.update({
    where: { id: req.params.id },
    data: {
      isPaid,
      paidAt: isPaid ? new Date() : null
    }
  });

  return reply.send(updated);
});

app.delete("/split-bills/:id", { onRequest: [app.authenticate] }, async (req, reply) => {
  const bill = await prisma.splitBill.findUnique({ where: { id: req.params.id } });
  if (!bill || bill.userId !== req.user.userId) {
    return reply.status(404).send({ error: "Data tidak ditemukan" });
  }

  await prisma.splitBill.delete({ where: { id: req.params.id } });
  return reply.send({ success: true });
});

const start = async () => {
  try {
    await app.listen({ port: 3000, host: '0.0.0.0' });
    console.log('Server berjalan di port 3000');
  } catch (err) { app.log.error(err); process.exit(1); }
};
start();
