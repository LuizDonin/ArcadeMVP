
import React, { useState, useEffect } from 'react';
import { TaskItem, TaskCategory, Comment } from '../types';

// --- HELPER FUNCTIONS for ILLUSTRATORS ---
const getIllustrators = (): string[] => {
    try {
        const stored = localStorage.getItem('illustrators');
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
};
const addIllustrator = (name: string) => {
    if (!name) return;
    const illustrators = getIllustrators();
    const lowerCaseName = name.toLowerCase();
    if (!illustrators.some(i => i.toLowerCase() === lowerCaseName)) {
        const updatedList = [...illustrators, name].sort();
        localStorage.setItem('illustrators', JSON.stringify(updatedList));
    }
};

// --- HELPER FUNCTIONS for CURRENCY ---
const formatCurrency = (valueInCents: number | undefined) => {
    if (valueInCents === undefined || valueInCents === null) return '';
    const valueInReal = valueInCents / 100;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valueInReal);
};
const parseCurrency = (formattedValue: string): number => {
    const onlyNumbers = formattedValue.replace(/[^\d]/g, '');
    return parseInt(onlyNumbers, 10) || 0;
};


interface TaskItemProps {
  item: TaskItem;
  category: TaskCategory;
  onUpdate: (updatedItem: TaskItem) => void;
  onDelete: (itemId: string) => void;
  isReadOnly: boolean;
}

