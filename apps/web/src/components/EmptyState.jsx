import { Inbox } from 'lucide-react';

const EmptyState = ({
    icon: Icon = Inbox,
    title = "Belum ada data",
    description = "Mulai catat aktivitasmu!",
    action,
    actionLabel = "Mulai Sekarang"
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="bg-gradient-to-br from-primary/20 to-secondary/20 p-6 rounded-full mb-6 animate-pulse">
                <Icon size={48} className="text-primary" />
            </div>
            <h3 className="text-lg font-bold text-content mb-2">{title}</h3>
            <p className="text-muted text-sm max-w-xs mb-6">{description}</p>
            {action && (
                <button
                    onClick={action}
                    className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 transition-all active:scale-95 shadow-lg shadow-primary/30"
                >
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

export default EmptyState;
