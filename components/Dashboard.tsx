
import React, { useState, useMemo } from 'react';
import { ArcadeState, Status, User, TaskItem } from '../types';
import { STATUS_COLORS, STATUS_OPTIONS } from '../constants';

type DashboardViewMode = 'kanban' | 'list' | 'calendar';

const StatCard = ({ icon: Icon, label, value, trend, color }: any) => (
    <div className="theme-card p-6 rounded-[24px] border border-slate-800/40 shadow-sm hover:border-slate-700/60 transition-all group">
        <div className="flex justify-between items-start mb-6">
            <div className={`p-3 rounded-2xl ${color || 'bg-slate-500'} bg-opacity-10`}>
                <Icon className={`w-6 h-6 ${(color || 'bg-slate-500').replace('bg-', 'text-')}`} />
            </div>
            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${trend >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {trend >= 0 ? '+' : ''}{trend}%
                <span className="text-[10px] opacity-70 font-normal ml-1">Trend</span>
            </div>
        </div>
        <div className="space-y-1">
            <h3 className="text-4xl font-bold theme-text-main tracking-tight">{value}</h3>
            <p className="text-sm theme-text-sec font-medium">{label}</p>
        </div>
    </div>
);

const ProgressBar = ({ progress, size = 'md' }: { progress: number, size?: 'sm' | 'md' }) => (
    <div className="w-full">
        {size === 'md' && (
            <div className="flex justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Progresso</span>
                <span className="text-[10px] font-bold theme-text-main">{progress}%</span>
            </div>
        )}
        <div className={`${size === 'sm' ? 'h-1.5' : 'h-2'} w-full bg-slate-800 rounded-full overflow-hidden`}>
            <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-700 ease-out shadow-[0_0_10px_rgba(99,102,241,0.3)]" 
                style={{ width: `${progress}%` }}
            ></div>
        </div>
    </div>
);

interface DashboardProps {
  arcades: ArcadeState[];
  users: User[];
  currentUser: User | null;
  onSelectArcade: (id: string) => void;
  onNewArcade: () => void;
  onAddUser: (name: string, role: string) => User;
  onDeleteUser: (id: string) => void;
  onSwitchUser: (user: User) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ arcades, currentUser, onSelectArcade, onNewArcade }) => {
    const [viewMode, setViewMode] = useState<DashboardViewMode>('kanban');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState<Status | 'All'>('All');

    const stats = useMemo(() => {
        const total = arcades.length;
        const completed = arcades.filter(a => a.status === Status.Concluido).length;
        const active = arcades.filter(a => a.status !== Status.Concluido).length;
        const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;
        // Trends omitted: no historical data; values are 100% from real arcades
        return [
            { label: 'Demandas Totais', value: total, trend: 0, icon: (p: any) => <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>, color: 'bg-indigo-500' },
            { label: 'Projetos Ativos', value: active, trend: 0, icon: (p: any) => <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>, color: 'bg-sky-500' },
            { label: 'Produtividade', value: `${productivity}%`, trend: 0, icon: (p: any) => <svg {...p} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>, color: 'bg-emerald-500' },
        ];
    }, [arcades]);

    const filteredArcades = useMemo(() => {
        return arcades.filter(a => {
            const matchesSearch = a.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = filterStatus === 'All' || a.status === filterStatus;
            return matchesSearch && matchesStatus;
        }).sort((a, b) => {
            // Sort by delivery date (closest first)
            if (!a.deliveryDate) return 1;
            if (!b.deliveryDate) return -1;
            return new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime();
        });
    }, [arcades, searchQuery, filterStatus]);

    const getArcadeProgress = (arcade: ArcadeState) => {
        const allTasks = Object.values(arcade.tasks).flat() as TaskItem[];
        if (allTasks.length === 0) return 0;
        const completed = allTasks.filter(t => t.completed).length;
        return Math.round((completed / allTasks.length) * 100);
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-500">
            {/* 1. Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-bold theme-text-main tracking-tight">Bom dia, <span className="text-indigo-400">{currentUser?.name.split(' ')[0]}</span></h1>
                    <p className="theme-text-sec mt-1 font-medium italic">Aqui está a visão geral da sua produtividade.</p>
                </div>
                <button onClick={onNewArcade} className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
                    Nova Demanda
                </button>
            </div>

            {/* 2. Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat, i) => <StatCard key={i} {...stat} />)}
            </div>

            {/* 3. Workcenter Section */}
            <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/40 pb-6">
                    <div className="flex items-center gap-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800/60">
                        <ViewToggle active={viewMode === 'kanban'} onClick={() => setViewMode('kanban')} label="Kanban" />
                        <ViewToggle active={viewMode === 'list'} onClick={() => setViewMode('list')} label="Lista" />
                        <ViewToggle active={viewMode === 'calendar'} onClick={() => setViewMode('calendar')} label="Calendário" />
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <svg className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            <input 
                                type="text" 
                                placeholder="Filtrar demandas..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-slate-900/50 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs theme-text-main focus:outline-none focus:ring-1 focus:ring-indigo-500/50 w-48 transition-all"
                            />
                        </div>
                        <select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as any)}
                            className="bg-slate-900/50 border border-slate-800 rounded-xl px-3 py-2 text-xs theme-text-sec focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all outline-none"
                        >
                            <option value="All">Todos Status</option>
                            {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                <div className="min-h-[400px]">
                    {viewMode === 'kanban' && <KanbanView arcades={filteredArcades} onSelect={onSelectArcade} getProgress={getArcadeProgress} />}
                    {viewMode === 'list' && <ListView arcades={filteredArcades} onSelect={onSelectArcade} getProgress={getArcadeProgress} />}
                    {viewMode === 'calendar' && <CalendarView arcades={filteredArcades} onSelect={onSelectArcade} />}
                </div>
            </div>
        </div>
    );
};