// --- ICONS ---
const Checkbox: React.FC<{ checked: boolean, onChange: (checked: boolean) => void, label: string, colorClass: string, disabled: boolean }> = ({ checked, onChange, label, colorClass, disabled }) => (
    <label className={`flex items-center gap-1.5 text-xs ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} disabled={disabled} className={`h-4 w-4 rounded bg-slate-600 border-slate-500 focus:ring-2 focus:ring-offset-0 focus:ring-offset-slate-800 focus:ring-indigo-500 text-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed ${colorClass}`} />
        {label}
    </label>
);
const TrashIcon = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>);
const CopyIcon = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>);
const CheckIcon = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>);
const ExternalLinkIcon = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>);


const TaskItemComponent: React.FC<TaskItemProps> = ({ item, category, onUpdate, onDelete, isReadOnly }) => {
    const [newComment, setNewComment] = useState('');
    const [copied, setCopied] = useState<string>('');
    const [illustrators, setIllustrators] = useState<string[]>([]);
    const [currencyValue, setCurrencyValue] = useState(formatCurrency(item.value));

    useEffect(() => {
        setIllustrators(getIllustrators());
    }, []);
    
    useEffect(() => {
        setCurrencyValue(formatCurrency(item.value));
    }, [item.value]);

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim() === '' || isReadOnly) return;
        const comment: Comment = {
            id: crypto.randomUUID(),
            text: newComment.trim(),
            timestamp: new Date().toISOString(),
        };
        onUpdate({ ...item, comments: [...item.comments, comment] });
        setNewComment('');
    };
    
    const handlePromptSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newComment.trim() === '' || isReadOnly) return;
        onUpdate({ ...item, promptUsed: newComment.trim() });
        setNewComment('');
    }
    
    const handleCopy = (text: string | undefined, type: string) => {
        if (!text) return;
        navigator.clipboard.writeText(text).then(() => {
            setCopied(type);
            setTimeout(() => setCopied(''), 2000);
        }).catch(err => console.error("Failed to copy: ", err));
    };

    const renderExtraFields = () => {
        switch (category) {
            case TaskCategory.IA:
                return (
                    <>
                        <div className="flex gap-4 mt-2">
                           <Checkbox checked={!!item.gemini} onChange={checked => onUpdate({...item, gemini: checked})} label="Gemini" colorClass="text-blue-400" disabled={isReadOnly} />
                           <Checkbox checked={!!item.firefly} onChange={checked => onUpdate({...item, firefly: checked})} label="Firefly" colorClass="text-orange-400" disabled={isReadOnly} />
                           <Checkbox checked={!!item.chatGPT} onChange={checked => onUpdate({...item, chatGPT: checked})} label="ChatGPT+" colorClass="text-green-400" disabled={isReadOnly} />
                        </div>
                        <p className="text-xs text-slate-400 mt-2">Prompt usado: <span className="text-slate-200 font-mono bg-slate-700/50 p-1 rounded-md">{item.promptUsed || 'Nenhum'}</span></p>
                         {!isReadOnly && <form onSubmit={handlePromptSubmit} className="flex gap-2 mt-1">
                            <input value={newComment} onChange={e => setNewComment(e.target.value)} type="text" placeholder="Inserir prompt..." className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                            <button type="submit" className="text-xs bg-slate-600 hover:bg-slate-500 px-2 rounded-md">Salvar</button>
                        </form>}
                    </>
                );
            case TaskCategory.ShutterAdobe: {
                let formattedCredit = 'Selecione Adobe ou Shutter para gerar o crédito.';
                if (item.adobe) {
                    formattedCredit = `${item.credit || '[crédito]'}/stock.adobe.com`;
                } else if (item.shutter) {
                    formattedCredit = `${item.credit || '[crédito]'}/Shutterstock`;
                }

                return (
                     <div className="space-y-3 mt-2">
                        <div className="flex gap-4">
                           <Checkbox checked={!!item.adobe} onChange={checked => onUpdate({...item, adobe: checked, shutter: false})} label="Adobe" colorClass="text-red-400" disabled={isReadOnly} />
                           <Checkbox checked={!!item.shutter} onChange={checked => onUpdate({...item, shutter: checked, adobe: false})} label="Shutter" colorClass="text-cyan-400" disabled={isReadOnly} />
                        </div>
                        
                        <div>
                            <label className="text-xs text-slate-400 block mb-1">Link da Ilustração</label>
                            <div className="flex gap-2">
                                <input value={item.imageUrl || ''} onChange={e => onUpdate({...item, imageUrl: e.target.value})} type="text" placeholder="https://..." disabled={isReadOnly} className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                                <button onClick={() => handleCopy(item.imageUrl, 'imageUrl')} disabled={isReadOnly || !item.imageUrl} className="p-1.5 bg-slate-600 hover:bg-slate-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                                    {copied === 'imageUrl' ? <CheckIcon className="h-4 w-4 text-green-400" /> : <CopyIcon className="h-4 w-4 text-slate-300" />}
                                </button>
                                <a href={item.imageUrl} target="_blank" rel="noopener noreferrer" 
                                   className={`p-1.5 bg-slate-600 hover:bg-slate-500 rounded-md ${!item.imageUrl ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                                   aria-disabled={!item.imageUrl}
                                >
                                    <ExternalLinkIcon className="h-4 w-4 text-slate-300" />
                                </a>
                            </div>
                        </div>

                        <div>
                            <label className="text-xs text-slate-400 block mb-1">Crédito (Autor)</label>
                            <input value={item.credit || ''} onChange={e => onUpdate({...item, credit: e.target.value})} type="text" placeholder="Nome do autor" disabled={isReadOnly} className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                        </div>
                        
                        <div>
                            <label className="text-xs text-slate-400 block mb-1">Crédito Formatado</label>
                            <div className="flex gap-2 items-center">
                                <p className="flex-grow text-xs bg-slate-800/50 p-2 rounded-md border border-slate-700/50 text-slate-300">{formattedCredit}</p>
                                <button onClick={() => handleCopy(formattedCredit, 'credit')} disabled={isReadOnly || !(item.adobe || item.shutter)} className="p-1.5 bg-slate-600 hover:bg-slate-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                                    {copied === 'credit' ? <CheckIcon className="h-4 w-4 text-green-400" /> : <CopyIcon className="h-4 w-4 text-slate-300" />}
                                </button>
                            </div>
                        </div>
                    </div>
                );
            }
            case TaskCategory.Reaproveitamento:
                return (
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-2 items-center">
                        <input value={item.volume || ''} onChange={e => onUpdate({...item, volume: e.target.value})} type="text" placeholder="Volume" disabled={isReadOnly} className="text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                        <input value={item.page || ''} onChange={e => onUpdate({...item, page: e.target.value})} type="text" placeholder="Página" disabled={isReadOnly} className="text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                        <div className="col-span-2"><Checkbox checked={!!item.modified} onChange={checked => onUpdate({...item, modified: checked})} label="Modificado" colorClass="text-purple-400" disabled={isReadOnly} /></div>
                    </div>
                );
            case TaskCategory.Tecnicas:
                 return (
                    <div className="space-y-3 mt-2">
                        <div>
                            <label className="text-xs text-slate-400 block mb-1">Link da Prova</label>
                            <div className="flex gap-2">
                                <input value={item.proofLink || ''} onChange={e => onUpdate({...item, proofLink: e.target.value})} type="text" placeholder="https://..." disabled={isReadOnly} className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                                <button onClick={() => handleCopy(item.proofLink, 'proofLink')} disabled={isReadOnly || !item.proofLink} className="p-1.5 bg-slate-600 hover:bg-slate-500 rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                                    {copied === 'proofLink' ? <CheckIcon className="h-4 w-4 text-green-400" /> : <CopyIcon className="h-4 w-4 text-slate-300" />}
                                </button>
                                <a href={item.proofLink} target="_blank" rel="noopener noreferrer" 
                                   className={`p-1.5 bg-slate-600 hover:bg-slate-500 rounded-md ${!item.proofLink ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                                   aria-disabled={!item.proofLink}
                                >
                                    <ExternalLinkIcon className="h-4 w-4 text-slate-300" />
                                </a>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <input value={item.page || ''} onChange={e => onUpdate({...item, page: e.target.value})} type="text" placeholder="Página" disabled={isReadOnly} className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                             <input value={item.question || ''} onChange={e => onUpdate({...item, question: e.target.value})} type="text" placeholder="Questão" disabled={isReadOnly} className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                        </div>
                    </div>
                );
            case TaskCategory.Encomendas:
                 return (
                    <div className="space-y-3 mt-2">
                         <div>
                            <label className="text-xs text-slate-400 block mb-1">Ilustrador</label>
                             <input 
                                list="illustrators-list"
                                value={item.illustrator || ''} 
                                onChange={e => onUpdate({...item, illustrator: e.target.value})} 
                                onBlur={e => addIllustrator(e.target.value)}
                                type="text" placeholder="Nome do ilustrador" disabled={isReadOnly} 
                                className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" 
                            />
                            <datalist id="illustrators-list">
                                {illustrators.map(name => <option key={name} value={name} />)}
                            </datalist>
                        </div>
                         <div>
                            <label className="text-xs text-slate-400 block mb-1">Valor</label>
                            <input 
                                value={currencyValue}
                                onChange={(e) => {
                                    const valueInCents = parseCurrency(e.target.value);
                                    setCurrencyValue(formatCurrency(valueInCents));
                                    onUpdate({...item, value: valueInCents});
                                }}
                                type="text" 
                                placeholder="R$ 0,00" 
                                disabled={isReadOnly} 
                                className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" 
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                             <div>
                                <label className="text-xs text-slate-400 block mb-1">Data de Solicitação</label>
                                <input value={item.requestDate || ''} onChange={e => onUpdate({...item, requestDate: e.target.value})} type="date" disabled={isReadOnly} className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                            </div>
                            <div>
                                <label className="text-xs text-slate-400 block mb-1">Data de Entrega</label>
                                <input value={item.deliveryDate || ''} onChange={e => onUpdate({...item, deliveryDate: e.target.value})} type="date" disabled={isReadOnly} className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:cursor-not-allowed" />
                            </div>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className={`bg-slate-900/70 p-3 rounded-md border border-slate-700 transition-all task-item ${item.completed ? 'opacity-50' : ''}`}>
            <div className="flex items-start justify-between">
                <div className="flex-grow">
                     <p className={`text-sm ${item.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>{item.text}</p>
                </div>
                {!isReadOnly && <button onClick={() => onDelete(item.id)} className="ml-2 p-1 text-slate-500 hover:text-red-400"><TrashIcon className="h-4 w-4"/></button>}
            </div>
           
            <div className="flex flex-wrap gap-4 mt-2 border-b border-slate-700/50 pb-2">
                 <Checkbox checked={item.completed} onChange={checked => onUpdate({...item, completed: checked})} label="Concluído" colorClass="text-green-400" disabled={isReadOnly} />
                 <Checkbox checked={item.approved} onChange={checked => onUpdate({...item, approved: checked})} label="Aprovado" colorClass="text-yellow-400" disabled={isReadOnly} />
            </div>

            <div className="mt-2">
                {renderExtraFields()}
            </div>
            
            { ![TaskCategory.IA, TaskCategory.ShutterAdobe, TaskCategory.Encomendas].includes(category) && (
                <div className="mt-2 pt-2 border-t border-slate-700/50">
                    {item.comments.map(c => (
                        <p key={c.id} className="text-xs text-slate-400 bg-slate-800/50 p-1.5 rounded-md mb-1">{c.text}</p>
                    ))}
                    {!isReadOnly && <form onSubmit={handleCommentSubmit} className="flex gap-2 mt-1">
                        <input value={newComment} onChange={e => setNewComment(e.target.value)} type="text" placeholder="Adicionar comentário..." className="w-full text-xs bg-slate-700 border-slate-600 rounded-md px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                        <button type="submit" className="text-xs bg-slate-600 hover:bg-slate-500 px-2 rounded-md">Salvar</button>
                    </form>}
                </div>
            )}
        </div>
    );
};

export default TaskItemComponent;
