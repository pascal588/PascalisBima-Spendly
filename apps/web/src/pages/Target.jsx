import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import AssetsManager from '../components/AssetsManager';
import { Target as TargetIcon, Plus, User, Award, Rocket, Leaf, Edit, Trash2, Edit2, X, Check } from 'lucide-react';
import { getCategoryIcon } from '../lib/iconMap';
import { toast } from 'sonner';

// Diganti dari Goals.jsx ke Target.jsx biar konsisten pakai Bahasa Indonesia
const Target = () => {
    const [activeTab, setActiveTab] = useState('wishlist');
    const [wishlists, setWishlists] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [achievements, setAchievements] = useState([]);
    const [loading, setLoading] = useState(true);

    // State untuk Form Tambah Data
    const [showAddWishlist, setShowAddWishlist] = useState(false);
    const [editingWishlist, setEditingWishlist] = useState(null);
    const [wishlistForm, setWishlistForm] = useState({ itemName: '', targetPrice: '' });

    const [showAddBudget, setShowAddBudget] = useState(false);
    const [budgetForm, setBudgetForm] = useState({ category: 'food', amount: '' });

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        try {
            const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
            const [wishlistData, achievementData, budgetData] = await Promise.all([
                api.getWishlists(),
                api.getAchievements(),
                api.getBudgetProgress(currentMonth)
            ]);

            setWishlists(Array.isArray(wishlistData) ? wishlistData : []);
            setAchievements(Array.isArray(achievementData) ? achievementData : []);
            setBudgets(Array.isArray(budgetData) ? budgetData : []);

        } catch (error) {
            console.error('Gagal mengambil data target:', error);
            setWishlists([]);
            setAchievements([]);
            setBudgets([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAddWishlist = async (e) => {
        e.preventDefault();
        try {
            if (editingWishlist) {
                await api.updateWishlist(editingWishlist.id, {
                    itemName: wishlistForm.itemName,
                    targetPrice: parseFloat(wishlistForm.targetPrice),
                });
                toast.success('Impian diperbarui!');
            } else {
                await api.createWishlist({
                    itemName: wishlistForm.itemName,
                    targetPrice: parseFloat(wishlistForm.targetPrice),
                });
                toast.success('Impian berhasil ditambahkan! Ayo menabung! 🚀');
            }
            handleCancelWishlist();
            fetchData();
        } catch (error) {
            console.error('Gagal menyimpan wishlist:', error);
            toast.error('Gagal menyimpan wishlist');
        }
    };

    const handleEditWishlist = (item) => {
        setEditingWishlist(item);
        setWishlistForm({ itemName: item.itemName, targetPrice: item.targetPrice });
        setShowAddWishlist(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelWishlist = () => {
        setEditingWishlist(null);
        setWishlistForm({ itemName: '', targetPrice: '' });
        setShowAddWishlist(false);
    };

    const handleDeleteWishlist = async (id) => {
        toast('Hapus impian ini?', {
            action: {
                label: 'Hapus',
                onClick: async () => {
                    try {
                        await api.deleteWishlist(id);
                        fetchData();
                        toast.success('Dihapus');
                    } catch (e) { toast.error('Gagal hapus'); }
                }
            }
        });
    };

    const handleAddBudget = async (e) => {
        e.preventDefault();
        try {
            const currentMonth = new Date().toISOString().slice(0, 7);
            await api.createBudget({
                category: budgetForm.category,
                amount: parseFloat(budgetForm.amount),
                monthYear: currentMonth
            });
            setBudgetForm({ category: 'food', amount: '' });
            setShowAddBudget(false);
            fetchData();
            toast.success('Anggaran berhasil ditetapkan!');
        } catch (error) {
            console.error('Gagal set budget:', error);
            toast.error('Gagal menetapkan anggaran');
        }
    };

    const handleDeleteBudget = async (id) => {
        toast('Hapus anggaran ini?', {
            action: {
                label: 'Hapus',
                onClick: async () => {
                    try {
                        await api.deleteBudget(id);
                        fetchData();
                        toast.success('Anggaran dihapus');
                    } catch (e) { toast.error('Gagal hapus'); }
                }
            }
        });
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

    const categories = [
        { value: 'food', label: 'Makanan', icon: 'food' },
        { value: 'transport', label: 'Transportasi', icon: 'transport' },
        { value: 'shopping', label: 'Belanja', icon: 'shopping' },
        { value: 'entertainment', label: 'Hiburan', icon: 'entertainment' },
        { value: 'bills', label: 'Tagihan', icon: 'bills' },
        { value: 'salary', label: 'Gaji', icon: 'salary' },
        { value: 'other', label: 'Lainnya', icon: 'other' },
    ];

    const getAchievementIcon = (type) => {
        switch (type) {
            case 'first_tx': return <Leaf size={24} className="text-green-400" />;
            case 'casual': return <Edit size={24} className="text-blue-400" />;
            case 'pro': return <Rocket size={24} className="text-purple-400" />;
            default: return <Award size={24} className="text-yellow-400" />;
        }
    };

    if (loading) return <div className="p-4"><div className="bg-surface h-64 animate-pulse rounded-2xl"></div></div>;

    const unlockedAchievements = Array.isArray(achievements) ? achievements.filter(a => a.unlocked) : [];

    return (
        <div className="p-4 space-y-4">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-2xl font-bold text-content flex items-center gap-2">Target & Aset <TargetIcon className="text-primary" /></h1>
                    <p className="text-muted text-sm">Rencanakan masa depanmu</p>
                </div>
            </div>

            <div className="flex p-1 bg-background border border-border rounded-xl mb-4 overflow-x-auto custom-scrollbar gap-1">
                <button
                    onClick={() => setActiveTab('wishlist')}
                    className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'wishlist' ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-content'}`}
                >
                    Impian
                </button>
                <button
                    onClick={() => setActiveTab('budgets')}
                    className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'budgets' ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-content'}`}
                >
                    Anggaran
                </button>
                <button
                    onClick={() => setActiveTab('assets')}
                    className={`flex-1 min-w-[90px] py-2 text-xs font-bold rounded-lg transition-all ${activeTab === 'assets' ? 'bg-primary text-white shadow-md' : 'text-muted hover:text-content'}`}
                >
                    Aset
                </button>
            </div>

            {activeTab === 'assets' && <AssetsManager />}

            {activeTab === 'wishlist' && (
                <div className="space-y-4">
                    <button
                        onClick={() => setShowAddWishlist(!showAddWishlist)}
                        className="w-full bg-background border-2 border-primary/30 text-primary py-3 rounded-xl font-bold border-dashed transition-all flex items-center justify-center gap-2 hover:bg-primary/5"
                    >
                        {showAddWishlist ? 'Batal' : <><Plus size={20} /> Tambah Impian Baru</>}
                    </button>

                    {showAddWishlist && (
                        <form onSubmit={handleAddWishlist} className="bg-surface rounded-xl p-4 border border-border space-y-3 shadow-xl animate-in fade-in slide-in-from-top-4">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-content font-bold">{editingWishlist ? 'Edit Impian' : 'Tambah Impian Baru'}</h3>
                                {editingWishlist && (
                                    <button type="button" onClick={handleCancelWishlist} className="text-xs text-muted hover:text-red-500 flex items-center gap-1">
                                        <X size={14} /> Batal
                                    </button>
                                )}
                            </div>
                            <input
                                type="text"
                                value={wishlistForm.itemName}
                                onChange={(e) => setWishlistForm({ ...wishlistForm, itemName: e.target.value })}
                                placeholder="Nama Barang"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                                required
                            />
                            <input
                                type="number"
                                value={wishlistForm.targetPrice}
                                onChange={(e) => setWishlistForm({ ...wishlistForm, targetPrice: e.target.value })}
                                placeholder="Harga Target (Rp)"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                                required
                            />
                            <button type="submit" className={`w-full ${editingWishlist ? 'bg-secondary' : 'bg-primary'} text-white dark:text-black py-3 rounded-xl font-bold flex items-center justify-center gap-2`}>
                                {editingWishlist ? <Check size={20} /> : null}
                                {editingWishlist ? 'Perbarui Impian' : 'Simpan'}
                            </button>
                        </form>
                    )}

                    {wishlists.map((item) => (
                        <div key={item.id} className="bg-surface rounded-xl p-4 border border-border group">
                            <div className="flex justify-between mb-2">
                                <div>
                                    <h3 className="font-bold text-content">{item.itemName}</h3>
                                    <div className="flex items-center gap-2 mt-2 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleEditWishlist(item)} className="p-1 text-muted hover:text-primary active:scale-90"><Edit2 size={16} /></button>
                                        <button onClick={() => handleDeleteWishlist(item.id)} className="p-1 text-muted hover:text-red-500 active:scale-90"><Trash2 size={16} /></button>
                                    </div>
                                </div>
                                <span className="text-primary font-bold text-sm sm:text-base">{formatCurrency(item.targetPrice)}</span>
                            </div>
                            <div className="bg-background h-2 rounded-full overflow-hidden mb-2">
                                <div
                                    className="bg-secondary h-full rounded-full transition-all"
                                    style={{ width: `${Math.min(item.progress || 0, 100)}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between text-xs text-muted">
                                <span>{item.progress ? item.progress.toFixed(0) : 0}% Terkumpul</span>
                                <span>Kurang {formatCurrency(item.remaining)}</span>
                            </div>
                        </div>
                    ))}
                    {wishlists.length === 0 && !showAddWishlist && <p className="text-center text-muted py-4">Belum ada wishlist.</p>}
                </div>
            )}

            {activeTab === 'budgets' && (
                <div className="space-y-4">
                    <button
                        onClick={() => setShowAddBudget(!showAddBudget)}
                        className="w-full bg-white/5 hover:bg-white/10 border border-primary/50 text-primary py-3 rounded-xl font-semibold border-dashed transition-all flex items-center justify-center gap-2"
                    >
                        {showAddBudget ? 'Batal' : <><Plus size={20} /> Atur Anggaran Bulanan</>}
                    </button>

                    {showAddBudget && (
                        <form onSubmit={handleAddBudget} className="bg-surface rounded-xl p-4 border border-border space-y-3 shadow-xl">
                            <select
                                value={budgetForm.category}
                                onChange={(e) => setBudgetForm({ ...budgetForm, category: e.target.value })}
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                            >
                                {categories.map(c => <option key={c.value} value={c.value} className="bg-surface text-content">{c.label}</option>)}
                            </select>
                            <input
                                type="number"
                                value={budgetForm.amount}
                                onChange={(e) => setBudgetForm({ ...budgetForm, amount: e.target.value })}
                                placeholder="Jumlah Anggaran (Rp)"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                                required
                            />
                            <button type="submit" className="w-full bg-primary text-white py-2 rounded-xl font-bold">Simpan Anggaran</button>
                        </form>
                    )}

                    <div className="grid gap-3">
                        {budgets.map((budget) => {
                            const cat = categories.find(c => c.value === budget.category);
                            let progressColor = 'bg-green-500';
                            let textColor = 'text-green-400';
                            if (budget.percentage >= 100) {
                                progressColor = 'bg-red-500';
                                textColor = 'text-red-400';
                            } else if (budget.percentage >= 80) {
                                progressColor = 'bg-yellow-500';
                                textColor = 'text-yellow-400';
                            }

                            return (
                                <div key={budget.id} className="bg-surface p-4 rounded-xl border border-border group">
                                    <div className="flex justify-between items-center mb-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center text-primary">
                                                {cat ? getCategoryIcon(cat.icon) : getCategoryIcon('other')}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-content capitalize">{cat ? cat.label : budget.category}</h3>
                                                <p className={`text-xs ${textColor} font-bold`}>
                                                    {budget.percentage >= 100 ? 'Overbudget!' : budget.percentage >= 80 ? 'Hati-hati' : 'Aman'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right flex flex-col items-end shrink-0">
                                            <p className="text-content font-bold text-sm sm:text-base">{formatCurrency(budget.spent)} <span className="text-muted text-[10px] font-normal">/ {formatCurrency(budget.amount)}</span></p>
                                            <div className="flex items-center gap-2">
                                                <p className="text-xs text-muted">{budget.percentage.toFixed(0)}%</p>
                                                <button onClick={() => handleDeleteBudget(budget.id)} className="p-1 text-muted hover:text-red-500 transition-opacity"><Trash2 size={14} /></button>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="h-2 w-full bg-background rounded-full overflow-hidden">
                                        <div
                                            className={`h-full ${progressColor} transition-all duration-500`}
                                            style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                        {budgets.length === 0 && !showAddBudget && (
                            <p className="text-center text-muted py-8">Belum ada anggaran bulan ini</p>
                        )}
                    </div>
                </div>
            )}

            <div className="bg-surface rounded-2xl p-4 border border-border mt-6">
                <h2 className="text-lg font-semibold text-content mb-3">Pencapaian Terbaru</h2>
                <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                    {unlockedAchievements.length > 0 ? unlockedAchievements.map(a => (
                        <div key={a.id} className="flex-shrink-0 bg-background border border-primary/30 p-3 rounded-xl w-28 text-center flex flex-col items-center shadow-sm">
                            <div className="mb-2 p-2 bg-primary/10 rounded-full">{getAchievementIcon(a.type)}</div>
                            <div className="text-[10px] text-content leading-tight font-bold">{a.title}</div>
                        </div>
                    )) : <p className="text-muted text-sm">Gunakan aplikasi untuk membuka achievements!</p>}
                </div>
            </div>
        </div>
    );
};

export default Target;
