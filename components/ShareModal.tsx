
import React from 'react';
import { ArcadeState, User } from '../types';

interface ShareModalProps {
    arcadeToShare: ArcadeState;
    users: User[];
    currentUser: User | null;
    onClose: () => void;
    onShareToUser: (arcadeId: string, assigneeName: string) => void;
}

const CloseIcon = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>);

const ShareModal: React.FC<ShareModalProps> = ({ arcadeToShare, users, currentUser, onClose, onShareToUser }) => {
    const availableUsers = users.filter(u => u.id !== currentUser?.id);

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose} role="dialog">
            <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md border border-slate-700 overflow-hidden animate-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800/50">
                    <h2 className="text-lg font-bold text-slate-200 truncate pr-4">Atribuir "{arcadeToShare.name}"</h2>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-500 hover:text-white transition-colors"><CloseIcon className="w-6 h-6" /></button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-sm text-slate-400">Selecione um membro da equipe para enviar uma cópia desta demanda.</p>
                    {availableUsers.length > 0 ? (
                        <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
                            {availableUsers.map(user => (
                                <li key={user.id}>
                                    <button onClick={() => onShareToUser(arcadeToShare.id, user.name)} className="w-full flex items-center gap-3 text-left p-3 rounded-xl bg-slate-700/50 hover:bg-indigo-600 transition-all group">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold text-white group-hover:scale-110 transition-transform ${user.avatarColor}`}>{user.name.charAt(0)}</div>
                                        <div>
                                            <p className="font-semibold text-slate-200 group-hover:text-white">{user.name}</p>
                                            <p className="text-xs text-slate-400 group-hover:text-indigo-200">{user.role}</p>
                                        </div>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-6 bg-slate-900/50 rounded-lg border border-slate-700/50">
                            <p className="text-sm text-slate-500 italic">Nenhum outro membro cadastrado.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShareModal;
