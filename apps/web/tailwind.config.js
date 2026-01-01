/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: 'var(--background)',
                surface: 'var(--surface)',
                primary: 'var(--primary)',
                secondary: 'var(--secondary)',
                content: 'var(--content)',
                muted: 'var(--muted)',
                border: 'var(--border)',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Plus Jakarta Sans', 'sans-serif'],
            },
            boxShadow: {
                'friendly': '0 10px 40px -10px rgba(0, 0, 0, 0.3)',
                'glow-primary': '0 0 20px -5px rgba(124, 58, 237, 0.4)',
            }
        },
    },
    plugins: [],
}
