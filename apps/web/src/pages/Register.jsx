import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { api } from '../lib/api';
import { Wallet } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const login = useAuthStore((state) => state.login);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Password tidak cocok');
            return;
        }

        if (formData.password.length < 6) {
            setError('Password minimal 6 karakter');
            return;
        }

        setLoading(true);

        try {
            const data = await api.register({
                name: formData.name,
                email: formData.email,
                password: formData.password,
            });

            if (data.error) {
                setError(data.error);
            } else {
                login(data.token, data.user);
                navigate('/');
            }
        } catch (err) {
            setError(err.message || 'Gagal mendaftar. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8 flex flex-col items-center">
                    <img
                        src="/Spendly_utama.png"
                        alt="Spendly Logo"
                        className="w-24 h-24 object-contain mb-4 drop-shadow-xl"
                    />
                    <h1 className="text-3xl font-bold text-content mb-2">Gabung Spendly</h1>
                    <p className="text-muted">Mulai perjalanan keuanganmu</p>
                </div>

                {/* Register Form */}
                <div className="bg-surface rounded-2xl p-6 shadow-xl border border-border">
                    <h2 className="text-2xl font-bold text-content mb-6">Buat Akun Baru</h2>

                    {error && (
                        <div className="bg-red-500/20 border border-red-500 rounded-xl p-3 mb-4">
                            <p className="text-red-400 text-sm">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Nama Lengkap
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Nama Anda"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="nama@email.com"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-muted mb-2">
                                Konfirmasi Password
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="••••••••"
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-content placeholder-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${loading
                                ? 'bg-white/10 text-white/30 cursor-not-allowed'
                                : 'bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/30 active:scale-95'
                                }`}
                        >
                            {loading ? 'Membuat akun...' : 'Buat Akun'}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-muted text-sm">
                            Sudah punya akun?{' '}
                            <button
                                onClick={() => navigate('/login')}
                                className="text-primary hover:text-primary/80 font-semibold"
                            >
                                Masuk
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
