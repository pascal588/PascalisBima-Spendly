import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Bell, Plus, Check, Trash2, Calendar, AlertCircle, Edit2, X } from 'lucide-react';
import { toast } from 'sonner';

const Reminders = () => {
    const [reminders, setReminders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingReminder, setEditingReminder] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        type: 'bill', // bill | saving
        dueDate: '',
        frequency: 'once' // once | weekly | monthly
    });

    useEffect(() => {
        fetchReminders();
    }, []);

    const fetchReminders = async () => {
        try {
            const data = await api.getReminders();
            setReminders(data);
        } catch (error) {
            console.error('Failed to fetch reminders');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingReminder) {
                await api.updateReminder(editingReminder.id, formData);
                toast.success('Pengingat diperbarui!');
            } else {
                await api.createReminder(formData);
                toast.success('Pengingat berhasil dibuat!');
            }
            handleCancelEdit();
            fetchReminders();
        } catch (error) {
            toast.error('Gagal menyimpan pengingat');
        }
    };

    const handleEdit = (item) => {
        setEditingReminder(item);
        setFormData({
            title: item.title,
            amount: item.amount,
            type: item.type,
            dueDate: new Date(item.dueDate).toISOString().split('T')[0],
            frequency: item.frequency
        });
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingReminder(null);
        setFormData({ title: '', amount: '', type: 'bill', dueDate: '', frequency: 'once' });
        setShowForm(false);
    };

    const handlePay = async (id) => {
        toast('Tandai sudah dibayar?', {
            description: 'Transaksi akan dibuat otomatis di catatan keuangan.',
            action: {
                label: 'Bayar',
                onClick: async () => {
                    try {
                        await api.payReminder(id);
                        fetchReminders();
                        toast.success('Berhasil dibayar!');
                    } catch (error) {
                        toast.error('Gagal memproses pembayaran');
                    }
                },
            },
        });
    };

    const handleDelete = async (id) => {
        toast('Hapus pengingat ini?', {
            action: {
                label: 'Hapus',
                onClick: async () => {
                    try {
                        await api.deleteReminder(id);
                        setReminders(reminders.filter(r => r.id !== id));
                        toast.success('Pengingat dihapus');
                    } catch (error) {
                        toast.error('Gagal menghapus');
                    }
                },
            },
        });
    };

    const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(val));
    const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <div className="p-4 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-content flex items-center gap-2">
                        Pengingat Tagihan <Bell className="text-primary" />
                    </h1>
                    <p className="text-muted text-sm">Jangan lewatkan pembayaran penting.</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-primary text-white p-3 rounded-xl hover:bg-primary/90 transition-colors"
                >
                    <Plus size={24} />
                </button>
            </div>

            {/* Form */}
            {showForm && (
                <div className="bg-surface p-6 rounded-2xl border border-border animate-in fade-in slide-in-from-top-4">
                    <h2 className="text-lg font-bold text-content mb-4">Tambah Pengingat Baru</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="Nama Tagihan (misal: Bayar Kos)"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                className="bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Jumlah (Rp)"
                                value={formData.amount}
                                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                                className="bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <select
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                                className="bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="bill" className="bg-surface text-content">Tagihan (Bill)</option>
                                <option value="saving" className="bg-surface text-content">Tabungan (Saving)</option>
                            </select>
                            <input
                                type="date"
                                value={formData.dueDate}
                                onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                                className="bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary"
                                required
                            />
                            <select
                                value={formData.frequency}
                                onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                                className="bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                                <option value="once" className="bg-surface text-content">Sekali Bayar</option>
                                <option value="weekly" className="bg-surface text-content">Mingguan</option>
                                <option value="monthly" className="bg-surface text-content">Bulanan</option>
                            </select>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={handleCancelEdit} className="px-6 py-2 text-muted hover:text-content">Batal</button>
                            <button type="submit" className="bg-secondary text-white dark:text-black px-6 py-2 rounded-xl font-bold">
                                {editingReminder ? 'Perbarui' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* List */}
            <div className="grid gap-4">
                {reminders.map(item => {
                    const isOverdue = item.status === 'overdue' || (item.status === 'pending' && new Date(item.dueDate) < new Date());
                    const isPaid = item.status === 'paid';

                    return (
                        <div key={item.id} className={`bg-surface p-5 rounded-2xl border transition-all ${isOverdue && !isPaid ? 'border-red-500/50 bg-red-500/5' : 'border-border'}`}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-center gap-3 sm:gap-4">
                                    <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-lg sm:text-xl shrink-0 ${item.type === 'bill' ? 'bg-orange-500/20 text-orange-600 dark:text-orange-500' : 'bg-blue-500/20 text-blue-600 dark:text-blue-500'}`}>
                                        {item.type === 'bill' ? '🧾' : '💰'}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="text-lg sm:text-xl font-bold text-content truncate">{item.title}</h3>
                                        <div className="flex flex-wrap items-center gap-2 text-[10px] sm:text-sm text-muted mt-0.5">
                                            <div className="flex items-center gap-1">
                                                <Calendar size={12} className="sm:w-[14px]" />
                                                <span>{formatDate(item.dueDate)}</span>
                                            </div>
                                            <span className="opacity-40 hidden sm:inline">•</span>
                                            <span className="bg-background px-1.5 py-0.5 rounded text-[8px] sm:text-[10px] uppercase font-black">{item.frequency}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center sm:items-end justify-between sm:justify-start sm:flex-col gap-1 sm:gap-1">
                                    <p className="text-base sm:text-lg font-black text-content">{formatCurrency(item.amount)}</p>
                                    <span className={`text-[9px] sm:text-xs font-black px-2 py-0.5 sm:py-1 rounded inline-block ${isPaid ? 'bg-green-500/20 text-green-600 dark:text-green-400' :
                                        isOverdue ? 'bg-red-500/20 text-red-600 dark:text-red-400' : 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                                        }`}>
                                        {isPaid ? 'PAID' : isOverdue ? 'OVERDUE' : 'PENDING'}
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-4 pt-4 border-t border-border flex items-center justify-end gap-2">
                                <button
                                    onClick={() => handleEdit(item)}
                                    className="p-2.5 text-muted hover:text-primary active:scale-90"
                                    title="Edit"
                                >
                                    <Edit2 size={18} />
                                </button>
                                <button
                                    onClick={() => handleDelete(item.id)}
                                    className="p-2.5 text-muted hover:text-red-500 active:scale-90"
                                    title="Hapus"
                                >
                                    <Trash2 size={18} />
                                </button>
                                {!isPaid && (
                                    <button
                                        onClick={() => handlePay(item.id)}
                                        className="flex items-center gap-2 bg-green-500/10 hover:bg-green-500/20 text-green-600 dark:text-green-400 px-3 sm:px-4 py-2 rounded-xl font-black text-xs sm:text-sm transition-all active:scale-95 ml-2"
                                    >
                                        <Check size={16} className="sm:w-[18px]" />
                                        <span>{window.innerWidth < 640 ? 'Bayar' : 'Mark as Paid'}</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}

                {!loading && reminders.length === 0 && (
                    <div className="text-center py-12 bg-surface rounded-2xl border border-border border-dashed">
                        <AlertCircle className="mx-auto text-muted mb-3" size={48} />
                        <p className="text-muted">Belum ada pengingat tagihan.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reminders;
