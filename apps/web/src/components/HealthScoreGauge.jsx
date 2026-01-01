import React from 'react';
import { Sparkles } from 'lucide-react';

const HealthScoreGauge = ({ score = 0 }) => {
    // Score is 0-100
    const strokeDasharray = 157; // Half of circle circumference (pi * r)
    const strokeDashoffset = strokeDasharray - (score / 100) * strokeDasharray;

    const getStatusText = (s) => {
        if (s >= 80) return { label: 'Slay ✨', color: 'text-green-400' };
        if (s >= 60) return { label: 'Chill 😎', color: 'text-blue-400' };
        if (s >= 40) return { label: 'Sus 🤨', color: 'text-yellow-400' };
        return { label: 'Boncos 😭', color: 'text-red-400' };
    };

    const status = getStatusText(score);

    return (
        <div className="friendly-card p-6 bg-gradient-to-br from-surface to-background relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Sparkles size={48} className="text-primary rotate-12" />
            </div>
            <h4 className="text-[10px] font-black text-muted uppercase tracking-[0.2em] mb-4 opacity-70">Financial Health</h4>
            <div className="relative w-40 sm:w-48 h-24 sm:h-28 mx-auto">
                <svg className="w-full h-full" viewBox="0 0 100 60">
                    {/* Background track */}
                    <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="10"
                        className="text-border"
                        strokeLinecap="round"
                    />
                    {/* Progress track */}
                    <path
                        d="M 10 50 A 40 40 0 0 1 90 50"
                        fill="none"
                        stroke="url(#gauge-gradient-friendly)"
                        strokeWidth="10"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-1000 ease-out"
                        strokeLinecap="round"
                    />
                    <defs>
                        <linearGradient id="gauge-gradient-friendly" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#EF4444" /> {/* Merah (Boncos) */}
                            <stop offset="100%" stopColor="#22C55E" /> {/* Hijau (Slay) */}
                        </linearGradient>
                    </defs>
                </svg>
                <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
                    <span className="text-4xl font-black text-content leading-none font-display tracking-tight drop-shadow-glow">{score}</span>
                    <span className={`text-xs font-black ${status.color} uppercase mt-1 tracking-wider`}>
                        {status.label}
                    </span>
                </div>
            </div>

            <p className="text-[10px] text-muted font-bold text-center mt-3 px-4 leading-relaxed opacity-70">
                {score >= 80 ? 'Anjayy, dompet lo sehat banget bestie! Pertahanin!' :
                    score >= 50 ? 'Not bad lah, tapi kurangin jajan boba ya.' :
                        'Waduh, bahaya nih! Minta bantuan AI Insight buruan!'}
            </p>
        </div>
    );
};

export default HealthScoreGauge;
