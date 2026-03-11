
import React from 'react';
import { User, UserPreferences } from '../types';

interface SettingsPanelProps {
    currentUser: User;
    preferences: UserPreferences;
    onClose: () => void;
    onToggleTheme: () => void;
    onUpdateDensity: (density: 'compact' | 'relaxed') => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ 
    currentUser, preferences, onClose, onToggleTheme, onUpdateDensity 
}) => {
    return (
        <div className="fixed inset-0 z-[100] flex justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-80 h-full bg-[#16181d] border-l border-slate-800/50 shadow-2xl p-8 animate-in slide-in-from-right duration-300">
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-xl font-bold text-white">Preferências</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-white">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="flex flex-col items-center gap-3 mb-10 pb-10 border-b border-slate-800/50">
                    <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-3xl font-bold text-white shadow-2xl ${currentUser.avatarColor}`}>
                        {currentUser.name.charAt(0)}
                    </div>
                    <div className="text-center">
                        <p className="font-bold text-lg text-white">{currentUser.name}</p>
                        <p className="text-xs text-slate-500 uppercase font-black tracking-widest">{currentUser.role}</p>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="space-y-4">
                        <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Interface</h3>
                        <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-2xl border border-slate-800/50">
                            <span className="text-sm font-medium text-slate-300">Tema Escuro</span>
                            <button 
                                onClick={onToggleTheme}
                                className={`w-11 h-6 rounded-full transition-colors relative ${preferences.theme === 'dark' ? 'bg-indigo-600' : 'bg-slate-700'}`}
                            >
                                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${preferences.theme === 'dark' ? 'left-6' : 'left-1'}`}></div>
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Visualização</h3>
                        <div className="grid grid-cols-2 gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800/50">
                            <button 
                                onClick={() => onUpdateDensity('compact')}
                                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${preferences.density === 'compact' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                Compacto
                            </button>
                            <button 
                                onClick={() => onUpdateDensity('relaxed')}
                                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all ${preferences.density === 'relaxed' ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
                            >
                                Relaxado
                            </button>
                        </div>
                    </div>

                    <div className="pt-10">
                        <button className="w-full text-left py-3 px-4 text-xs font-bold text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all flex items-center gap-3">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4-4H7m6 4v1h8V7" /></svg>
                            Sair do Arcade
                        </button>
                    </div>
                </div>

                <div className="absolute bottom-8 left-8 right-8">
                     <p className="text-[10px] text-slate-700 text-center font-bold uppercase tracking-tighter">Arcade v3.5 Stable • Arco Educação</p>
                </div>
            </div>
        </div>
    );
};

export default SettingsPanel;
