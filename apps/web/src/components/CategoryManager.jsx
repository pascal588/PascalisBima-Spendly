import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { Trash2, Plus, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

const CategoryManager = () => {
    const [categories, setCategories] = useState([]);
    const [type, setType] = useState('expense'); // 'expense' | 'income'
    const [newCatName, setNewCatName] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const data = await api.getCategories();
            setCategories(data);
        } catch (error) {
            console.error('Failed to fetch categories');
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!newCatName.trim()) return;
        setLoading(true);

        try {
            const newCat = await api.createCategory({
                name: newCatName,
                type,
                color: type === 'income' ? 'bg-green-500' : 'bg-red-500', // Default colors
                icon: type === 'income' ? '💰' : '💸' // Default icons
            });
            setCategories([...categories, newCat]);
            setNewCatName('');
        } catch (error) {
            toast.error('Gagal menambah kategori');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Hapus kategori ini?')) return;
        try {
            await api.deleteCategory(id);
            setCategories(categories.filter(c => c.id !== id));
        } catch (error) {
            toast.error('Gagal menghapus kategori');
        }
    };

    const filteredCategories = categories.filter(c => c.type === type);

    return (
        <div className="bg-surface rounded-2xl p-6 border border-white/10">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-2xl">🏷️</span> Kelola Kategori
            </h2>

            {/* Type Toggle */}
            <div className="flex bg-white/5 p-1 rounded-xl mb-6">
                <button
                    onClick={() => setType('expense')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${type === 'expense'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                        : 'text-white/50 hover:text-white'
                        }`}
                >
                    <ArrowDownCircle size={18} /> Pengeluaran
                </button>
                <button
                    onClick={() => setType('income')}
                    className={`flex-1 py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-all ${type === 'income'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/50'
                        : 'text-white/50 hover:text-white'
                        }`}
                >
                    <ArrowUpCircle size={18} /> Pemasukan
                </button>
            </div>

            {/* List */}
            <div className="space-y-3 mb-6 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {filteredCategories.length > 0 ? (
                    filteredCategories.map(cat => (
                        <div key={cat.id} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 group hover:border-white/20 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-lg ${cat.color || 'bg-gray-500'}`}>
                                    {cat.icon || (cat.type === 'income' ? '💰' : '💸')}
                                </div>
                                <span className="text-white font-medium">{cat.name}</span>
                            </div>
                            <button
                                onClick={() => handleDelete(cat.id)}
                                className="text-white/30 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-6 text-white/30 text-sm">
                        Belum ada kategori khusus.
                    </div>
                )}
            </div>

            {/* Add Form */}
            <form onSubmit={handleAdd} className="flex gap-2">
                <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Nama Kategori Baru..."
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                />
                <button
                    type="submit"
                    disabled={loading || !newCatName}
                    className="bg-primary hover:bg-primary/90 text-white p-3 rounded-xl disabled:opacity-50 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </form>
        </div>
    );
};

export default CategoryManager;
