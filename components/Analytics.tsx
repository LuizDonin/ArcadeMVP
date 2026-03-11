
import React, { useMemo } from 'react';
import { ArcadeState, TaskCategory, Status } from '../types';

interface AnalyticsProps {
    arcades: ArcadeState[];
}

const CHART_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

const Analytics: React.FC<AnalyticsProps> = ({ arcades }) => {
    // 1. Cálculos de Métricas (todos a partir de arcades)
    const metrics = useMemo(() => {
        const totalDemands = arcades.length;
        const completedDemands = arcades.filter(a => a.status === Status.Concluido).length;
        
        const allTasks = arcades.flatMap(a => Object.values(a.tasks).flat());
        const totalTasks = allTasks.length;
        const approvedTasks = allTasks.filter(t => t.approved).length;
        
        const approvalRate = totalTasks > 0 ? Math.round((approvedTasks / totalTasks) * 100) : 0;
        const completionRate = totalDemands > 0 ? Math.round((completedDemands / totalDemands) * 100) : 0;

        // Lead time médio em dias (receptionDate -> deliveryDate ou createdAt para concluídos)
        const demandsWithDates = arcades.filter(a => a.receptionDate && (a.deliveryDate || a.status === Status.Concluido));
        const leadTimes = demandsWithDates.map(a => {
            const start = new Date(a.receptionDate).getTime();
            const end = a.deliveryDate ? new Date(a.deliveryDate).getTime() : new Date(a.createdAt).getTime();
            return Math.max(0, Math.round((end - start) / (1000 * 60 * 60 * 24)));
        });
        const avgLeadTimeDays = leadTimes.length > 0 ? (leadTimes.reduce((s, d) => s + d, 0) / leadTimes.length).toFixed(1) : '—';

        // Distribuição por Categoria
        const categoryDist = Object.values(TaskCategory).map(cat => ({
            label: cat,
            count: arcades.reduce((acc, a) => acc + (a.tasks[cat]?.length || 0), 0)
        }));

        return {
            totalDemands,
            completedDemands,
            completionRate,
            approvalRate,
            totalTasks,
            approvedTasks,
            avgLeadTimeDays,
            categoryDist
        };
    }, [arcades]);

    // 2. Produtividade semanal (últimos 7 dias) para o gráfico de área
    const weeklyData = useMemo(() => {
        const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const result = days.map((label, i) => {
            const d = new Date(today);
            d.setDate(d.getDate() - (6 - i));
            const dateStr = d.toISOString().split('T')[0];
            const delivered = arcades.filter(a => a.status === Status.Concluido && a.deliveryDate === dateStr).length;
            const allWithDate = arcades.filter(a => a.deliveryDate === dateStr).length;
            return { label, date: dateStr, delivered, planned: allWithDate, total: Math.max(delivered, allWithDate, 1) };
        });
        return result;
    }, [arcades]);

    // 3. Donut: proporções por categoria
    const donutSegments = useMemo(() => {
        const total = metrics.categoryDist.reduce((s, c) => s + c.count, 0);
        if (total === 0) return [];
        let offset = 0;
        const circumference = 2 * Math.PI * 40;
        return metrics.categoryDist.map((cat, i) => {
            const pct = cat.count / total;
            const dash = circumference * pct;
            const seg = { ...cat, pct: Math.round(pct * 100), dash, offset, color: CHART_COLORS[i % CHART_COLORS.length] };
            offset -= dash;
            return seg;
        });
    }, [metrics.categoryDist]);

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="text-4xl font-black theme-text-main tracking-tight">Analytics</h1>
                    <p className="theme-text-sec font-medium mt-1">Visão analítica da produtividade e distribuição de demandas.</p>
                </div>
                <div className="flex gap-4">
                    <button className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-bold text-slate-300 hover:text-white transition-all border border-slate-700">Exportar Report</button>
                    <button className="px-4 py-2 bg-indigo-600 rounded-xl text-xs font-bold text-white shadow-lg shadow-indigo-500/20">Últimos 30 dias</button>
                </div>
            </div>

            {/* Top Cards (KPIs) - todos a partir de dados reais */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard title="Total de Demandas" value={metrics.totalDemands} trend="—" color="indigo" />
                <KPICard title="Taxa de Entrega" value={`${metrics.completionRate}%`} trend="—" color="emerald" />
                <KPICard title="Avg. Lead Time" value={typeof metrics.avgLeadTimeDays === 'string' ? metrics.avgLeadTimeDays : `${metrics.avgLeadTimeDays}d`} trend="—" color="sky" />
                <KPICard title="Itens Aprovados" value={metrics.approvedTasks} subLabel={`/ ${metrics.totalTasks}`} trend="—" color="amber" />
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Weekly Productivity - Area Chart (dados reais, contido no box) */}
                <div className="lg:col-span-2 theme-card p-8 rounded-[32px] border border-slate-800/50 shadow-sm overflow-hidden flex flex-col min-h-0">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold theme-text-main">Produtividade Semanal</h3>
                        <div className="flex gap-4">
                            <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Entregues</span>
                            <span className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 uppercase"><div className="w-2 h-2 rounded-full bg-slate-700"></div> Planejadas</span>
                        </div>
                    </div>
                    
                    <div className="flex-1 min-h-[200px] w-full max-w-full overflow-hidden flex items-end">
                        <WeeklyChart data={weeklyData} />
                    </div>

                    <div className="flex justify-between text-[10px] font-black text-slate-600 uppercase tracking-widest px-1 mt-2">
                        {weeklyData.map(d => <span key={d.date}>{d.label}</span>)}
                    </div>
                </div>

                {/* Task Distribution - Donut (dados reais por categoria) */}
                <div className="theme-card p-8 rounded-[32px] border border-slate-800/50 flex flex-col items-center">
                    <h3 className="text-lg font-bold theme-text-main self-start mb-8">Distribuição por Categoria</h3>
                    
                    <div className="relative w-48 h-48 mb-8 flex-shrink-0">
                        <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
                            <circle cx="50" cy="50" r="40" stroke="#1e293b" strokeWidth="12" fill="none" />
                            {donutSegments.map((seg) => (
                                <circle
                                    key={seg.label}
                                    cx="50" cy="50" r="40"
                                    fill="none"
                                    stroke={seg.color}
                                    strokeWidth="12"
                                    strokeDasharray={`${seg.dash} 1000`}
                                    strokeDashoffset={seg.offset}
                                />
                            ))}
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-2xl font-black theme-text-main">{metrics.completionRate}%</span>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Entrega</span>
                        </div>
                    </div>

                    <div className="w-full space-y-3">
                        {metrics.categoryDist.map((cat, i) => (
                            <div key={cat.label} className="flex justify-between items-center text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}></div>
                                    <span className="font-medium theme-text-sec truncate max-w-[120px]">{cat.label}</span>
                                </div>
                                <span className="font-bold theme-text-main">{cat.count}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Performance Ranking (Bottom Row) */}
            <div className="theme-card p-8 rounded-[32px] border border-slate-800/50">
                 <h3 className="text-lg font-bold theme-text-main mb-10">Performance por Categoria</h3>
                 <div className="flex items-end justify-between h-48 gap-4 overflow-x-auto pb-4">
                    {metrics.categoryDist.map((cat, i) => {
                        const height = Math.min(100, (cat.count * 15) + 20); // Scale factor
                        return (
                            <div key={cat.label} className="flex flex-col items-center gap-4 group min-w-[60px] flex-1">
                                <div className="w-full relative flex flex-col items-center justify-end h-32">
                                    <div 
                                        className={`w-full max-w-[40px] rounded-t-xl transition-all duration-1000 ${i % 2 === 0 ? 'bg-indigo-500/80' : 'bg-emerald-500/80'} group-hover:bg-indigo-400 group-hover:shadow-[0_0_15px_rgba(99,102,241,0.3)]`}
                                        style={{ height: `${height}%` }}
                                    >
                                        <div className="absolute -top-6 w-full text-center text-[10px] font-black theme-text-main opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                            {cat.count} itens
                                        </div>
                                    </div>
                                </div>
                                <span className="text-[8px] font-black uppercase tracking-widest text-slate-500 text-center line-clamp-1 w-full">{cat.label}</span>
                            </div>
                        );
                    })}
                 </div>
            </div>
        </div>
    );
};

// Gráfico de área semanal (dados reais)
function WeeklyChart({ data }: { data: { label: string; delivered: number; planned: number; total: number }[] }) {
    const w = 800;
    const h = 200;
    const padding = { top: 10, right: 20, bottom: 20, left: 20 };
    const innerW = w - padding.left - padding.right;
    const innerH = h - padding.top - padding.bottom;
    const maxVal = Math.max(1, ...data.map(d => Math.max(d.delivered, d.planned)));
    const points = data.map((d, i) => {
        const x = padding.left + (data.length > 1 ? (i / (data.length - 1)) * innerW : innerW / 2);
        const y = padding.top + innerH - (d.delivered / maxVal) * innerH;
        return { x, y, ...d };
    });
    const areaPath = points.length
        ? `M ${points[0].x} ${padding.top + innerH} L ${points.map(p => `${p.x} ${p.y}`).join(' L ')} L ${points[points.length - 1].x} ${padding.top + innerH} Z`
        : '';
    const linePath = points.length ? `M ${points.map(p => `${p.x} ${p.y}`).join(' L ')}` : '';

    return (
        <svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid meet" className="min-h-[200px]">
            <defs>
                <linearGradient id="analytics-gradient-line" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                </linearGradient>
            </defs>
            <line x1={padding.left} y1={padding.top + innerH / 3} x2={w - padding.right} y2={padding.top + innerH / 3} stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
            <line x1={padding.left} y1={padding.top + (2 * innerH) / 3} x2={w - padding.right} y2={padding.top + (2 * innerH) / 3} stroke="#1e293b" strokeWidth="1" strokeDasharray="4 4" />
            <path d={areaPath} fill="url(#analytics-gradient-line)" />
            <path d={linePath} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {points.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="4" fill="#10b981" stroke="#0d0f14" strokeWidth="2" />
            ))}
        </svg>
    );
}

const KPICard = ({ title, value, trend, color, subLabel }: any) => {
    const colorClasses: any = {
        indigo: 'bg-indigo-500 text-indigo-500',
        emerald: 'bg-emerald-500 text-emerald-500',
        sky: 'bg-sky-500 text-sky-500',
        amber: 'bg-amber-500 text-amber-500',
    };
    const trendClass = trend === '—' ? 'bg-slate-700/50 text-slate-400' : (String(trend).startsWith('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500');

    return (
        <div className="theme-card p-6 rounded-[28px] border border-slate-800/50 hover:border-slate-700/80 transition-all group cursor-default">
            <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-2xl ${colorClasses[color].split(' ')[0]} bg-opacity-10`}>
                    <svg className={`w-5 h-5 ${colorClasses[color].split(' ')[1]}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                </div>
                <div className={`text-[10px] font-black px-2 py-1 rounded-lg ${trendClass}`}>
                    {trend}
                </div>
            </div>
            <div className="space-y-1">
                <h3 className="text-3xl font-black theme-text-main tracking-tight">{value}{subLabel != null && <span className="text-lg font-bold text-slate-500"> {subLabel}</span>}</h3>
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{title}</p>
            </div>
        </div>
    );
};

export default Analytics;
