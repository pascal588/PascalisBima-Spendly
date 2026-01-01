import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { api } from '../lib/api';
import { User, LogOut, Flame, Trophy, BookOpen, Tag, Sun, Moon, Target } from 'lucide-react';
import { toast } from 'sonner';

const Profil = () => {
    const { user, logout, theme, setTheme } = useAuthStore();
    const navigate = useNavigate();
    const [streak, setStreak] = useState(null);
    const [achievements, setAchievements] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [streakData, achievementData] = await Promise.all([
                api.getStreak().catch(() => ({ currentStreak: 0 })),
                api.getAchievements().catch(() => []),
            ]);
            setStreak(streakData);
            setAchievements(Array.isArray(achievementData) ? achievementData : []);
        } catch (error) {
            console.error('Failed to fetch profile data:', error);
        }
    };

    const handleLogout = () => {
        logout();
        toast.success('Sampai jumpa lagi!');
        navigate('/login');
    };

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        toast.info(`Mode ${newTheme === 'dark' ? 'Gelap' : 'Terang'} diaktifkan`);
        api.updateTheme(newTheme).catch(() => { });
    };

    const unlockedCount = achievements ? achievements.filter(a => a.unlocked).length : 0;

    return (
        <div className="p-4 space-y-4">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-content flex items-center gap-2"><User /> Profil</h1>
                <p className="text-muted text-sm">Kelola akun dan pengaturan</p>
            </div>

            {/* User Card */}
            <div className="bg-gradient-to-br from-primary to-purple-600 rounded-2xl p-6 shadow-xl">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center text-white border-2 border-white/30">
                        <User size={32} />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-xl font-bold text-white">{user?.name || 'User'}</h2>
                        <p className="text-white/80 text-sm">{user?.email || 'email@example.com'}</p>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-surface rounded-xl p-4 border border-border flex flex-col items-center text-center">
                    <div className="bg-orange-500/20 p-3 rounded-full mb-2 text-orange-500">
                        <Flame size={24} fill="currentColor" />
                    </div>
                    <p className="text-content text-2xl font-bold">
                        {streak?.currentStreak || 0} hari
                    </p>
                    <p className="text-muted text-sm">Streak</p>
                </div>

                <div className="bg-surface rounded-xl p-4 border border-border flex flex-col items-center text-center">
                    <div className="bg-yellow-500/20 p-3 rounded-full mb-2 text-yellow-500">
                        <Trophy size={24} fill="currentColor" />
                    </div>
                    <p className="text-content text-2xl font-bold">
                        {unlockedCount}/{achievements.length}
                    </p>
                    <p className="text-muted text-sm">Pencapaian</p>
                </div>
            </div>

            {/* Settings & Knowledge */}
            <div className="bg-surface rounded-2xl p-6 border border-border">
                <h2 className="text-lg font-semibold text-content mb-4">Pengaturan & Edukasi</h2>
                <div className="space-y-3">
                    {/* Mobile Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="w-full text-left p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-between group md:hidden"
                    >
                        <div className="flex items-center gap-3">
                            {theme === 'dark' ? <Moon size={20} className="text-purple-400" /> : <Sun size={20} className="text-orange-400" />}
                            <span className="text-content font-medium">Mode {theme === 'dark' ? 'Gelap' : 'Terang'}</span>
                        </div>
                        <span className="text-muted group-hover:text-content transition-colors">→</span>
                    </button>

                    {/* Mobile Target Link */}
                    <button
                        onClick={() => navigate('/target')}
                        className="w-full text-left p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-between group md:hidden"
                    >
                        <div className="flex items-center gap-3">
                            <Target size={20} className="text-primary" />
                            <span className="text-content font-medium">Target & Aset</span>
                        </div>
                        <span className="text-muted group-hover:text-content transition-colors">→</span>
                    </button>

                    <button onClick={() => navigate('/kategori')} className="w-full text-left p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                            <Tag size={20} className="text-secondary" />
                            <span className="text-content font-medium">Kelola Kategori</span>
                        </div>
                        <span className="text-muted group-hover:text-content transition-colors">→</span>
                    </button>
                    <button onClick={() => navigate('/edukasi')} className="w-full text-left p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors flex items-center justify-between group">
                        <div className="flex items-center gap-3">
                            <BookOpen size={20} className="text-primary" />
                            <span className="text-content font-medium">Artikel Keuangan</span>
                        </div>
                        <span className="text-muted group-hover:text-content transition-colors">→</span>
                    </button>

                </div>
            </div>

            {/* Logout Button */}
            <button
                onClick={handleLogout}
                className="w-full bg-red-500/10 border border-red-500/30 text-red-400 py-4 rounded-xl font-bold hover:bg-red-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
                <LogOut size={20} /> Keluar
            </button>
        </div>
    );
};

export default Profil;
