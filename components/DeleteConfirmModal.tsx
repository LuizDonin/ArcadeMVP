import React from 'react';
import { ArcadeState } from '../types';

interface DeleteConfirmModalProps {
  arcade: ArcadeState | null;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

const TrashIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({ arcade, onClose, onConfirm, isDeleting }) => {
  if (!arcade) return null;

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-md border border-slate-700 overflow-hidden animate-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 p-4 border-b border-slate-700 bg-slate-800/50">
          <div className="p-2 rounded-xl bg-red-500/20 text-red-400">
            <TrashIcon className="w-6 h-6" />
          </div>
          <h2 id="delete-modal-title" className="text-lg font-bold text-slate-200">Excluir demanda</h2>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-400">
            Tem certeza que deseja excluir a demanda <strong className="text-slate-200">"{arcade.name}"</strong>? Esta ação não pode ser desfeita.
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isDeleting}
              className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-red-600 hover:bg-red-500 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isDeleting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Excluindo...
                </>
              ) : (
                <>
                  <TrashIcon className="w-4 h-4" />
                  Excluir
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
