import { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import useAuthStore from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import {
    Flame, ArrowUpRight, ArrowDownRight,
    Camera, Edit2, Trash2, Banknote, CreditCard, Wallet,
    Sparkles, ArrowRight, Zap
} from 'lucide-react';
import { toast } from 'sonner';
import HealthScoreGauge from '../components/HealthScoreGauge';
import AIInsightsCard from '../components/AIInsightsCard';
import AIChatbot from '../components/AIChatbot';
import RunwayWidget from '../components/RunwayWidget';
import BillReminderAlert from '../components/BillReminderAlert';

const Beranda = ({ onAddClick, onEditClick }) => {
    const user = useAuthStore((state) => state.user);
    const [summary, setSummary] = useState(null);
    const [streak, setStreak] = useState(null);
    const [budgetProgress, setBudgetProgress] = useState([]);
    const [loading, setLoading] = useState(true);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();

    const fetchData = async () => {
        try {
            const [summaryData, streakData, budgetData] = await Promise.all([
                api.getTransactionsSummary().catch(() => null),
                api.getStreak().catch(() => ({ currentStreak: 0 })),
                api.getBudgetProgress(getCurrentMonthYear()).catch(() => []),
            ]);

            setSummary(summaryData);
            setStreak(streakData);
            setBudgetProgress(Array.isArray(budgetData) ? budgetData : []);
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getCurrentMonthYear = () => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    };

    const formatCurrency = (amount) => {
        const value = Number(amount);
        if (isNaN(value)) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    if (loading) {
        return (
            <div className="p-4 space-y-4">
                <div className="bg-surface rounded-3xl p-6 animate-pulse border border-border">
                    <div className="h-8 bg-background rounded w-1/3 mb-4"></div>
                    <div className="h-20 bg-background rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 space-y-6 pb-24 min-h-screen bg-mesh">
            {/* Sapaan Hangat Buat User */}
            <div className="flex items-center justify-between pb-2">
                <div>
                    <h2 className="text-muted text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
                        <Zap size={14} className="text-secondary fill-secondary" /> Selamat Pagi,
                    </h2>
                    <h1 className="text-2xl sm:text-3xl font-black text-content font-display uppercase tracking-tight">
                        {user?.name || 'Sobat Spendly'}!
                    </h1>
                </div>
                {streak && streak.currentStreak > 0 && (
                    <div className="flex items-center gap-1.5 bg-orange-500/10 text-orange-500 px-4 py-2 rounded-2xl border border-orange-500/20 shadow-glow-orange">
                        <Flame size={20} fill="currentColor" />
                        <span className="font-black text-lg">{streak.currentStreak}</span>
                    </div>
                )}
            </div>

            {/* Kotak Alarm Buat Tagihan Penting */}
            <BillReminderAlert />

            {/* Grid Bento Utama (Dashboard) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* Kolom Saldo & Level Kesehatan */}
                <div className="space-y-4">
                    {/* Kartu Total Saldo */}
                    <div className="friendly-card p-6 bg-gradient-to-br from-surface to-background relative overflow-hidden group">
                        <div className="relative z-10">
                            <p className="text-muted text-xs font-black uppercase tracking-[0.2em] mb-2 opacity-70">Total Saldomu</p>
                            {summary && (
                                <p className={`text-3xl sm:text-4xl font-black font-display tracking-tight break-words ${summary.balance < 0 ? 'text-red-500' : 'text-content'}`}>
                                    {formatCurrency(summary.balance)}
                                </p>
                            )}

                            <div className="grid grid-cols-2 gap-4 mt-6">
                                <div>
                                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1 opacity-50">Pemasukan</p>
                                    <p className="text-secondary font-black text-sm flex items-center gap-1">
                                        <ArrowDownRight size={14} /> {summary ? formatCurrency(summary.totalIncome) : 'Rp 0'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-muted uppercase tracking-widest mb-1 opacity-50">Pengeluaran</p>
                                    <p className="font-black text-sm flex items-center gap-1 text-content/80">
                                        <ArrowUpRight size={14} className="text-red-500" /> {summary ? formatCurrency(summary.totalExpense) : 'Rp 0'}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform duration-700">
                            <Banknote size={140} className="text-content" />
                        </div>
                    </div>

                    {/* Indikator Kesehatan Keuangan */}
                    <HealthScoreGauge score={summary?.healthScore || 72} />
                </div>

                {/* Kolom AI & Prediksi Sisa Napas Duit */}
                <div className="space-y-4">
                    <AIInsightsCard />
                    <RunwayWidget />
                </div>
            </div>

            {/* Area Tombol Aksi Cepat */}
            <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-surface border-2 border-dashed border-border p-6 rounded-[2rem] flex items-center justify-center gap-3 text-muted hover:text-content hover:border-primary transition-all group relative overflow-hidden active:scale-95"
            >
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="w-10 h-10 bg-background rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <Camera size={20} />
                </div>
                <div>
                    <p className="font-black text-sm uppercase tracking-[0.1em]">Scan Struk Belanja</p>
                    <p className="text-[10px] font-bold opacity-60">AI akan otomatis mencatat transaksimu!</p>
                </div>
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => { const file = e.target.files[0]; if (file) onAddClick(file); }} />

            {/* List Transaksi Paling Baru */}
            {summary && summary.recentTransactions && summary.recentTransactions.length > 0 && (
                <div className="space-y-4 pt-4">
                    <div className="flex items-center justify-between px-2">
                        <div className="flex items-center gap-2">
                            <Zap size={18} className="text-primary fill-primary" />
                            <h2 className="font-black text-content text-lg font-display uppercase tracking-tight">Transaksi Terakhir</h2>
                        </div>
                        <button onClick={() => navigate('/stats')} className="flex items-center gap-1 text-primary text-[10px] font-black uppercase tracking-widest hover:gap-2 transition-all">
                            Lihat Semua <ArrowRight size={14} />
                        </button>
                    </div>

                    <div className="space-y-3">
                        {summary.recentTransactions.slice(0, 5).map((tx) => (
                            <div key={tx.id} className="friendly-card p-4 flex items-center justify-between group">
                                <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 shrink-0 ${tx.type === 'income' ? 'bg-secondary/10 text-secondary' : 'bg-red-500/10 text-red-500'}`}>
                                        {tx.type === 'income' ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="font-black text-content uppercase text-[9px] sm:text-[10px] tracking-[0.15em] opacity-80 mb-0.5 truncate">{tx.category}</p>
                                        <p className="text-muted text-xs sm:text-sm font-bold truncate">{tx.description || tx.category}</p>
                                        <div className="flex items-center gap-2 mt-1 text-[8px] sm:text-[9px] font-black text-muted/60 uppercase tracking-widest">
                                            <div className="px-1.5 py-0.5 bg-background rounded-md flex items-center gap-1 shrink-0">
                                                {tx.paymentMethod === 'debit' && <CreditCard size={10} />}
                                                {tx.paymentMethod === 'e_wallet' && <Wallet size={10} />}
                                                {tx.paymentMethod === 'cash' && <Banknote size={10} />}
                                                <span>{tx.paymentMethod || 'cash'}</span>
                                            </div>
                                            <span className="opacity-40">•</span>
                                            <span className="shrink-0">{new Date(tx.createdAt || tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right flex items-center gap-1.5 sm:gap-4 shrink-0 max-w-[45%]">
                                    <div className="min-w-0">
                                        <p className={`font-black text-xs sm:text-lg font-display truncate ${tx.type === 'income' ? 'text-secondary' : 'text-content'}`}>
                                            {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount).replace('Rp', '').trim()}
                                        </p>
                                    </div>
                                    <div className="flex flex-row md:flex-col gap-0.5 sm:gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all shrink-0">
                                        <button onClick={() => onEditClick(tx)} className="p-1 sm:p-1.5 hover:bg-surface-variant rounded-lg text-primary transition-all active:scale-90">
                                            <Edit2 size={12} className="sm:w-4 sm:h-4" />
                                        </button>
                                        <button onClick={async () => {

                                            if (confirm('Hapus transaksi ini?')) {
                                                try {
                                                    await api.deleteTransaction(tx.id);
                                                    fetchData();
                                                    toast.success('Berhasil dihapus');
                                                } catch (e) { toast.error('Gagal menghapus'); }
                                            }
                                        }} className="p-1.5 hover:bg-surface-variant rounded-lg text-red-500 transition-all active:scale-90">
                                            <Trash2 size={14} className="sm:w-4 sm:h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <AIChatbot />
        </div>
    );
};

export default Beranda;
