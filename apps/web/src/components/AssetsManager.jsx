import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Edit2, Trash2, X, Check } from 'lucide-react';
import { toast } from 'sonner';

const AssetsManager = () => {
    const [assets, setAssets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);
    const [editingAsset, setEditingAsset] = useState(null);
    const [form, setForm] = useState({ name: '', type: 'Cash', value: '', notes: '' });

    useEffect(() => {
        fetchAssets();
    }, []);

    const fetchAssets = async () => {
        try {
            const data = await api.getAssets();
            setAssets(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingAsset) {
                await api.updateAsset(editingAsset.id, { ...form, value: parseFloat(form.value) });
                toast.success('Aset berhasil diperbarui');
            } else {
                await api.createAsset({ ...form, value: parseFloat(form.value) });
                toast.success('Aset berhasil ditambahkan');
            }
            handleCancelEdit();
            fetchAssets();
        } catch (e) {
            toast.error('Gagal menyimpan aset');
        }
    };

    const handleEdit = (asset) => {
        setEditingAsset(asset);
        setForm({
            name: asset.name,
            type: asset.type,
            value: asset.value,
            notes: asset.notes || ''
        });
        setShowAdd(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleCancelEdit = () => {
        setEditingAsset(null);
        setForm({ name: '', type: 'Cash', value: '', notes: '' });
        setShowAdd(false);
    };

    const handleDelete = async (id) => {
        toast('Hapus aset ini?', {
            action: {
                label: 'Hapus',
                onClick: async () => {
                    try {
                        await api.deleteAsset(id);
                        fetchAssets();
                        toast.success('Aset dihapus');
                    } catch (e) {
                        toast.error('Gagal menghapus');
                    }
                },
            },
        });
    };

    const totalValue = assets.reduce((sum, a) => sum + a.value, 0);

    const formatCurrency = (amount) => {
        const value = Number(amount);
        if (isNaN(value)) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value);
    };

    return (
        <div className="space-y-4">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-600 rounded-xl p-5 shadow-lg shadow-blue-500/10">
                <p className="text-white/80 text-sm font-medium">Total Kekayaan (Aset)</p>
                <h2 className="text-3xl font-bold text-white">{formatCurrency(totalValue)}</h2>
            </div>

            {showAdd && (
                <form onSubmit={handleSubmit} className="bg-surface rounded-xl p-4 border border-border space-y-3 shadow-xl animate-in fade-in slide-in-from-top-4">
                    <div className="flex items-center justify-between mb-2">
                        <h3 className="text-content font-bold">{editingAsset ? 'Edit Aset' : 'Tambah Aset Baru'}</h3>
                        {editingAsset && (
                            <button type="button" onClick={handleCancelEdit} className="text-xs text-muted hover:text-red-500 flex items-center gap-1">
                                <X size={14} /> Batal
                            </button>
                        )}
                    </div>
                    <input
                        placeholder="Nama Aset (misal: Dana Darurat)"
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium" required
                    />
                    <div className="flex gap-2">
                        <select
                            value={form.type}
                            onChange={e => setForm({ ...form, type: e.target.value })}
                            className="bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                        >
                            <option value="Cash" className="bg-surface text-content">Cash/Bank</option>
                            <option value="Investment" className="bg-surface text-content">Investasi</option>
                            <option value="Property" className="bg-surface text-content">Properti</option>
                            <option value="Digital" className="bg-surface text-content">Digital/Crypto</option>
                            <option value="Other" className="bg-surface text-content">Lainnya</option>
                        </select>
                        <input
                            type="number"
                            placeholder="Nilai (Rp)"
                            value={form.value}
                            onChange={e => setForm({ ...form, value: e.target.value })}
                            className="flex-1 bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium" required
                        />
                    </div>
                    <input
                        placeholder="Catatan (opsional)"
                        value={form.notes}
                        onChange={e => setForm({ ...form, notes: e.target.value })}
                        className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                    />
                    <button type="submit" className={`w-full ${editingAsset ? 'bg-secondary' : 'bg-blue-600'} text-white py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-95 transition-all flex items-center justify-center gap-2`}>
                        {editingAsset ? <Check size={20} /> : null}
                        {editingAsset ? 'Perbarui Aset' : 'Simpan Aset'}
                    </button>
                </form>
            )}

            {!showAdd && (
                <button
                    onClick={() => setShowAdd(true)}
                    className="w-full bg-background border-2 border-blue-500/30 text-blue-600 dark:text-blue-400 py-3 rounded-xl font-bold border-dashed transition-all hover:bg-blue-500/5"
                >
                    + Tambah Aset Manual
                </button>
            )}

            <div className="space-y-3">
                {assets.map(asset => (
                    <div key={asset.id} className="bg-surface p-4 rounded-xl border border-border flex justify-between items-center">
                        <div>
                            <h3 className="font-bold text-content">{asset.name}</h3>
                            <p className="text-xs text-muted">{asset.type} • {asset.notes || 'Tanpa catatan'}</p>
                        </div>
                        <div className="text-right flex flex-col items-end">
                            <p className="font-bold text-blue-600 dark:text-blue-400">{formatCurrency(asset.value)}</p>
                            <div className="flex items-center gap-2 mt-2">
                                <button
                                    onClick={() => handleEdit(asset)}
                                    className="p-1.5 text-muted hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={() => handleDelete(asset.id)}
                                    className="p-1.5 text-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
                {assets.length === 0 && !loading && (
                    <p className="text-center text-muted py-4">Belum ada aset yang tercatat.</p>
                )}
            </div>
        </div>
    );
};

export default AssetsManager;
