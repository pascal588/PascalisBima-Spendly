import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getAuthHeaders = (includeContentType = true) => {
    const token = localStorage.getItem('token');
    return {
        ...(includeContentType && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
    };
};

import useAuthStore from '../store/authStore';

const handleResponse = async (res) => {
    if (res.status === 401) {
        // SESI ABIS: Otomatis hapus data login di storage dan aplikasi
        useAuthStore.getState().logout();

        // Balikin ke halaman login buat keamanan
        window.location.href = '/login';

        throw new Error('Unauthorized');
    }
    if (!res.ok) {
        try {
            const err = await res.json();
            throw new Error(err.error || 'Terjadi kesalahan');
        } catch (e) {
            throw new Error('Terjadi kesalahan koneksi');
        }
    }
    return res.json();
};

export const api = {
    // --- BAGIAN 1: MASUK & DAFTAR AKUN ---
    register: async (data) => {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return handleResponse(res);
    },

    login: async (data) => {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        return handleResponse(res);
    },

    getMe: async () => {
        const res = await fetch(`${API_URL}/auth/me`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    // --- BAGIAN 2: CATAT KELUAR MASUK DUIT ---
    createTransaction: async (data, file) => {
        if (file) {
            const formData = new FormData();
            formData.append('file', file);
            const uploadRes = await fetch(`${API_URL}/upload`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
                body: formData
            });
            const uploadJson = await uploadRes.json();
            if (uploadJson.error) throw new Error(uploadJson.error);
            data.attachment = uploadJson.url;
        }

        const res = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        return handleResponse(res);
    },

    getTransactionsSummary: async () => {
        const res = await fetch(`${API_URL}/transactions/summary`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    filterTransactions: async (params) => {
        const searchParams = new URLSearchParams(params);
        const res = await fetch(`${API_URL}/transactions/filter?${searchParams.toString()}`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    getComparisonStats: async () => {
        const res = await fetch(`${API_URL}/stats/comparison`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    getRunwayPrediction: async () => {
        const res = await fetch(`${API_URL}/stats/runway`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    getMonthlyTransactions: async (monthYear) => {
        const res = await fetch(`${API_URL}/transactions/month/${monthYear}`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    deleteTransaction: async (id) => {
        const res = await fetch(`${API_URL}/transactions/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    updateTransaction: async (id, data) => {
        const res = await fetch(`${API_URL}/transactions/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        return handleResponse(res);
    },

    // --- BAGIAN 3: KELOLA TABUNGAN & HARTA ---
    getAssets: async () => {
        const res = await fetch(`${API_URL}/assets`, { headers: getAuthHeaders(false) });
        return handleResponse(res);
    },
    createAsset: async (data) => {
        const res = await fetch(`${API_URL}/assets`, {
            method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data)
        });
        return handleResponse(res);
    },
    deleteAsset: async (id) => {
        const res = await fetch(`${API_URL}/assets/${id}`, {
            method: 'DELETE', headers: getAuthHeaders(false)
        });
        return handleResponse(res);
    },

    updateAsset: async (id, data) => {
        const res = await fetch(`${API_URL}/assets/${id}`, {
            method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data)
        });
        return handleResponse(res);
    },

    // --- BAGIAN 4: PENGATURAN KATEGORI ---
    getCategories: async () => {
        const res = await fetch(`${API_URL}/categories`, { headers: getAuthHeaders(false) });
        return handleResponse(res);
    },
    createCategory: async (data) => {
        const res = await fetch(`${API_URL}/categories`, {
            method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(data)
        });
        return handleResponse(res);
    },
    deleteCategory: async (id) => {
        const res = await fetch(`${API_URL}/categories/${id}`, {
            method: 'DELETE', headers: getAuthHeaders(false)
        });
        return handleResponse(res);
    },

    updateCategory: async (id, data) => {
        const res = await fetch(`${API_URL}/categories/${id}`, {
            method: 'PUT', headers: getAuthHeaders(), body: JSON.stringify(data)
        });
        return handleResponse(res);
    },

    // --- BAGIAN 5: DOWNLOAD LAPORAN KE EXCEL ---
    exportData: async () => {
        const res = await fetch(`${API_URL}/export/excel`, { headers: getAuthHeaders(false) });
        if (res.status === 401) {
            window.location.href = '/login';
            throw new Error('Unauthorized');
        }
        return res.blob();
    },

    // --- BAGIAN 6: ATUR BUDGET BULANAN ---
    createBudget: async (data) => {
        const res = await fetch(`${API_URL}/budgets`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        return handleResponse(res);
    },

    getBudgets: async (monthYear) => {
        const res = await fetch(`${API_URL}/budgets/${monthYear}`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    getBudgetProgress: async (monthYear) => {
        const res = await fetch(`${API_URL}/budgets/progress/${monthYear}`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    // --- BAGIAN 7: TARGET BARANG IMPIAN ---
    createWishlist: async (data) => {
        const res = await fetch(`${API_URL}/wishlists`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        return handleResponse(res);
    },

    deleteBudget: async (id) => {
        const res = await fetch(`${API_URL}/budgets/${id}`, { method: 'DELETE', headers: getAuthHeaders(false) });
        return handleResponse(res);
    },
    getWishlists: async () => {
        const res = await fetch(`${API_URL}/wishlists`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    deleteWishlist: async (id) => {
        const res = await fetch(`${API_URL}/wishlists/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    updateWishlist: async (id, data) => {
        const res = await fetch(`${API_URL}/wishlists/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(data),
        });
        return handleResponse(res);
    },

    // --- BAGIAN 8: SISTEM MEDALI & STREAK ---
    getStreak: async () => {
        const res = await fetch(`${API_URL}/streak`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    getAchievements: async () => {
        const res = await fetch(`${API_URL}/achievements`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    // --- BAGIAN 9: FITUR PINTAR AI ---
    chatWithAI: async (message) => {
        const res = await fetch(`${API_URL}/ai/chat`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify({ message }),
        });
        return handleResponse(res);
    },

    getAIInsights: async () => {
        const res = await fetch(`${API_URL}/ai/insights`, {
            headers: getAuthHeaders(false),
        });
        return handleResponse(res);
    },

    scanReceipt: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const res = await fetch(`${API_URL}/ocr/scan`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            body: formData,
        });
        return handleResponse(res);
    },

    // --- BAGIAN 10: PENGATURAN TEMA (GELAP/TERANG) ---
    updateTheme: async (theme) => {
        const res = await fetch(`${API_URL}/auth/theme`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ theme }),
        });
        return handleResponse(res);
    },

    // --- BAGIAN 11: SISTEM PENGINGAT TAGIHAN ---
    getReminders: async () => {
        const res = await fetch(`${API_URL}/reminders`, { headers: getAuthHeaders(false) });
        return handleResponse(res);
    },
    createReminder: async (data) => {
        const res = await fetch(`${API_URL}/reminders`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });
        return handleResponse(res);
    },
    payReminder: async (id) => {
        const res = await fetch(`${API_URL}/reminders/${id}/pay`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify({}) // Perbaikan: Kirim objek kosong alih-alih body kosong
        });
        return handleResponse(res);
    },
    updateReminder: async (id, data) => {
        const res = await fetch(`${API_URL}/reminders/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });
        return handleResponse(res);
    },

    deleteReminder: async (id) => {
        const res = await fetch(`${API_URL}/reminders/${id}`, {
            method: 'DELETE', headers: getAuthHeaders(false)
        });
        return handleResponse(res);
    },

    // --- BAGIAN 12: FITUR PATUNGAN BARENG TEMEN ---
    getSplitBills: async () => {
        const res = await fetch(`${API_URL}/split-bills`, { headers: getAuthHeaders(false) });
        return handleResponse(res);
    },
    createSplitBill: async (data) => {
        const res = await fetch(`${API_URL}/split-bills`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        });
        return handleResponse(res);
    },
    getSplitBillDetail: async (id) => {
        const res = await fetch(`${API_URL}/split-bills/${id}`, { headers: getAuthHeaders(false) });
        return handleResponse(res);
    },
    updateParticipantStatus: async (id, isPaid) => {
        const res = await fetch(`${API_URL}/split-bills/participants/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify({ isPaid })
        });
        return handleResponse(res);
    },
    deleteSplitBill: async (id) => {
        const res = await fetch(`${API_URL}/split-bills/${id}`, {
            method: 'DELETE', headers: getAuthHeaders(false)
        });
        return handleResponse(res);
    },
};
