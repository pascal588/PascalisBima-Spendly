import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Trash2, Plus, ArrowUpCircle, ArrowDownCircle, Tag, Edit2, X } from 'lucide-react';
import { getCategoryIcon, categoryOptions } from '../lib/iconMap';
import { toast } from 'sonner';

const Kategori = () => {
    const [categories, setCategories] = useState([]);
    const [type, setType] = useState('expense'); // 'expense' | 'income'
    const [newCatName, setNewCatName] = useState('');
    const [selectedIcon, setSelectedIcon] = useState('other');
    const [loading, setLoading] = useState(false);
    const [editingCat, setEditingCat] = useState(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const data = await api.getCategories();
            if (data && data.length > 0) {
                setCategories(data);
            }
        } catch (error) {
            console.error('Failed to fetch categories');
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!newCatName.trim()) return;
        setLoading(true);

        const defaultColor = categoryOptions.find(c => c.icon === selectedIcon)?.color || 'bg-gray-500';

        try {
            if (editingCat) {
                const updated = await api.updateCategory(editingCat.id, {
                    name: newCatName,
                    type,
                    color: defaultColor,
                    icon: selectedIcon
                });
                setCategories(categories.map(c => c.id === editingCat.id ? updated : c));
                toast.success('Kategori berhasil diperbarui');
            } else {
                const newCat = await api.createCategory({
                    name: newCatName,
                    type,
                    color: defaultColor,
                    icon: selectedIcon
                });
                setCategories([...categories, newCat]);
                toast.success('Kategori berhasil ditambahkan');
            }
            handleCancelEdit();
        } catch (error) {
            toast.error('Gagal menyimpan kategori');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (cat) => {
        setEditingCat(cat);
        setNewCatName(cat.name);
        setSelectedIcon(cat.icon || 'other');
        // Scroll to form
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingCat(null);
        setNewCatName('');
        setSelectedIcon('other');
    };

    const handleDelete = async (id) => {
        toast('Hapus kategori ini?', {
            action: {
                label: 'Hapus',
                onClick: async () => {
                    try {
                        await api.deleteCategory(id);
                        setCategories(categories.filter(c => c.id !== id));
                        toast.success('Kategori dihapus');
                    } catch (error) {
                        toast.error('Gagal menghapus kategori');
                    }
                },
            },
        });
    };

    const filteredCategories = categories.filter(c => c.type === type);

    return (
        <div className="p-4 space-y-4">
            <h1 className="text-2xl font-bold text-content flex items-center gap-2">
                <Tag size={28} className="text-primary" /> Kelola Kategori
            </h1>
            <p className="text-muted text-sm">Buat dan atur kategori transaksi Anda.</p>

            <div className="bg-surface rounded-2xl p-6 border border-border">
                {/* Type Toggle */}
                <div className="flex bg-background/50 p-1 rounded-xl mb-6 border border-border">
                    <button
                        onClick={() => setType('expense')}
                        className={`flex-1 py-3 px-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${type === 'expense'
                            ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30 shadow-lg shadow-red-500/5'
                            : 'text-muted hover:text-content'
                            }`}
                    >
                        <ArrowDownCircle size={20} /> Pengeluaran
                    </button>
                    <button
                        onClick={() => setType('income')}
                        className={`flex-1 py-3 px-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${type === 'income'
                            ? 'bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/30 shadow-lg shadow-green-500/5'
                            : 'text-muted hover:text-content'
                            }`}
                    >
                        <ArrowUpCircle size={20} /> Pemasukan
                    </button>
                </div>

                {/* List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                    {filteredCategories.length > 0 ? (
                        filteredCategories.map(cat => (
                            <div key={cat.id} className="flex items-center justify-between p-4 bg-background/30 rounded-xl border border-border group hover:border-primary/50 transition-all hover:bg-background/50">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg ${cat.color || 'bg-gray-500'}`}>
                                        {/* Handle both new icon keys and old emojis for compatibility */}
                                        {cat.icon && cat.icon.length > 2 ? getCategoryIcon(cat.icon) : <span className="text-lg">{cat.icon}</span>}
                                    </div>
                                    <span className="text-content font-bold text-lg">{cat.name}</span>
                                </div>
                                <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-all">
                                    <button
                                        onClick={() => handleEdit(cat)}
                                        className="p-2 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-all"
                                    >
                                        <Edit2 size={20} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(cat.id)}
                                        className="p-2 text-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-2 text-center py-10 border-2 border-dashed border-border rounded-xl">
                            <p className="text-muted">Belum ada kategori khusus.</p>
                        </div>
                    )}
                </div>

                {/* Add/Edit Form */}
                <div className="border-t border-border pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-content font-semibold">{editingCat ? 'Edit Kategori' : 'Tambah Kategori Baru'}</h3>
                        {editingCat && (
                            <button onClick={handleCancelEdit} className="text-xs text-muted hover:text-red-500 flex items-center gap-1">
                                <X size={14} /> Batal Edit
                            </button>
                        )}
                    </div>
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="grid grid-cols-4 gap-2 mb-4">
                            {categoryOptions.map(opt => (
                                <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() => setSelectedIcon(opt.icon)}
                                    className={`p-3 rounded-xl flex flex-col items-center gap-2 border transition-all ${selectedIcon === opt.icon ? 'bg-primary/10 border-primary text-primary' : 'bg-background border-transparent text-muted hover:bg-background/80'}`}
                                >
                                    {getCategoryIcon(opt.icon)}
                                    <span className="text-[10px]">{opt.label}</span>
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newCatName}
                                onChange={(e) => setNewCatName(e.target.value)}
                                placeholder="Nama Kategori (contoh: Jajan Sore)"
                                className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                            />
                            <button
                                type="submit"
                                disabled={loading || !newCatName}
                                className={`${editingCat ? 'bg-secondary' : 'bg-primary'} hover:opacity-90 text-white dark:text-black px-6 rounded-xl disabled:opacity-50 transition-colors flex items-center justify-center font-bold`}
                            >
                                {editingCat ? <Check size={24} /> : <Plus size={24} />}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Kategori;
