import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { TrendingDown, AlertTriangle, CheckCircle, Hourglass, Zap } from 'lucide-react';

const RunwayWidget = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const res = await api.getRunwayPrediction();
                setData(res);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return <div className="h-32 bg-surface rounded-[2rem] animate-pulse border border-border"></div>;
    if (!data) return null;

    const { days, status, message } = data;

    const config = {
        SAFE: { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: CheckCircle },
        WARNING: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20', icon: TrendingDown },
        DANGER: { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: AlertTriangle }
    }[status] || { color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20', icon: Hourglass };

    const progress = Math.min(100, (days / 30) * 100);

    return (
        <div className="friendly-card p-6 bg-gradient-to-br from-surface to-background relative overflow-hidden group">
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <p className="text-muted text-[10px] font-black uppercase tracking-[0.2em] opacity-70">Prediksi Runway</p>
                    <div className={`p-2 rounded-xl border ${config.bg} ${config.color} ${config.border} shadow-sm transition-transform group-hover:scale-110`}>
                        <Zap size={14} className="fill-current" />
                    </div>
                </div>

                <div className="flex items-end gap-2 mb-4">
                    <span className="text-4xl sm:text-5xl font-black text-content font-display tracking-tight leading-none">{days}</span>
                    <span className="text-[10px] sm:text-xs font-black text-muted uppercase tracking-widest mb-1 sm:mb-2 opacity-50">Hari Lagi</span>
                </div>

                <div className="space-y-4">
                    <p className="text-[10px] text-content/70 font-bold leading-relaxed line-clamp-2">
                        {message}
                    </p>
                    <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest opacity-60">
                            <span className="text-muted">Batas Aman</span>
                            <span className={config.color}>{days > 30 ? '30+' : days} Hari</span>
                        </div>
                        <div className="h-2.5 w-full bg-surface-variant rounded-full overflow-hidden p-0.5 border border-border">
                            <div
                                className={`h-full rounded-full transition-all duration-1000 ${status === 'DANGER' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' :
                                    status === 'WARNING' ? 'bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]' : 'bg-secondary shadow-[0_0_10px_rgba(132,204,22,0.5)]'
                                    }`}
                                style={{ width: `${progress}%` }}
                            >
                                <div className="w-full h-full bg-white/20 animate-pulse"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:scale-110 group-hover:rotate-12 transition-all duration-700">
                <Zap size={160} />
            </div>
        </div>
    );
};

export default RunwayWidget;
