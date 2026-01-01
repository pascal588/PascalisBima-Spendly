import { PieChart, ShieldAlert, TrendingUp, Snowflake, GraduationCap } from 'lucide-react';

const Education = () => {
    const articles = [
        {
            id: 1,
            title: "Aturan 50/30/20",
            category: "Dasar",
            content: "Metode simpel mengatur gaji: 50% untuk kebutuhan, 30% keinginan, dan 20% tabungan/investasi. Ini membantu menyeimbangkan hidup saat ini dan masa depan.",
            icon: PieChart
        },
        {
            id: 2,
            title: "Dana Darurat 101",
            category: "Tabungan",
            content: "Targetkan 3-6 kali pengeluaran bulanan. Simpan di tempat yang aman dan cair (mudah diambil), seperti Reksa Dana Pasar Uang atau rekening terpisah.",
            icon: ShieldAlert
        },
        {
            id: 3,
            title: "Melawan Inflasi",
            category: "Investasi",
            content: "Inflasi membuat uang 'mengecil'. Investasi di saham, emas, atau properti secara jangka panjang membantu uangmu tumbuh lebih cepat daripada kenaikan harga barang.",
            icon: TrendingUp
        },
        {
            id: 4,
            title: "Cara Lunasi Utang",
            category: "Utang",
            content: "Metode Avalanche: Bayar bunga tertinggi dulu (hemat uang). Metode Snowball: Bayar utang terkecil dulu (menang mental). Pilih yang membuatmu semangat!",
            icon: Snowflake
        }
    ];

    return (
        <div className="p-4 space-y-4">
            <div className="mb-4">
                <h1 className="text-2xl font-bold text-content flex items-center gap-2">Edukasi <GraduationCap size={28} className="text-primary" /></h1>
                <p className="text-muted text-sm">Tingkatkan literasi keuanganmu</p>
            </div>

            <div className="grid gap-4">
                {articles.map(article => {
                    const Icon = article.icon;
                    return (
                        <div key={article.id} className="bg-surface p-5 rounded-2xl border border-border hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5 group">
                            <div className="flex items-start justify-between mb-3">
                                <span className="bg-background text-primary px-3 py-1 rounded-lg text-xs uppercase font-bold tracking-wider border border-border">{article.category}</span>
                                <Icon size={28} className="text-secondary group-hover:scale-110 transition-transform" />
                            </div>
                            <h2 className="text-xl font-bold text-content mb-2">{article.title}</h2>
                            <p className="text-muted text-sm leading-relaxed">
                                {article.content}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="mt-8 bg-gradient-to-r from-primary/10 to-purple-500/10 p-6 rounded-2xl text-center border border-primary/20">
                <p className="text-content font-bold">Ingin belajar lebih?</p>
                <p className="text-muted text-sm mt-1">Chat dengan AI Insight kami untuk topik khusus!</p>
            </div>
        </div>
    );
};

export default Education;
