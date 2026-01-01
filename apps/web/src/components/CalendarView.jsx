import { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, parseISO, addMonths, subMonths } from 'date-fns';

const CalendarView = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [transactions, setTransactions] = useState([]);
    const [dailyTotals, setDailyTotals] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState(null);

    useEffect(() => {
        fetchTransactions();
    }, [currentDate]);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const monthYear = format(currentDate, 'yyyy-MM');
            const data = await api.getMonthlyTransactions(monthYear);

            setTransactions(data.transactions);

            // Calculate daily totals for heatmap
            const totals = {};
            data.transactions.forEach(t => {
                const day = format(parseISO(t.createdAt), 'yyyy-MM-dd');
                if (!totals[day]) totals[day] = { income: 0, expense: 0 };
                totals[day][t.type] += t.amount;
            });
            setDailyTotals(totals);
        } catch (error) {
            console.error('Failed to fetch transactions:', error);
        } finally {
            setLoading(false);
        }
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    const days = eachDayOfInterval({
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate),
    });

    const getDayColor = (dateString) => {
        const totals = dailyTotals[dateString];
        if (!totals) return 'bg-background/50 text-muted';

        if (totals.expense > 0) {
            if (totals.expense > 500000) return 'bg-red-500/80 text-white';
            if (totals.expense > 200000) return 'bg-red-500/60 text-white';
            return 'bg-red-500/40 text-content';
        }
        if (totals.income > 0) return 'bg-secondary/40 text-content';
        return 'bg-background/50 text-muted';
    };

    const selectedDayTransactions = selectedDay
        ? transactions.filter(t => isSameDay(parseISO(t.createdAt), selectedDay))
        : [];

    const formatCurrency = (amount) => {
        const value = Number(amount);
        if (isNaN(value)) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value);
    };

    if (loading) {
        return (
            <div className="bg-surface rounded-2xl p-6 animate-pulse border border-border">
                <div className="h-8 bg-background w-1/3 mb-4 rounded"></div>
                <div className="h-64 bg-background rounded"></div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Calendar Card */}
            <div className="bg-surface rounded-2xl p-4 border border-border">
                <div className="flex items-center justify-between mb-4">
                    <button onClick={prevMonth} className="p-2 hover:bg-background rounded-full transition-colors text-content">◀</button>
                    <h2 className="text-lg font-bold text-content">
                        {format(currentDate, 'MMMM yyyy')}
                    </h2>
                    <button onClick={nextMonth} className="p-2 hover:bg-background rounded-full transition-colors text-content">▶</button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center mb-2">
                    {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                        <div key={d} className="text-white/40 text-xs font-medium py-1">{d}</div>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                    {/* Padding for start of month */}
                    {Array(startOfMonth(currentDate).getDay()).fill(null).map((_, i) => (
                        <div key={`empty-${i}`} className="aspect-square"></div>
                    ))}

                    {days.map((day) => {
                        const dateString = format(day, 'yyyy-MM-dd');
                        const hasData = dailyTotals[dateString];
                        const isSelected = selectedDay && isSameDay(day, selectedDay);

                        return (
                            <button
                                key={day.toISOString()}
                                onClick={() => setSelectedDay(day)}
                                className={`aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all ${isSelected ? 'ring-2 ring-primary z-10' : ''
                                    } ${getDayColor(dateString)}`}
                            >
                                <span className={`text-xs ${hasData ? 'font-bold' : 'text-white/50'}`}>
                                    {format(day, 'd')}
                                </span>
                                {hasData && (
                                    <div className="flex gap-0.5 mt-0.5">
                                        {hasData.income > 0 && <div className="w-1 h-1 rounded-full bg-secondary"></div>}
                                        {hasData.expense > 0 && <div className="w-1 h-1 rounded-full bg-red-400"></div>}
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Selected Day Details */}
            {selectedDay && (
                <div className="bg-surface rounded-2xl p-4 border border-border animation-fade-in shadow-xl">
                    <h3 className="text-content font-bold mb-3 flex items-center justify-between">
                        <span>{format(selectedDay, 'EEEE, d MMMM yyyy')}</span>
                        <button onClick={() => setSelectedDay(null)} className="text-sm text-muted">Tutup</button>
                    </h3>

                    {selectedDayTransactions.length === 0 ? (
                        <p className="text-muted text-center py-4">Tidak ada transaksi pada hari ini</p>
                    ) : (
                        <div className="space-y-2">
                            {selectedDayTransactions.map(t => (
                                <div key={t.id} className="bg-background/50 rounded-xl p-3 flex justify-between items-center border border-border">
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{t.type === 'income' ? '💰' : '💸'}</span>
                                        <div>
                                            <p className="text-content font-semibold capitalize">{t.category}</p>
                                            {t.description && <p className="text-muted text-xs">{t.description}</p>}
                                        </div>
                                    </div>
                                    <p className={`font-bold ${t.type === 'income' ? 'text-green-600 dark:text-secondary' : 'text-red-500'}`}>
                                        {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                                    </p>
                                </div>
                            ))}

                            <div className="mt-3 pt-3 border-t border-border flex justify-between">
                                <p className="text-muted text-sm">Total Pengeluaran</p>
                                <p className="text-red-500 font-bold">
                                    {formatCurrency(selectedDayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0))}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CalendarView;
