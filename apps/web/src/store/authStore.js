import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
    persist(
        (set, get) => ({
            token: null,
            user: null,
            isAuthenticated: false,
            theme: 'system', // system | light | dark

            setTheme: (theme) => {
                set({ theme });
                localStorage.setItem('spendly_theme', theme);
                // Apply theme immediately
                const root = window.document.documentElement;
                root.classList.remove('dark', 'light');
                if (theme === 'system') {
                    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                        root.classList.add('dark');
                    } else {
                        root.classList.add('light'); // Optional if strictly dark mode driven
                    }
                } else {
                    root.classList.add(theme);
                }
            },

            login: (token, user) => {
                set({ token, user, isAuthenticated: true, theme: user.theme || 'system' });
                localStorage.setItem('token', token);
                get().setTheme(user.theme || 'system');
            },

            // ... existing logout ...
            logout: () => {
                set({ token: null, user: null, isAuthenticated: false });
                localStorage.removeItem('token');
                // Optional: Reset theme or keep it? Keeping is better UX
            },

            updateUser: (user) => {
                set({ user });
            },

            getToken: () => {
                return get().token || localStorage.getItem('token');
            },
        }),
        {
            name: 'auth-storage',
        }
    )
);

export default useAuthStore;
