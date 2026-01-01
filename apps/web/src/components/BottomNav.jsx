import { NavLink, useLocation } from 'react-router-dom';
import { Home, BarChart2, Bell, User, Plus, Target, Users } from 'lucide-react';

const BottomNav = ({ onAddClick }) => {
    const location = useLocation();

    const navItems = [
        { path: '/', icon: Home, label: 'Beranda' },
        { path: '/patungan', icon: Users, label: 'Patungan' },
        { path: '/pengingat', icon: Bell, label: 'Tagihan' },
        { path: '/profil', icon: User, label: 'Profil' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-surface/80 backdrop-blur-xl border-t border-border z-50 md:hidden">
            <div className="max-w-screen-xl mx-auto px-4">
                <div className="flex items-center justify-around h-20 relative">
                    {/* Item 0: Home */}
                    <NavLink to={navItems[0].path} className="flex flex-col items-center gap-1.5 transition-all active:scale-95">
                        <div className={`p-2 rounded-xl transition-all ${location.pathname === navItems[0].path ? 'bg-primary/20 text-primary' : 'text-muted'}`}>
                            <Home size={22} className={location.pathname === navItems[0].path ? 'fill-primary' : ''} />
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest font-display ${location.pathname === navItems[0].path ? 'text-primary' : 'text-muted opacity-60'}`}>{navItems[0].label}</span>
                    </NavLink>

                    {/* Item 1: Patungan */}
                    <NavLink to={navItems[1].path} className="flex flex-col items-center gap-1.5 transition-all active:scale-95">
                        <div className={`p-2 rounded-xl transition-all ${location.pathname === navItems[1].path ? 'bg-primary/20 text-primary' : 'text-muted'}`}>
                            <Users size={22} className={location.pathname === navItems[1].path ? 'fill-primary' : ''} />
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest font-display ${location.pathname === navItems[1].path ? 'text-primary' : 'text-muted opacity-60'}`}>{navItems[1].label}</span>
                    </NavLink>

                    {/* CENTER FAB */}
                    <div className="relative">
                        <button
                            onClick={onAddClick}
                            className="absolute left-1/2 -translate-x-1/2 -top-10 w-14 h-14 bg-gradient-to-br from-primary to-purple-600 rounded-2xl shadow-[0_8px_30px_-6px_rgba(124,58,237,0.5)] flex items-center justify-center active:scale-90 transition-all z-10 border-4 border-surface group"
                        >
                            <Plus size={28} className="text-white group-hover:rotate-90 transition-transform duration-300" />
                        </button>
                        <div className="w-14"></div>
                    </div>

                    {/* Item 2: Tagihan */}
                    <NavLink to={navItems[2].path} className="flex flex-col items-center gap-1.5 transition-all active:scale-95">
                        <div className={`p-2 rounded-xl transition-all ${location.pathname === navItems[2].path ? 'bg-primary/20 text-primary' : 'text-muted'}`}>
                            <Bell size={22} className={location.pathname === navItems[2].path ? 'fill-primary text-primary' : ''} />
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest font-display ${location.pathname === navItems[2].path ? 'text-primary' : 'text-muted opacity-60'}`}>{navItems[2].label}</span>
                    </NavLink>

                    {/* Item 3: Profile */}
                    <NavLink to={navItems[3].path} className="flex flex-col items-center gap-1.5 transition-all active:scale-95">
                        <div className={`p-2 rounded-xl transition-all ${location.pathname === navItems[3].path ? 'bg-primary/20 text-primary' : 'text-muted'}`}>
                            <User size={22} className={location.pathname === navItems[3].path ? 'fill-primary text-primary' : ''} />
                        </div>
                        <span className={`text-[9px] font-black uppercase tracking-widest font-display ${location.pathname === navItems[3].path ? 'text-primary' : 'text-muted opacity-60'}`}>{navItems[3].label}</span>
                    </NavLink>
                </div>
            </div>
        </nav>
    );
};

export default BottomNav;
