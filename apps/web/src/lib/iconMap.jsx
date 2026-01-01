import {
    Utensils, Car, ShoppingBag, Gamepad2, Smartphone, Wallet, Package,
    Briefcase, Gift, GraduationCap, Home, Heart, Plane, Music, Coffee,
    AlertCircle
} from 'lucide-react';

export const getCategoryIcon = (iconName, size = 20) => {
    switch (iconName) {
        case 'food': case 'burger': return <Utensils size={size} />;
        case 'transport': case 'car': return <Car size={size} />;
        case 'shopping': case 'bag': return <ShoppingBag size={size} />;
        case 'entertainment': case 'game': return <Gamepad2 size={size} />;
        case 'bills': case 'phone': return <Smartphone size={size} />;
        case 'salary': case 'money': return <Wallet size={size} />;
        case 'other': case 'box': return <Package size={size} />;
        case 'work': return <Briefcase size={size} />;
        case 'gift': return <Gift size={size} />;
        case 'education': return <GraduationCap size={size} />;
        case 'home': return <Home size={size} />;
        case 'health': return <Heart size={size} />;
        case 'travel': return <Plane size={size} />;
        case 'music': return <Music size={size} />;
        case 'coffee': return <Coffee size={size} />;
        default: return <Package size={size} />; // Fallback
    }
};

export const categoryOptions = [
    { value: 'food', label: 'Makanan', icon: 'food', color: 'bg-orange-500' },
    { value: 'transport', label: 'Transport', icon: 'transport', color: 'bg-blue-500' },
    { value: 'shopping', label: 'Belanja', icon: 'shopping', color: 'bg-pink-500' },
    { value: 'entertainment', label: 'Hiburan', icon: 'entertainment', color: 'bg-purple-500' },
    { value: 'bills', label: 'Tagihan', icon: 'bills', color: 'bg-red-500' },
    { value: 'salary', label: 'Gaji', icon: 'salary', color: 'bg-green-500' },
    { value: 'education', label: 'Edukasi', icon: 'education', color: 'bg-indigo-500' },
    { value: 'health', label: 'Kesehatan', icon: 'health', color: 'bg-rose-500' },
    { value: 'other', label: 'Lainnya', icon: 'other', color: 'bg-gray-500' },
];
