
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ArcadeState, User } from '../types';

interface Message {
    role: 'user' | 'model';
    text: string;
}

interface AIAssistantProps {
    arcades: ArcadeState[];
    currentUser: User | null;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ arcades, currentUser }) => {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'model', text: `Olá ${currentUser?.name.split(' ')[0] || ''}! Eu sou o Arcade Assistant. Como posso te ajudar com seus projetos hoje?` }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isTyping) return;

        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setIsTyping(true);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Criar contexto dos projetos para a IA
            const projectsSummary = arcades.map(a => 
                `- ${a.name}: Status ${a.status}, Prazo ${a.deliveryDate || 'N/A'}, Criador ${a.creator}`
            ).join('\n');

            const systemInstruction = `
                Você é o Arcade Assistant, um assistente virtual especializado em auxiliar a equipe de ilustração da Arco Educação.
                Você está conversando com ${currentUser?.name}.
                
                CONTEXTO ATUAL DE PROJETOS NO ARCADE:
                ${projectsSummary}

                DIRETRIZES:
                1. Seja proativo e ajude a encontrar projetos ou responder dúvidas sobre prazos.
                2. Use um tom profissional mas amigável (estilo Tech Startup).
                3. Se te perguntarem sobre um projeto específico que está na lista acima, use os dados reais.
                4. Se pedirem para "procurar", verifique na lista de projetos fornecida.
                5. Responda em Português do Brasil.
            `;

            const chat = ai.chats.create({
                model: 'gemini-3-pro-preview',
                config: { systemInstruction }
            });

            const result = await chat.sendMessage({ message: userMsg });
            const responseText = result.text || "Desculpe, tive um problema ao processar sua resposta.";
            
            setMessages(prev => [...prev, { role: 'model', text: responseText }]);
        } catch (error) {
            console.error("AI Error:", error);
            setMessages(prev => [...prev, { role: 'model', text: "Erro ao conectar com o cérebro da IA. Verifique sua conexão." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto h-[calc(100vh-120px)] flex flex-col bg-[#16181d] rounded-[32px] border border-slate-800/50 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500">
            {/* Chat Header */}
            <div className="p-6 border-b border-slate-800/50 bg-slate-900/30 flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                    <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white tracking-tight">Arcade AI</h2>
                    <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Online & Contextual</span>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                        <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${
                            msg.role === 'user' 
                            ? 'bg-indigo-600 text-white rounded-tr-none' 
                            : 'bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-tl-none'
                        }`}>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start animate-pulse">
                        <div className="bg-slate-800/80 p-4 rounded-2xl rounded-tl-none border border-slate-700/50">
                            <div className="flex gap-1">
                                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></div>
                                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-75"></div>
                                <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-150"></div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-6 bg-slate-900/30 border-t border-slate-800/50">
                <div className="relative group">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Pergunte sobre seus projetos ou pautas..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-6 pr-14 py-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
                    />
                    <button 
                        type="submit"
                        disabled={!input.trim() || isTyping}
                        className="absolute right-3 top-2.5 p-2 bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-50"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </button>
                </div>
                <p className="text-[10px] text-center text-slate-600 mt-4 font-bold uppercase tracking-tighter">Powered by Gemini 3 Pro • Arco Educação</p>
            </form>
        </div>
    );
};

export default AIAssistant;
