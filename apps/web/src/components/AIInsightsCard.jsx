import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { Sparkles, Lightbulb } from 'lucide-react';

const AIInsightsCard = () => {
    const [insight, setInsight] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchInsight();
    }, []);

    const fetchInsight = async () => {
        try {
            const data = await api.getAIInsights();
            if (data.insights && data.insights.length > 0) {
                setInsight(data.insights[0]); // Show latest
            } else {
                setInsight({
                    content: "Selamat datang! Terus catat pengeluaranmu untuk mendapatkan insight AI di sini.",
                    type: "spending_insight"
                });
            }
        } catch (error) {
            console.error('Failed to fetch insight');
            setInsight({ // Fallback UI on error
                content: "Selamat datang! Terus catat pengeluaranmu untuk mendapatkan insight AI di sini.",
                type: "spending_insight"
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) return null;

    return (
        <div className="friendly-card p-6 bg-gradient-to-br from-surface to-background relative overflow-hidden group">
            <div className="absolute -top-6 -right-6 w-24 h-24 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all text-primary">
                <Sparkles size={100} className="opacity-10 rotate-12" />
            </div>

            <div className="flex items-center gap-2 mb-4 relative z-10">
                <div className="p-2 bg-primary/20 rounded-xl text-primary">
                    <Sparkles size={18} className="animate-pulse" />
                </div>
                <h3 className="font-black text-content text-[10px] uppercase tracking-[0.2em] font-display">AI Guide</h3>
            </div>

            <div className="relative z-10">
                <p className="text-content text-sm font-bold leading-relaxed italic opacity-90">
                    "{insight?.content}"
                </p>
            </div>

            <div className="mt-4 pt-4 border-t border-border relative z-10">
                <button className="w-full py-2 text-[10px] font-black text-primary uppercase tracking-widest hover:tracking-[0.2em] transition-all text-left flex items-center gap-2">
                    Tanya AI lebih lanjut <Sparkles size={12} />
                </button>
            </div>
        </div>
    );
};

export default AIInsightsCard;
