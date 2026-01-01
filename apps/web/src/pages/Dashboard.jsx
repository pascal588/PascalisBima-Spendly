import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import Sidebar from '../components/Sidebar';
import Beranda from './Beranda';
import Statistik from './Statistik';
import Target from './Target';
import Profil from './Profil';
import Education from './Education';
import Kategori from './Kategori';
import Reminders from './Reminders';
import Patungan from './Patungan';
import QuickAddModal from '../components/QuickAddModal';

const Dashboard = () => {
    const [quickAddState, setQuickAddState] = useState({ show: false, file: null, initialData: null });

    const handleOpenQuickAdd = (file = null, initialData = null) => {
        setQuickAddState({ show: true, file, initialData });
    };

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar Desktop (muncul di layar besar) */}
            <div className="hidden md:block w-72 shrink-0 h-screen sticky top-0">
                <Sidebar onAddClick={() => handleOpenQuickAdd()} />
            </div>

            {/* Area Konten Utama */}
            <div className="flex-1 flex flex-col h-screen overflow-y-auto">
                <div className="flex-1 pb-24 md:pb-8 p-0">
                    <div className="max-w-3xl mx-auto w-full">
                        <Routes>
                            <Route path="/" element={<Beranda onAddClick={(file) => handleOpenQuickAdd(file)} onEditClick={(data) => handleOpenQuickAdd(null, data)} />} />
                            <Route path="/statistik" element={<Statistik />} />
                            <Route path="/pengingat" element={<Reminders />} />
                            <Route path="/target" element={<Target />} />
                            <Route path="/kategori" element={<Kategori />} />
                            <Route path="/profil" element={<Profil />} />
                            <Route path="/edukasi" element={<Education />} />
                            <Route path="/patungan" element={<Patungan />} />
                        </Routes>
                    </div>
                </div>
            </div>

            {/* Navigasi Bawah Mobile (sembunyi di layar besar) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-40">
                <BottomNav onAddClick={() => handleOpenQuickAdd()} />
            </div>

            {/* Modal Tambah Cepat */}
            {quickAddState.show && (
                <QuickAddModal
                    onClose={() => setQuickAddState({ show: false, file: null, initialData: null })}
                    initialFile={quickAddState.file}
                    initialData={quickAddState.initialData}
                    onSuccess={() => {
                        // Maksa refresh halaman biar data paling baru langsung kelihatan
                        window.location.reload();
                    }}
                />
            )}
        </div>
    );
};

export default Dashboard;
