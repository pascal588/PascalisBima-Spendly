import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { AlertCircle, ArrowRight, Bell, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const BillReminderAlert = () => {
    const [urgentReminders, setUrgentReminders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUrgent = async () => {
            try {
                const data = await api.getReminders();
                const now = new Date();
                const threeDaysFromNow = new Date();
                threeDaysFromNow.setDate(now.getDate() + 3);

                const urgent = data.filter(r => {
                    if (r.status === 'paid') return false;
                    const dueDate = new Date(r.dueDate);
                    // Overdue or due within 3 days
                    return dueDate <= threeDaysFromNow;
                }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

                setUrgentReminders(urgent);
            } catch (error) {
                console.error('Failed to fetch urgent reminders:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchUrgent();
    }, []);

    if (loading || urgentReminders.length === 0) return null;

    const topBill = urgentReminders[0];
    const isOverdue = new Date(topBill.dueDate) < new Date();

    return (
        <div
            onClick={() => navigate('/reminders')}
            className={`cursor-pointer group relative overflow-hidden p-4 rounded-3xl border transition-all active:scale-[0.98] ${isOverdue
                    ? 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
                    : 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400'
                }`}
        >
            <div className="flex items-center gap-3 relative z-10">
                <div className={`p-2 rounded-xl shrink-0 ${isOverdue ? 'bg-red-500 text-white' : 'bg-orange-500 text-white'}`}>
                    <Bell size={18} className="animate-bounce" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="font-black text-[10px] uppercase tracking-widest opacity-80 mb-0.5">
                        {isOverdue ? '⚠️ Tagihan Lewat Jatuh Tempo' : '🔔 Tagihan Segera Datang'}
                    </p>
                    <p className="font-bold text-sm truncate">
                        {topBill.title} - <span className="opacity-80">Jatuh tempo {new Date(topBill.dueDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                    </p>
                </div>
                <div className="text-right shrink-0 flex items-center gap-2">
                    {urgentReminders.length > 1 && (
                        <span className="text-[10px] font-black bg-white/20 px-2 py-1 rounded-full">
                            +{urgentReminders.length - 1} Lainnya
                        </span>
                    )}
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </div>
            </div>

            {/* Minimalist Background Pattern */}
            <div className="absolute top-0 right-0 p-2 opacity-5">
                <AlertCircle size={80} />
            </div>
        </div>
    );
};

export default BillReminderAlert;
