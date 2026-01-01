import { useState } from 'react';
import { api } from '../lib/api';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';

const AIChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', text: 'Hai! Saya InsightBot. Tanya saya seputar pengeluaran atau tips menabung! 🤖' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            // Panggil API secara langsung
            const response = await api.chatWithAI(input);

            const aiMsg = {
                role: 'assistant',
                text: response.enabled !== false
                    ? response.message
                    : "Ssstt.. API Key OpenRouter belum dipasang nih. Pasang dulu di file .env ya! 🤫"
            };

            setMessages(prev => [...prev, aiMsg]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'assistant', text: 'Maaf, ada gangguan. Coba lagi nanti ya.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-24 right-4 md:bottom-8 md:right-8 w-14 h-14 bg-gradient-to-br from-primary to-purple-600 rounded-2xl shadow-glow-primary flex items-center justify-center z-40 hover:scale-110 active:scale-95 transition-all text-white border border-white/20 group"
            >
                <MessageCircle size={28} className="fill-white/20 group-hover:rotate-12 transition-transform" />
            </button>

            {isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center sm:p-4">
                    <div className="bg-surface w-full sm:max-w-md h-[85vh] sm:h-[600px] sm:rounded-3xl rounded-t-[2rem] shadow-2xl flex flex-col border border-border overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-300">
                        {/* Bagian Header Chatbot */}
                        <div className="p-5 border-b border-white/5 flex justify-between items-center bg-surface relative">
                            <div className="absolute inset-0 bg-primary/5"></div>
                            <div className="flex items-center gap-3 relative z-10">
                                <div className="bg-gradient-to-br from-primary to-purple-600 p-2.5 rounded-xl text-white shadow-lg shadow-primary/20">
                                    <Sparkles size={20} className="fill-white/20" />
                                </div>
                                <div>
                                    <h3 className="font-black text-content text-sm font-display tracking-wide flex items-center gap-2">
                                        InsightBot
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 font-bold">AI</span>
                                    </h3>
                                    <p className="text-[10px] text-green-500 flex items-center gap-1.5 font-bold mt-0.5 uppercase tracking-wider">
                                        <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                        Online
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-muted hover:text-content p-2 bg-white/5 rounded-full hover:bg-white/10 transition-all z-10">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Area Percakapan */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] p-3 rounded-2xl ${msg.role === 'user'
                                        ? 'bg-primary text-white rounded-br-none shadow-md shadow-primary/10'
                                        : 'bg-background text-content rounded-bl-none border border-border'
                                        }`}>
                                        <p className="text-sm">{msg.text}</p>
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className="bg-background border border-border p-3 rounded-2xl rounded-bl-none">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-2 bg-muted rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-muted rounded-full animate-bounce delay-75"></div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Pesan */}
                        <form onSubmit={sendMessage} className="p-4 border-t border-border flex gap-2 bg-background">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Tanya tentang pengeluaranmu..."
                                className="flex-1 bg-surface border border-border rounded-full px-4 py-2 text-content focus:outline-none focus:ring-2 focus:ring-primary text-sm shadow-sm"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                className="bg-primary p-2 rounded-full text-white disabled:opacity-50 shadow-lg shadow-primary/20 hover:scale-110 active:scale-95 transition-all"
                            >
                                ➤
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default AIChatbot;
