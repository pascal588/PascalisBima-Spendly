import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import {
    Users, Plus, Check, Trash2, ArrowRight,
    ChevronRight, Receipt, UserPlus, X, Wallet
} from 'lucide-react';
import { toast } from 'sonner';

const Patungan = () => {
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('list');  // Pastikan input-nya angka valid, bukan aneh-aneh
    const [selectedBill, setSelectedBill] = useState(null);

    // State buat nampung data pas bikin patungan baru
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        title: '',
        totalAmount: '',
        participants: [], // { name: '', amount: 0 }
        items: [], // { name: '', price: 0, quantity: 1, assignedTo: index }
        splitType: 'equal' // Tipe bagi: equal (bagi rata) | itemized (per item)
    });

    useEffect(() => {
        fetchBills();
    }, []);

    const fetchBills = async () => {
        try {
            const data = await api.getSplitBills();
            setBills(data);
        } catch (error) {
            console.error('Failed to fetch split bills');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateBill = async () => {
        try {
            // Itung ulang nominalnya kalau tipenya per item
            let finalParticipants = [...formData.participants];
            if (formData.splitType === 'equal') {
                const perPerson = parseFloat(formData.totalAmount) / finalParticipants.length;
                finalParticipants = finalParticipants.map(p => ({ ...p, amount: perPerson }));
            }

            const payload = {
                title: formData.title,
                totalAmount: parseFloat(formData.totalAmount),
                participants: finalParticipants,
                items: formData.items.map(item => ({
                    ...item,
                    assignedTo: item.assignedTo !== null ? finalParticipants[item.assignedTo].name : null
                }))
            };

            await api.createSplitBill(payload);
            toast.success('Patungan berhasil dibuat!');
            setStep(1);
            setFormData({ title: '', totalAmount: '', participants: [], items: [], splitType: 'equal' });
            setView('list');
            fetchBills();
        } catch (error) {
            toast.error('Gagal membuat patungan');
        }
    };

    const handleMarkPaid = async (participantId, currentStatus) => {
        try {
            await api.updateParticipantStatus(participantId, !currentStatus);
            toast.success(currentStatus ? 'Status diubah ke belum bayar' : 'Berhasil ditandai lunas!');

            // Refresh data setelah status berubah
            const updatedDetail = await api.getSplitBillDetail(selectedBill.id);
            setSelectedBill(updatedDetail);
            fetchBills();
        } catch (error) {
            toast.error('Gagal mengupdate status');
        }
    };

    const handleDelete = async (id) => {
        toast('Hapus data patungan ini?', {
            action: {
                label: 'Hapus',
                onClick: async () => {
                    try {
                        await api.deleteSplitBill(id);
                        toast.success('Patungan dihapus');
                        setBills(bills.filter(b => b.id !== id));
                        if (selectedBill?.id === id) setView('list');
                    } catch (error) {
                        toast.error('Gagal menghapus');
                    }
                }
            }
        });
    };

    const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(val));

    if (loading) return <div className="p-8 text-center animate-pulse">Memuat data...</div>;

    return (
        <div className="p-4 space-y-6">
            {/* Judul Halaman */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-content font-display uppercase tracking-tight flex items-center gap-2">
                        Patungan <Users className="text-primary" />
                    </h1>
                    <p className="text-muted text-xs font-bold uppercase tracking-widest opacity-60">Kelola patungan dengan mudah</p>
                </div>
                {view === 'list' && (
                    <button
                        onClick={() => setView('create')}
                        className="bg-primary text-white p-3 rounded-2xl shadow-glow-primary active:scale-95 transition-all"
                    >
                        <Plus size={24} />
                    </button>
                )}
                {view !== 'list' && (
                    <button
                        onClick={() => { setView('list'); setStep(1); }}
                        className="p-3 bg-surface border border-border rounded-2xl text-muted"
                    >
                        <X size={20} />
                    </button>
                )}
            </div>

            {/* TAMPILAN: Daftar Patungan */}
            {view === 'list' && (
                <div className="grid gap-4">
                    {bills.length === 0 ? (
                        <div className="text-center py-12 bg-surface rounded-[2rem] border border-border border-dashed">
                            <Receipt className="mx-auto text-muted mb-3 opacity-20" size={64} />
                            <p className="text-muted font-bold">Belum ada catatan patungan.</p>
                            <button onClick={() => setView('create')} className="mt-4 text-primary font-black text-xs uppercase tracking-widest">Mulai Sekarang</button>
                        </div>
                    ) : (
                        bills.map(bill => {
                            const paidCount = bill.participants.filter(p => p.isPaid).length;
                            const totalCount = bill.participants.length;
                            return (
                                <div
                                    key={bill.id}
                                    onClick={async () => {
                                        const detail = await api.getSplitBillDetail(bill.id);
                                        setSelectedBill(detail);
                                        setView('detail');
                                    }}
                                    className="friendly-card p-5 group cursor-pointer relative overflow-hidden"
                                >
                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-lg font-black text-content truncate mb-1">{bill.title}</h3>
                                            <p className="text-primary font-black text-sm">{formatCurrency(bill.totalAmount)}</p>
                                        </div>
                                        <div className="text-right shrink-0 ml-4">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-muted mb-1">Status Bayar</p>
                                            <p className="text-xs font-black text-content">{paidCount} / {totalCount}</p>
                                        </div>
                                    </div>

                                    {/* Bar Indikator Pembayaran */}
                                    <div className="w-full h-1.5 bg-background rounded-full overflow-hidden mb-2 relative z-10">
                                        <div
                                            className="h-full bg-secondary transition-all duration-500"
                                            style={{ width: `${(paidCount / totalCount) * 100}%` }}
                                        ></div>
                                    </div>

                                    <div className="flex justify-between items-center text-[10px] font-bold text-muted relative z-10 uppercase tracking-widest">
                                        <span>{new Date(bill.createdAt).toLocaleDateString('id-ID')}</span>
                                        <span className="flex items-center gap-1 group-hover:text-primary transition-colors">Detail <ChevronRight size={12} /></span>
                                    </div>

                                    <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:scale-110 transition-transform duration-700">
                                        <Users size={100} />
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* TAMPILAN: Detail Rincian Patungan */}
            {view === 'detail' && selectedBill && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    <div className="friendly-card p-6 bg-gradient-to-br from-primary to-purple-600 text-white border-none shadow-glow-primary">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-2xl font-black font-display uppercase tracking-tight">{selectedBill.title}</h2>
                                <p className="text-white/60 text-[10px] font-black tracking-widest uppercase mt-1">Dibuat: {new Date(selectedBill.createdAt).toLocaleDateString('id-ID')}</p>
                            </div>
                            <button onClick={() => handleDelete(selectedBill.id)} className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all">
                                <Trash2 size={20} />
                            </button>
                        </div>
                        <p className="text-4xl font-black font-display tracking-tight">{formatCurrency(selectedBill.totalAmount)}</p>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-xs font-black text-muted uppercase tracking-[0.2em] px-1">Daftar Patungan</h3>
                        <div className="grid gap-3">
                            {selectedBill.participants.map(p => (
                                <div key={p.id} className={`friendly-card p-4 flex items-center justify-between transition-all ${p.isPaid ? 'opacity-60 bg-surface/50 border-green-500/20' : ''}`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black ${p.isPaid ? 'bg-green-500/20 text-green-500' : 'bg-primary/20 text-primary'}`}>
                                            {p.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-content">{p.name}</p>
                                            <p className="text-xs font-black text-primary">{formatCurrency(p.amount)}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleMarkPaid(p.id, p.isPaid)}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${p.isPaid ? 'bg-green-500 text-white' : 'bg-background border border-border text-muted hover:border-primary hover:text-primary'}`}
                                    >
                                        {p.isPaid ? 'Lunas' : 'Bayar'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {selectedBill.items?.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-xs font-black text-muted uppercase tracking-[0.2em] px-1">Rincian Item</h3>
                            <div className="bg-surface rounded-3xl border border-border overflow-hidden">
                                {selectedBill.items.map((item, idx) => (
                                    <div key={item.id} className={`p-4 flex items-center justify-between ${idx !== selectedBill.items.length - 1 ? 'border-border' : ''}`} style={{ borderBottomWidth: idx !== selectedBill.items.length - 1 ? '1px' : '0px' }}>
                                        <div>
                                            <p className="font-bold text-content text-sm">{item.name} <span className="text-muted text-[10px]">x{item.quantity}</span></p>
                                            <p className="text-[10px] font-black text-primary uppercase">{item.assignedTo ? `Untuk: ${item.assignedTo}` : 'Dibagi Rata'}</p>
                                        </div>
                                        <p className="font-black text-sm text-content">{formatCurrency(item.price * item.quantity)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* TAMPILAN: Form Buat Patungan Baru */}
            {view === 'create' && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                    {/* Titik Indikator Langkah */}
                    <div className="flex justify-center gap-2 mb-8">
                        {[1, 2].map(i => (
                            <div key={i} className={`h-2 rounded-full transition-all duration-300 ${step === i ? 'w-8 bg-primary' : 'w-2 bg-border'}`}></div>
                        ))}
                    </div>

                    {step === 1 && (
                        <div className="friendly-card p-6 space-y-4">
                            <h2 className="text-lg font-black text-content uppercase tracking-tight mb-2">Basic Info</h2>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted uppercase tracking-widest">Nama Kegiatan</label>
                                    <input
                                        type="text"
                                        placeholder="Misal: Makan Malam McD"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full bg-background border border-border rounded-2xl px-5 py-4 text-content focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted uppercase tracking-widest">Total Tagihan</label>
                                    <div className="relative">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-muted font-black">Rp</span>
                                        <input
                                            type="number"
                                            placeholder="0"
                                            value={formData.totalAmount}
                                            onChange={e => setFormData({ ...formData, totalAmount: e.target.value })}
                                            className="w-full bg-background border border-border rounded-2xl pl-12 pr-5 py-4 text-content focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-black text-xl"
                                        />
                                    </div>
                                </div>
                            </div>
                            <button
                                disabled={!formData.title || !formData.totalAmount}
                                onClick={() => setStep(2)}
                                className="w-full bg-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-glow-primary active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                Lanjut <ArrowRight size={18} />
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-6">
                            <div className="friendly-card p-6">
                                <h2 className="text-lg font-black text-content uppercase tracking-tight mb-4">Siapa aja yang ikut?</h2>
                                <div className="space-y-3 mb-6">
                                    {formData.participants.map((p, idx) => (
                                        <div key={idx} className="flex gap-2">
                                            <div className="flex-1 bg-background border border-border rounded-2xl px-5 py-3 flex items-center justify-between">
                                                <span className="font-bold text-content">{p.name || 'Anonymous'}</span>
                                                <span className="text-xs font-black text-primary">{formatCurrency(parseFloat(formData.totalAmount) / (formData.participants.length))}</span>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    const newP = [...formData.participants];
                                                    newP.splice(idx, 1);
                                                    setFormData({ ...formData, participants: newP });
                                                }}
                                                className="p-3 bg-red-500/10 text-red-500 rounded-2xl"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex gap-2">
                                    <input
                                        id="pname"
                                        type="text"
                                        placeholder="Nama teman..."
                                        className="flex-1 bg-background border border-border rounded-2xl px-5 py-3 text-content focus:outline-none focus:border-primary font-bold"
                                        onKeyPress={e => {
                                            if (e.key === 'Enter') {
                                                const val = e.target.value;
                                                if (val) {
                                                    setFormData({ ...formData, participants: [...formData.participants, { name: val, amount: 0 }] });
                                                    e.target.value = '';
                                                }
                                            }
                                        }}
                                    />
                                    <button
                                        onClick={() => {
                                            const el = document.getElementById('pname');
                                            if (el.value) {
                                                setFormData({ ...formData, participants: [...formData.participants, { name: el.value, amount: 0 }] });
                                                el.value = '';
                                            }
                                        }}
                                        className="p-3 bg-secondary text-white rounded-2xl"
                                    >
                                        <UserPlus size={18} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setStep(1)}
                                    className="flex-1 bg-surface border border-border py-4 rounded-2xl font-black uppercase tracking-widest text-muted"
                                >
                                    Kembali
                                </button>
                                <button
                                    disabled={formData.participants.length === 0}
                                    onClick={handleCreateBill}
                                    className="flex-[2] bg-primary text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-glow-primary active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    Selesai <Check size={18} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Patungan;
