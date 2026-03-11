
import React, { useState, useMemo } from 'react';
import { ArcadeState, Status, TaskItem } from '../types';
import { STATUS_COLORS, STATUS_OPTIONS } from '../constants';
import ImportPautaModal from './ImportPautaModal';

interface HeaderProps {
  arcade: ArcadeState;
  onUpdate: (updatedArcade: ArcadeState) => void;
  isReadOnly: boolean;
}

const Header: React.FC<HeaderProps> = ({ arcade, onUpdate, isReadOnly }) => {
    const [isStatusDropdownOpen, setStatusDropdownOpen] = useState(false);
    const [isImportModalOpen, setImportModalOpen] = useState(false);
    
    const handleStatusChange = (newStatus: Status) => {
        onUpdate({ ...arcade, status: newStatus });
        setStatusDropdownOpen(false);
    };

    const progress = useMemo(() => {
        // Fix: Explicitly cast allTasks to TaskItem[] to resolve unknown type error from Object.values().flat()
        const allTasks = Object.values(arcade.tasks).flat() as TaskItem[];
        if (allTasks.length === 0) return 0;
        const completed = allTasks.filter(t => t.completed).length;
        return Math.round((completed / allTasks.length) * 100);
    }, [arcade.tasks]);

    return (
        <header className="bg-[#16181d] p-8 rounded-[32px] border border-slate-800/50 shadow-2xl space-y-8 animate-in slide-in-from-top-4 duration-500">
            <div className="flex flex-wrap items-start justify-between gap-8">
                <div className="flex-grow space-y-1">
                    <input
                        type="text"
                        value={arcade.name}
                        onChange={(e) => onUpdate({ ...arcade, name: e.target.value })}
                        readOnly={isReadOnly}
                        className="text-4xl font-black text-white bg-transparent focus:outline-none focus:ring-0 w-full disabled:cursor-default placeholder-slate-700 tracking-tight"
                        placeholder="Título da Demanda"
                        disabled={isReadOnly}
                    />
                    <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                        <span className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-slate-400">R</div>
                            Responsável: <span className="text-slate-300">{arcade.creator}</span>
                        </span>
                        <span className="text-slate-700">•</span>
                        <span className="flex items-center gap-1.5">
                             Atribuído a: <span className="text-indigo-400 font-bold">{arcade.assignee}</span>
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={() => !isReadOnly && setStatusDropdownOpen(!isStatusDropdownOpen)}
                        className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-sm font-black uppercase tracking-widest transition-all ${STATUS_COLORS[arcade.status]} shadow-lg shadow-indigo-600/10 active:scale-95`}
                        disabled={isReadOnly}
                    >
                        {arcade.status}
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>

                    {!isReadOnly && (
                        <button
                            onClick={() => setImportModalOpen(true)}
                            className="bg-slate-800 hover:bg-slate-700 text-white p-3.5 rounded-2xl transition-all active:scale-95 border border-slate-700/50"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
                <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Entrega Final</label>
                    <input
                        type="date"
                        value={arcade.deliveryDate}
                        onChange={(e) => onUpdate({ ...arcade, deliveryDate: e.target.value })}
                        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:ring-2 focus:ring-indigo-500/50 outline-none"
                        disabled={isReadOnly}
                    />
                </div>
                
                <div className="md:col-span-2 flex flex-col justify-end">
                    <div className="flex justify-between items-end mb-3">
                        <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">Progresso do Projeto</span>
                        <span className="text-2xl font-black text-white tracking-tighter">{progress}%</span>
                    </div>
                    <div className="h-4 w-full bg-slate-900/50 rounded-full overflow-hidden border border-slate-800/50 p-1">
                        <div 
                            className="h-full bg-indigo-500 rounded-full transition-all duration-1000 shadow-[0_0_20px_rgba(99,102,241,0.4)]"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {isStatusDropdownOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setStatusDropdownOpen(false)}>
                    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 w-64 shadow-2xl" onClick={e => e.stopPropagation()}>
                        {STATUS_OPTIONS.map(status => (
                            <button
                                key={status}
                                onClick={() => handleStatusChange(status)}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-800 text-sm font-bold text-slate-300 hover:text-white transition-all"
                            >
                                <div className={`w-3 h-3 rounded-full ${STATUS_COLORS[status]}`}></div>
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {isImportModalOpen && (
                <ImportPautaModal 
                    onClose={() => setImportModalOpen(false)}
                    onImport={(tasks) => { onUpdate({ ...arcade, tasks }); setImportModalOpen(false); }}
                    currentTasks={arcade.tasks}
                />
            )}
        </header>
    );
};

export default Header;