// Sub-components for Views

const ViewToggle = ({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) => (
    <button 
        onClick={onClick}
        className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${active ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}
    >
        {label}
    </button>
);

const KanbanView = ({ arcades, onSelect, getProgress }: { arcades: ArcadeState[], onSelect: (id: string) => void, getProgress: (a: ArcadeState) => number }) => {
    return (
        <div className="flex gap-6 overflow-x-auto pb-6 snap-x">
            {STATUS_OPTIONS.map(status => {
                const columnArcades = arcades.filter(a => a.status === status);
                return (
                    <div key={status} className="flex-shrink-0 w-80 snap-start">
                        <div className="flex items-center justify-between mb-4 px-2">
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${STATUS_COLORS[status]}`}></div>
                                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">{status}</h3>
                            </div>
                            <span className="text-[10px] font-bold text-slate-700 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">{columnArcades.length}</span>
                        </div>
                        <div className="space-y-4">
                            {columnArcades.map(arcade => (
                                <div 
                                    key={arcade.id} 
                                    onClick={() => onSelect(arcade.id)}
                                    className="theme-card p-5 rounded-2xl border border-slate-800/40 hover:border-indigo-500/50 transition-all cursor-pointer group shadow-sm hover:shadow-indigo-500/5"
                                >
                                    <h4 className="font-bold text-sm theme-text-main mb-3 group-hover:text-indigo-300 transition-colors line-clamp-2">{arcade.name}</h4>
                                    <div className="space-y-4">
                                        <ProgressBar progress={getProgress(arcade)} size="sm" />
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500">
                                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
                                                {arcade.deliveryDate ? new Date(arcade.deliveryDate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }) : 'S/ Data'}
                                            </div>
                                            <div className={`w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center text-[10px] font-black border border-indigo-500/20 shadow-sm`}>
                                                {arcade.assignee?.charAt(0) || arcade.creator?.charAt(0)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const ListView = ({ arcades, onSelect, getProgress }: { arcades: ArcadeState[], onSelect: (id: string) => void, getProgress: (a: ArcadeState) => number }) => (
    <div className="space-y-3">
        {arcades.map(arcade => (
            <div 
                key={arcade.id} 
                onClick={() => onSelect(arcade.id)}
                className="theme-card p-4 rounded-2xl border border-slate-800/40 flex items-center gap-6 hover:border-slate-700 transition-all cursor-pointer group"
            >
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                        <h4 className="font-bold text-sm theme-text-main truncate group-hover:text-indigo-300 transition-colors">{arcade.name}</h4>
                        <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${STATUS_COLORS[arcade.status]} text-white`}>{arcade.status}</span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-slate-500 font-medium italic">
                        <span>{arcade.deliveryDate || 'Sem prazo'}</span>
                        <span className="text-slate-800">•</span>
                        <span>{arcade.assignee || arcade.creator}</span>
                    </div>
                </div>
                <div className="w-48">
                    <ProgressBar progress={getProgress(arcade)} size="sm" />
                </div>
                <svg className="w-5 h-5 text-slate-800 group-hover:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
            </div>
        ))}
    </div>
);

const CalendarView = ({ arcades, onSelect }: { arcades: ArcadeState[], onSelect: (id: string) => void }) => {
    // Basic Month Grid logic
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    
    return (
        <div className="bg-slate-900/30 rounded-3xl border border-slate-800/50 p-6">
            <div className="flex justify-between items-center mb-6 px-2">
                <h3 className="font-bold theme-text-main">{today.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</h3>
                <div className="flex gap-2">
                   <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500"></div><span className="text-[10px] text-slate-500 uppercase font-bold">Entrega</span></div>
                </div>
            </div>
            <div className="grid grid-cols-7 gap-2">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'].map(d => (
                    <div key={d} className="text-center text-[10px] font-black text-slate-700 py-2 uppercase tracking-widest">{d}</div>
                ))}
                {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                {days.map(day => {
                    const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const dayArcades = arcades.filter(a => a.deliveryDate === dateStr);
                    
                    return (
                        <div key={day} className="min-h-[100px] bg-slate-900/50 border border-slate-800/40 rounded-xl p-2 hover:border-slate-700 transition-all">
                            <span className={`text-[10px] font-bold ${day === today.getDate() ? 'text-indigo-400' : 'text-slate-600'}`}>{day}</span>
                            <div className="mt-2 space-y-1">
                                {dayArcades.map(a => (
                                    <div 
                                        key={a.id} 
                                        onClick={() => onSelect(a.id)}
                                        className="text-[8px] font-bold bg-indigo-500/10 text-indigo-400 p-1.5 rounded-lg border border-indigo-500/20 truncate cursor-pointer hover:bg-indigo-500/20 transition-all"
                                        title={a.name}
                                    >
                                        {a.name}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Dashboard;
