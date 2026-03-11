import React, { useState } from 'react';
import { ArcadeState, Status, User, AppModule } from '../types';
import { STATUS_COLORS } from '../constants';
import DeleteConfirmModal from './DeleteConfirmModal';

interface SidebarProps {
  activeModule: AppModule;
  setActiveModule: (module: AppModule) => void;
  arcades: ArcadeState[];
  activeArcadeId: string | null;
  currentUser: User | null;
  onNewArcade: () => void;
  onSelectArcade: (id: string | null) => void;
  onDeleteArcade: (id: string) => void;
  onDuplicateArcade: (id: string) => void;
  onShareArcade: (id: string) => void;
  onExportArcade: (id: string) => void;
  onAcceptArcade: (id: string) => void;
  onOpenSettings: () => void;
  isOpen: boolean;
  onToggle: () => void;
}

const TrashIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const Sidebar: React.FC<SidebarProps> = ({ 
    activeModule, setActiveModule, arcades, activeArcadeId, 
    currentUser, onSelectArcade, onDeleteArcade, onOpenSettings, isOpen, onToggle 
}) => {
    const [arcadeToDelete, setArcadeToDelete] = useState<ArcadeState | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const isModuleActive = (mod: AppModule) => activeModule === mod;

    const handleConfirmDelete = () => {
        if (!arcadeToDelete) return;
        setIsDeleting(true);
        onDeleteArcade(arcadeToDelete.id);
        setArcadeToDelete(null);
        setIsDeleting(false);
    };

    return (
        <div className="flex h-screen no-print z-40">
            {/* 1. PRIMARY SIDEBAR (Slim Icons) */}
            <div className="w-[72px] bg-[#090b0f] border-r border-slate-800/40 flex flex-col items-center py-6 gap-6 z-50">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center rotate-12 shadow-lg mb-4 cursor-pointer" onClick={() => setActiveModule('dashboard')}>
                    <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="3">
                        <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>

                <ModuleButton 
                    label="Dashboard"
                    onClick={() => setActiveModule('dashboard')} 
                    active={isModuleActive('dashboard')} 
                    icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
                />

                <ModuleButton 
                    label="Projetos"
                    onClick={() => {
                        if (activeModule === 'projects') onToggle();
                        else setActiveModule('projects');
                    }} 
                    active={isModuleActive('projects')} 
                    icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>}
                />

                <ModuleButton 
                    label="Equipe"
                    onClick={() => {
                        if (activeModule === 'team') onToggle();
                        else setActiveModule('team');
                    }} 
                    active={isModuleActive('team')} 
                    icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A5.975 5.975 0 0112 13a5.975 5.975 0 013 1.803M15 21a9 9 0 00-5.657-8.387M12 13a4 4 0 110-5.292" /></svg>}
                />

                <ModuleButton 
                    label="Análise"
                    onClick={() => setActiveModule('analytics')} 
                    active={isModuleActive('analytics')} 
                    icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                />

                <div className="mt-auto pb-4 flex flex-col gap-4 items-center">
                    <ModuleButton 
                        label="AI Assistant"
                        onClick={() => setActiveModule('ai')} 
                        active={isModuleActive('ai')} 
                        icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 16l-4 4-4-4 5.293-5.293a1 1 0 011.414 0L13 14m0 0l2 2m-2-2l-2-2m2 2l2-2m-2 2l-2 2" /></svg>}
                    />
                    <button 
                        onClick={onOpenSettings}
                        className="w-10 h-10 rounded-full border-2 border-slate-800 p-0.5 overflow-hidden hover:border-indigo-500 transition-all active:scale-95"
                    >
                        <div className={`w-full h-full rounded-full flex items-center justify-center text-[10px] font-bold text-white ${currentUser?.avatarColor}`}>
                            {currentUser?.name.charAt(0)}
                        </div>
                    </button>
                </div>
            </div>

            {/* 2. SECONDARY SIDEBAR (Contextual Menu) */}
            <div 
                className={`bg-[#0d0f14] border-r border-slate-800/40 flex flex-col transition-all duration-300 ease-in-out overflow-hidden ${
                    isOpen ? 'w-64 opacity-100' : 'w-0 opacity-0 pointer-events-none'
                }`}
            >
                <div className="p-6 border-b border-slate-800/40 min-w-[256px] flex items-center justify-between">
                    <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500">
                        {activeModule === 'projects' ? 'Demandas' : activeModule === 'team' ? 'Equipe' : 'Navegação'}
                    </h2>
                    <button onClick={onToggle} className="p-1 hover:bg-slate-800 rounded-lg text-slate-500">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 min-w-[256px]">
                    {activeModule === 'projects' && (
                        <>
                            {arcades.map(arcade => (
                                <div
                                    key={arcade.id}
                                    className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 ${
                                        activeArcadeId === arcade.id 
                                        ? 'bg-indigo-500/10 text-indigo-400 font-bold' 
                                        : 'text-slate-500 hover:bg-slate-800/40 hover:text-slate-200'
                                    }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => onSelectArcade(arcade.id)}
                                        className="flex-1 min-w-0 flex items-center gap-3 text-left"
                                    >
                                        <div className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_COLORS[arcade.status]}`}></div>
                                        <span className="truncate">{arcade.name}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); setArcadeToDelete(arcade); }}
                                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0"
                                        title="Excluir demanda"
                                    >
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            <button 
                                onClick={() => onSelectArcade(null)}
                                className="w-full mt-4 text-xs font-bold text-indigo-400 hover:text-indigo-300 py-3 flex items-center justify-center gap-2 border border-dashed border-indigo-500/30 rounded-xl"
                            >
                                + Novo Projeto
                            </button>
                        </>
                    )}
                    
                    {activeModule === 'team' && (
                        <div className="p-2 space-y-4">
                            <p className="text-xs text-slate-600 leading-relaxed font-medium">Gestão centralizada de talentos e fluxos de aprovação.</p>
                            <button className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs py-2.5 rounded-xl font-bold transition-colors">Gerenciar Membros</button>
                            <div className="pt-4 border-t border-slate-800">
                                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Convites Pendentes</h3>
                                <p className="text-[10px] text-slate-700 italic">Nenhum convite pendente.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {arcadeToDelete && (
                <DeleteConfirmModal
                    arcade={arcadeToDelete}
                    onClose={() => setArcadeToDelete(null)}
                    onConfirm={handleConfirmDelete}
                    isDeleting={isDeleting}
                />
            )}
        </div>
    );
};

const ModuleButton = ({ icon, onClick, active, label }: any) => (
    <button 
        onClick={onClick}
        className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all relative group ${
            active 
            ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 scale-105' 
            : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/40'
        }`}
    >
        {icon}
        {active && <div className="absolute -left-1 w-1.5 h-6 bg-indigo-500 rounded-full"></div>}
        <div className="absolute left-16 px-3 py-1.5 bg-slate-800 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none uppercase font-black tracking-widest shadow-xl border border-slate-700">
            {label}
        </div>
    </button>
);

export default Sidebar;
