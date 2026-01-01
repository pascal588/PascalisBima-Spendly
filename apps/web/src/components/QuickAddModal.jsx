import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { getCategoryIcon } from '../lib/iconMap';
import { X, Camera, ArrowUpCircle, ArrowDownCircle, Check, Loader2, Banknote, CreditCard, Wallet } from 'lucide-react';
import { toast } from 'sonner';

const QuickAddModal = ({ onClose, onSuccess, initialFile, initialData }) => {
    const isEditMode = !!initialData?.id;

    const [formData, setFormData] = useState({
        amount: initialData?.amount || '',
        category: initialData?.category || 'food',
        type: initialData?.type || 'expense',
        description: initialData?.description || '',
        paymentMethod: initialData?.paymentMethod || 'cash',
        date: initialData?.createdAt ? new Date(initialData.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    });
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [isScanning, setIsScanning] = useState(false);

    const [categories, setCategories] = useState([]);

    // Default categories if API empty - using keys now
    const defaultCategories = [
        { id: 'def1', name: 'Makan', type: 'expense', icon: 'food', color: 'bg-orange-500' },
        { id: 'def2', name: 'Transport', type: 'expense', icon: 'transport', color: 'bg-blue-500' },
        { id: 'def3', name: 'Belanja', type: 'expense', icon: 'shopping', color: 'bg-pink-500' },
        { id: 'def4', name: 'Gaji', type: 'income', icon: 'salary', color: 'bg-green-500' },
        { id: 'def5', name: 'Hadiah', type: 'income', icon: 'gift', color: 'bg-purple-500' },
    ];

    useEffect(() => {
        const loadCategories = async () => {
            try {
                const data = await api.getCategories();
                if (data && data.length > 0) {
                    setCategories(data);
                } else {
                    setCategories(defaultCategories);
                }
            } catch (e) {
                setCategories(defaultCategories);
            }
        };
        loadCategories();
    }, []);

    // Magic Scan: Auto-scan jika ada initialFile
    useEffect(() => {
        if (initialFile) {
            setFile(initialFile);
            setPreview(URL.createObjectURL(initialFile));

            // Tunggu sebentar agar state preview siap, lalu scan
            const timer = setTimeout(() => {
                handleScan(initialFile);
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [initialFile]);

    const handleFileChange = (e) => {
        const selected = e.target.files[0];
        if (selected) {
            setFile(selected);
            setPreview(URL.createObjectURL(selected));
        }
    };

    const handleScan = async (fileToScan = file) => {
        const targetFile = fileToScan;
        if (!targetFile) {
            toast.error('Pilih foto struk dulu ya!');
            return;
        }

        setIsScanning(true);
        try {
            const result = await api.scanReceipt(targetFile);
            if (result.success && result.data) {
                const { amount, category, description } = result.data;

                setFormData(prev => ({
                    ...prev,
                    amount: amount || prev.amount,
                    category: category || prev.category,
                    description: description || prev.description,
                }));

                toast.success('Struk berhasil dibaca! ✨');
            }
        } catch (error) {
            console.error('Scan Error:', error);
            toast.error('Gagal membaca struk. Coba foto lebih jelas atau input manual.');
        } finally {
            setIsScanning(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isEditMode) {
                // Mode Edit: Update transaksi yang ada
                await api.updateTransaction(initialData.id, {
                    ...formData,
                    amount: parseFloat(formData.amount),
                });
                toast.success('Transaksi berhasil diperbarui!');
            } else {
                // Mode Create: Buat transaksi baru
                await api.createTransaction({
                    ...formData,
                    amount: parseFloat(formData.amount),
                }, file);
                toast.success('Transaksi berhasil disimpan!');
            }
            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            console.error('Failed to save transaction:', error);
            toast.error('Gagal menyimpan transaksi. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
            <div className="bg-surface w-full sm:max-w-lg sm:rounded-2xl rounded-t-3xl p-6 max-h-[90vh] overflow-y-auto border-t border-border sm:border shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-content">{isEditMode ? 'Edit Transaksi' : 'Catat Transaksi'}</h2>
                    <button
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-background/50 hover:bg-background flex items-center justify-center transition-colors text-content"
                    >
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Type Toggle */}
                    <div className="flex gap-2 p-1 bg-background/50 rounded-xl border border-border">
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'expense' })}
                            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${formData.type === 'expense'
                                ? 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30 shadow-lg shadow-red-500/5'
                                : 'text-muted hover:text-content'
                                }`}
                        >
                            <ArrowDownCircle size={20} /> Pengeluaran
                        </button>
                        <button
                            type="button"
                            onClick={() => setFormData({ ...formData, type: 'income' })}
                            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${formData.type === 'income'
                                ? 'bg-secondary/10 text-secondary border border-secondary/30 shadow-lg shadow-secondary/5'
                                : 'text-muted hover:text-content'
                                }`}
                        >
                            <ArrowUpCircle size={20} /> Pemasukan
                        </button>
                    </div>

                    {/* Date */}
                    <div>
                        <label className="block text-sm font-medium text-muted mb-2">
                            Tanggal
                        </label>
                        <input
                            type="date"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                            required
                        />
                    </div>

                    {/* Amount */}
                    <div>
                        <label className="block text-sm font-medium text-muted mb-2">
                            Jumlah (Rp)
                        </label>
                        <input
                            type="number"
                            inputMode="numeric"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            placeholder="0"
                            className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted/30"
                            required
                        />
                    </div>

                    {/* Payment Method */}
                    <div>
                        <label className="block text-sm font-medium text-muted mb-2">
                            Metode Pembayaran
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                            {[
                                { id: 'cash', label: 'Tunai', icon: Banknote },
                                { id: 'debit', label: 'Debit', icon: CreditCard },
                                { id: 'e_wallet', label: 'E-Wallet', icon: Wallet },
                            ].map((method) => {
                                const Icon = method.icon;
                                return (
                                    <button
                                        key={method.id}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                                        className={`py-2 px-1 rounded-xl font-medium text-[10px] sm:text-xs flex flex-col items-center gap-1 transition-all border ${formData.paymentMethod === method.id
                                            ? 'bg-primary/20 border-primary text-primary shadow-sm'
                                            : 'bg-background/50 border-border text-muted hover:border-muted'
                                            }`}
                                    >
                                        <Icon size={20} />
                                        <span>{method.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted mb-2">
                            Kategori
                        </label>
                        <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                            {categories
                                .filter(c => c.type === formData.type)
                                .map((cat) => (
                                    <button
                                        key={cat.id || cat.value}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, category: cat.name || cat.value })}
                                        className={`py-3 px-4 rounded-xl font-medium transition-all text-left flex items-center gap-3 ${formData.category === (cat.name || cat.value)
                                            ? `${cat.color || 'bg-primary'} text-white shadow-lg`
                                            : 'bg-background/50 text-muted hover:bg-background border border-border'
                                            }`}
                                    >
                                        <span className="text-white">
                                            {cat.icon && cat.icon.length > 2 ? getCategoryIcon(cat.icon) : <span className="text-xl">{cat.icon}</span>}
                                        </span>
                                        <span>{cat.name || cat.label}</span>
                                    </button>
                                ))}
                            {categories.filter(c => c.type === formData.type).length === 0 && (
                                <p className="col-span-2 text-center text-muted/50 text-sm py-8 border border-dashed border-border rounded-xl">
                                    Belum ada kategori.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Description & Photo */}
                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Catatan (Opsional)
                            </label>
                            <input
                                type="text"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Cth: Makan Siang"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary placeholder:text-muted/30"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Bukti Foto
                            </label>
                            <div className="flex items-center gap-3">
                                <label className="flex-1 cursor-pointer bg-background border border-dashed border-border hover:border-primary rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition-all group">
                                    <Camera size={20} className="text-muted group-hover:text-primary transition-colors" />
                                    <span className="text-sm text-muted group-hover:text-primary transition-colors">
                                        {file ? file.name : 'Ambil/Pilih Foto'}
                                    </span>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                </label>
                                {preview && (
                                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-white/20 relative group/preview">
                                        <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                        {isScanning && (
                                            <div className="absolute inset-0 bg-primary/20 flex flex-col items-center justify-center overflow-hidden">
                                                <div className="w-full h-0.5 bg-secondary shadow-[0_0_8px_rgba(132,204,22,1)] animate-scan-line"></div>
                                            </div>
                                        )}
                                        <button
                                            type="button"
                                            disabled={isScanning}
                                            onClick={() => { setFile(null); setPreview(null); }}
                                            className="absolute top-0 right-0 bg-red-500/80 p-0.5 rounded-bl opacity-0 group-hover/preview:opacity-100 transition-opacity"
                                        >
                                            <X size={12} className="text-white" />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {file && !isScanning && !formData.amount && (
                                <button
                                    type="button"
                                    onClick={handleScan}
                                    className="mt-2 w-full bg-secondary/10 text-secondary border border-secondary/30 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-secondary/20 transition-all"
                                >
                                    <ArrowUpCircle size={14} className="rotate-45" /> Ekstrak Data dari Struk ✨
                                </button>
                            )}

                            {isScanning && (
                                <div className="mt-2 text-center">
                                    <p className="text-[10px] text-secondary font-bold animate-pulse">Sedang membaca data struk...</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="pt-2 pb-6 sm:pb-0">
                        <button
                            type="submit"
                            disabled={loading || !formData.amount}
                            className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${loading || !formData.amount
                                ? 'bg-white/10 text-white/30 cursor-not-allowed'
                                : 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/30 active:scale-95'
                                }`}
                        >
                            {loading ? <Loader2 className="animate-spin" /> : <Check />}
                            {loading ? 'Menyimpan...' : 'Simpan Transaksi'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuickAddModal;
