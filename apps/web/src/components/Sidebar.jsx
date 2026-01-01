import { useNavigate, useLocation } from 'react-router-dom';
import { Home, BarChart2, Target, GraduationCap, User, Plus, Tag, Bell, Sun, Moon, Users } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { api } from '../lib/api';

const Sidebar = ({ onAddClick }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { theme, setTheme } = useAuthStore();

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        api.updateTheme(newTheme).catch(() => { }); // Sync with backend silently
    };

    const menuItems = [
        { path: '/', label: 'Beranda', icon: <Home size={20} /> },
        { path: '/statistik', label: 'Statistik', icon: <BarChart2 size={20} /> },
        { path: '/patungan', label: 'Patungan', icon: <Users size={20} /> },
        { path: '/kategori', label: 'Kategori', icon: <Tag size={20} /> },
        { path: '/pengingat', label: 'Pengingat', icon: <Bell size={20} /> },
        { path: '/target', label: 'Target & Aset', icon: <Target size={20} /> },
        { path: '/edukasi', label: 'Edukasi', icon: <GraduationCap size={20} /> },
        { path: '/profil', label: 'Profil', icon: <User size={20} /> },
    ];

    return (
        <div className="flex flex-col h-full p-4 bg-surface border-r border-border bg-mesh">
            {/* Header */}
            <div className="flex items-center justify-center mb-10 px-2 group cursor-pointer" onClick={() => navigate('/')}>
                <div className="relative group-hover:rotate-6 transition-transform">
                    <img
                        src="/Spendly_utama.png"
                        alt="Spendly Logo"
                        className="w-56 h-auto max-h-32 object-contain"
                    />
                </div>
            </div>

            {/* Nav Items */}
            <nav className="flex-1 space-y-1">
                {menuItems.map((item) => (
                    <button
                        key={item.path}
                        onClick={() => navigate(item.path)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${location.pathname === item.path
                            ? 'bg-primary text-white shadow-glow-primary font-semibold'
                            : 'text-muted hover:bg-white/5 hover:text-content'
                            }`}
                    >
                        <span className={`transition-transform ${location.pathname === item.path ? 'scale-105' : 'group-hover:scale-105'}`}>
                            {item.icon}
                        </span>
                        <span className="font-display text-sm tracking-wide">{item.label}</span>
                    </button>
                ))}
            </nav>

            {/* Footer Actions */}
            <div className="mt-auto space-y-4">
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-surface border border-border hover:border-primary/30 text-muted transition-all active:scale-95 group/theme"
                >
                    <div className="flex items-center gap-3">
                        <div className="relative w-4 h-4 overflow-hidden">
                            <div className={`absolute inset-0 transition-all duration-500 transform ${theme === 'dark' ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
                                <Moon size={16} className="text-primary fill-primary/20" />
                            </div>
                            <div className={`absolute inset-0 transition-all duration-500 transform ${theme === 'light' ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
                                <Sun size={16} className="text-orange-400 fill-orange-400/20" />
                            </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-content/70 group-hover/theme:text-primary transition-colors">{theme === 'dark' ? 'Gelap' : 'Terang'}</span>
                    </div>
                </button>

                <button
                    onClick={onAddClick}
                    className="w-full bg-gradient-to-r from-primary to-purple-600 text-white font-bold py-3.5 rounded-xl shadow-glow-primary hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
                >
                    <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                    <span className="font-display uppercase tracking-widest text-xs">Transaksi</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
