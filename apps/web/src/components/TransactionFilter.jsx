import { useState } from 'react';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { ArrowUpRight, ArrowDownRight, Banknote, CreditCard, Wallet } from 'lucide-react';

const TransactionFilter = () => {
    const [filters, setFilters] = useState({
        startDate: '', endDate: '', type: 'all', search: ''
    });
    const [results, setResults] = useState([]);
    const [searching, setSearching] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        setSearching(true);
        try {
            const active = {};
            Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all') active[k] = v; });
            const data = await api.filterTransactions(active);
            setResults(data);
            setSearched(true);
        } catch (e) { console.error(e); }
        finally { setSearching(false); }
    };

    const handleExport = async () => {
        try {
            const blob = await api.exportData();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Spendly_${new Date().toISOString().slice(0, 10)}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (e) { toast.error('Export gagal'); }
    };

    const formatCurrency = (amt) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(amt);

    return (
        <div className="space-y-4">
            <div className="bg-surface rounded-2xl p-4 border border-border shadow-sm">
                <form onSubmit={handleSearch} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-muted font-bold block mb-1 uppercase tracking-wider">Dari</label>
                            <input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} className="w-full bg-background border border-border rounded-xl px-3 py-2 text-content text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-inner shadow-black/5" />
                        </div>
                        <div>
                            <label className="text-xs text-muted font-bold block mb-1 uppercase tracking-wider">Sampai</label>
                            <input type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} className="w-full bg-background border border-border rounded-xl px-3 py-2 text-content text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-inner shadow-black/5" />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })} className="bg-background border border-border rounded-xl px-3 py-2 text-content text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-inner shadow-black/5">
                            <option value="all" className="bg-surface">Semua</option>
                            <option value="expense" className="bg-surface">Pengeluaran</option>
                            <option value="income" className="bg-surface">Pemasukan</option>
                        </select>
                        <input type="text" placeholder="Cari transaksi..." value={filters.search} onChange={e => setFilters({ ...filters, search: e.target.value })} className="flex-1 bg-background border border-border rounded-xl px-3 py-2 text-content text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-inner shadow-black/5" />
                    </div>
                    <button type="submit" disabled={searching} className="w-full bg-primary text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">{searching ? 'Mencari...' : 'Terapkan Filter'}</button>
                    <button type="button" onClick={handleExport} className="w-full bg-background text-green-600 dark:text-secondary border border-green-500/30 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-green-500/5 transition-colors">📊 Ekspor Excel</button>
                </form>
            </div>

            {searched && (
                <div className="space-y-3">
                    <h3 className="text-muted text-sm font-bold px-1 uppercase tracking-wider italic">Ditemukan {results.length} transaksi</h3>
                    {results.length === 0 ? <div className="text-center py-12 text-muted bg-surface rounded-2xl border border-border border-dashed font-medium">Tidak ada hasil yang cocok</div> :
                        results.map(t => (
                            <div key={t.id} className="bg-surface rounded-2xl p-4 border border-border flex justify-between items-center shadow-sm group hover:shadow-md transition-all">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-xl ${t.type === 'income' ? 'bg-green-500/10 text-green-600 dark:text-green-400' : 'bg-red-500/10 text-red-500'}`}>
                                        {t.type === 'income' ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                                    </div>
                                    <div>
                                        <p className="text-content font-bold capitalize">{t.category}</p>
                                        <div className="flex items-center gap-2 text-[10px] text-muted font-medium">
                                            <span className="flex items-center gap-1">
                                                {t.paymentMethod === 'cash' ? <Banknote size={10} /> :
                                                    t.paymentMethod === 'debit' ? <CreditCard size={10} /> :
                                                        <Wallet size={10} />}
                                                {t.paymentMethod || 'cash'}
                                            </span>
                                            <span>•</span>
                                            <span>{new Date(t.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}</span>
                                            {t.description && <span>• {t.description}</span>}
                                            {t.attachment && <span className="text-primary ml-1 text-[8px] bg-primary/10 px-1 rounded border border-primary/20">LAMPIRAN</span>}
                                        </div>
                                    </div>
                                </div>
                                <p className={`font-bold text-base ${t.type === 'income' ? 'text-green-600 dark:text-secondary' : 'text-red-500'}`}>{t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}</p>
                            </div>
                        ))
                    }
                </div>
            )}
        </div>
    );
};
export default TransactionFilter;
