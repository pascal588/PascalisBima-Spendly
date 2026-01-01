import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { FileText, BarChart2, PieChartIcon, ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import CalendarView from '../components/CalendarView';
import TransactionFilter from '../components/TransactionFilter';
import EmptyState from '../components/EmptyState';

const Statistik = () => {
    const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'calendar', 'filter'
    const [summary, setSummary] = useState(null);
    const [comparisonData, setComparisonData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [sumData, compData] = await Promise.all([
                api.getTransactionsSummary(),
                api.getComparisonStats().catch(() => [])
            ]);
            setSummary(sumData);
            setComparisonData(compData.reverse()); // Tampilkan dari yang lama ke yang baru
        } catch (error) {
            console.error('Gagal mengambil statistik:', error);
        } finally {
            setLoading(false);
        }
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

    const getCategoryData = () => {
        if (!summary || !summary.recentTransactions) return [];
        const categoryTotals = {};

        if (Array.isArray(summary.recentTransactions)) {
            summary.recentTransactions
                .filter(t => t.type === 'expense')
                .forEach(t => {
                    const amt = Number(t.amount) || 0;
                    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + amt;
                });
        }

        return Object.entries(categoryTotals).map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            value,
        }));
    };

    const COLORS = ['#7C3AED', '#84CC16', '#EF4444', '#F97316', '#3B82F6', '#EC4899', '#6B7280'];

    return (
        <div className="p-4 space-y-6 pb-24 min-h-screen bg-mesh">
            {/* Header & Navigasi Tab */}
            <div>
                <h1 className="text-3xl font-black text-content mb-4 flex items-center gap-2 font-display uppercase tracking-tight">
                    Statistik <BarChart2 className="text-primary" />
                </h1>

                <div className="flex p-1.5 bg-surface border border-border rounded-2xl mb-6 shadow-sm overflow-x-auto custom-scrollbar whitespace-nowrap gap-1">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`flex-1 min-w-[100px] py-2.5 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'overview' ? 'bg-primary text-white shadow-glow-primary' : 'text-muted hover:text-content'
                            }`}
                    >
                        Ringkasan
                    </button>
                    <button
                        onClick={() => setActiveTab('calendar')}
                        className={`flex-1 min-w-[100px] py-2.5 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'calendar' ? 'bg-primary text-white shadow-glow-primary' : 'text-muted hover:text-content'
                            }`}
                    >
                        Kalender
                    </button>
                    <button
                        onClick={() => setActiveTab('filter')}
                        className={`flex-1 min-w-[100px] py-2.5 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'filter' ? 'bg-primary text-white shadow-glow-primary' : 'text-muted hover:text-content'
                            }`}
                    >
                        Cari
                    </button>
                </div>
            </div>

            {activeTab === 'calendar' && <CalendarView />}

            {activeTab === 'filter' && <TransactionFilter />}

            {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {loading ? (
                        <div className="friendly-card p-6 animate-pulse">
                            <div className="h-64 bg-background rounded-xl"></div>
                        </div>
                    ) : summary ? (
                        <>
                            {/* Kartu Ringkasan */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="friendly-card p-5 sm:p-6 relative overflow-hidden group">
                                    <p className="text-muted text-[10px] font-black uppercase tracking-widest mb-1 sm:mb-2 opacity-70">Pemasukan</p>
                                    <p className="text-secondary text-lg sm:text-xl font-black font-display tracking-tight">
                                        {formatCurrency(summary.totalIncome)}
                                    </p>
                                    <div className="absolute -right-2 -bottom-2 opacity-5 scale-125 sm:scale-150 rotate-12 group-hover:rotate-0 transition-transform">
                                        <ArrowDownRight size={32} />
                                    </div>
                                </div>
                                <div className="friendly-card p-5 sm:p-6 relative overflow-hidden group">
                                    <p className="text-muted text-[10px] font-black uppercase tracking-widest mb-1 sm:mb-2 opacity-70">Pengeluaran</p>
                                    <p className="text-content text-lg sm:text-xl font-black font-display tracking-tight">
                                        {formatCurrency(summary.totalExpense)}
                                    </p>
                                    <div className="absolute -right-2 -bottom-2 opacity-5 scale-125 sm:scale-150 -rotate-12 group-hover:rotate-0 transition-transform">
                                        <ArrowUpRight size={32} className="text-red-500" />
                                    </div>
                                </div>
                            </div>

                            {/* Grafik Tren Perbandingan */}
                            <div className="friendly-card p-6">
                                <h2 className="text-[10px] font-black text-muted uppercase tracking-[0.2em] mb-6 opacity-70">Tren Keuangan</h2>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={comparisonData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" vertical={false} opacity={0.1} />
                                        <XAxis dataKey="month" stroke="currentColor" className="text-muted" tick={{ fill: 'currentColor', fontSize: 10 }} opacity={0.5} />
                                        <YAxis stroke="currentColor" className="text-muted" tick={{ fill: 'currentColor', fontSize: 10 }} tickFormatter={val => `${val / 1000}k`} opacity={0.5} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', color: 'var(--content)', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)' }}
                                            itemStyle={{ color: 'var(--content)', fontWeight: 'bold' }}
                                            cursor={{ fill: 'var(--primary)', opacity: 0.05 }}
                                            formatter={(value) => formatCurrency(value)}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }} />
                                        <Bar dataKey="income" name="Income" fill="var(--secondary)" radius={[6, 6, 0, 0]} />
                                        <Bar dataKey="expense" name="Spend" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Grafik Lingkaran (Donut Chart) */}
                            {getCategoryData().length > 0 ? (
                                <div className="friendly-card p-6">
                                    <h2 className="text-[10px] font-black text-muted uppercase tracking-[0.2em] mb-6 opacity-70">Analisis Kategori</h2>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <PieChart>
                                            <Pie
                                                data={getCategoryData()}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={8}
                                                dataKey="value"
                                                animationDuration={1500}
                                            >
                                                {getCategoryData().map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '16px', color: 'var(--content)', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)' }}
                                                itemStyle={{ color: 'var(--content)', fontWeight: 'bold' }}
                                                formatter={(value) => formatCurrency(value)}
                                            />
                                            <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            ) : (
                                <EmptyState
                                    icon={PieChartIcon}
                                    title="Kosong nih bestie"
                                    description="Belum ada transaksi pengeluaran buat dianalisis."
                                />
                            )}

                            {/* Tombol Ekspor Laporan */}
                            <div className="mt-4">
                                <button
                                    onClick={async () => {
                                        try {
                                            const blob = await api.exportData();
                                            const url = window.URL.createObjectURL(blob);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = 'Spendly_Report.xlsx';
                                            document.body.appendChild(a);
                                            a.click();
                                            a.remove();
                                        } catch (e) {
                                            toast.error('Gagal download laporan');
                                        }
                                    }}
                                    className="w-full flex items-center justify-center gap-3 bg-surface border-2 border-dashed border-border text-muted hover:text-content hover:border-primary p-6 rounded-[2rem] transition-all group active:scale-95"
                                >
                                    <div className="w-10 h-10 bg-background rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                                        <FileText size={20} />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-black text-sm uppercase tracking-[0.1em]">Download Report</p>
                                        <p className="text-[10px] font-bold opacity-60">Format Excel (.xlsx) siap cetak!</p>
                                    </div>
                                </button>
                            </div>
                        </>
                    ) : null}
                </div>
            )}
        </div>
    );
};

export default Statistik;
