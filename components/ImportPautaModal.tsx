
import React, { useState, useRef } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { ArcadeTasks, TaskCategory, TaskItem } from '../types';
// @ts-ignore
import * as XLSX from 'https://esm.sh/xlsx@0.18.5';

interface ImportPautaModalProps {
    onClose: () => void;
    onImport: (tasks: ArcadeTasks) => void;
    currentTasks: ArcadeTasks;
}

type ImportMethod = 'paste' | 'file' | 'url';

const CloseIcon = ({className}: {className?: string}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>);
const SparklesIcon = ({className}: {className?: string}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L10 16l-4 4-4-4 5.293-5.293a1 1 0 011.414 0L13 14m0 0l2 2m-2-2l-2-2m2 2l2-2m-2 2l-2 2" /></svg>);
const DocumentIcon = ({className}: {className?: string}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>);
const LinkIcon = ({className}: {className?: string}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>);
const CloudIcon = ({className}: {className?: string}) => (<svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>);

const ImportPautaModal: React.FC<ImportPautaModalProps> = ({ onClose, onImport, currentTasks }) => {
    const [method, setMethod] = useState<ImportMethod>('file');
    const [inputText, setInputText] = useState('');
    const [inputUrl, setInputUrl] = useState('');
    const [fileName, setFileName] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const readFileContent = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                reader.onload = (e) => {
                    const data = new Uint8Array(e.target?.result as ArrayBuffer);
                    const workbook = XLSX.read(data, { type: 'array' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    const csv = XLSX.utils.sheet_to_csv(worksheet);
                    resolve(csv);
                };
            } else {
                reader.onload = (e) => resolve(e.target?.result as string);
            }
            
            reader.onerror = (err) => reject(err);
            
            if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
                reader.readAsArrayBuffer(file);
            } else {
                reader.readAsText(file);
            }
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFileName(file.name);
            try {
                const content = await readFileContent(file);
                setInputText(content);
            } catch (err) {
                setError("Erro ao ler o arquivo selecionado.");
            }
        }
    };

    const handleProcessWithIA = async () => {
        let contentToProcess = inputText;

        if (method === 'url') {
            if (!inputUrl.includes('docs.google.com/spreadsheets')) {
                setError("Por favor, insira um link válido do Google Sheets.");
                return;
            }
            setIsProcessing(true);
            try {
                // To avoid CORS and authentication issues, we suggest users to use "Publish to Web" CSV link
                // or we try to transform a standard link into an export link.
                const exportUrl = inputUrl.replace(/\/edit.*$/, '/export?format=csv');
                const response = await fetch(exportUrl);
                if (!response.ok) throw new Error("CORS or Private Sheet");
                contentToProcess = await response.text();
            } catch (err) {
                setError("Não foi possível acessar a planilha. Verifique se ela está configurada como 'Qualquer pessoa com o link pode ler' ou tente exportar como CSV e fazer o upload.");
                setIsProcessing(false);
                return;
            }
        }

        if (!contentToProcess.trim()) return;
        setIsProcessing(true);
        setError(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const systemInstruction = `
                Você é um especialista em organizar pautas de ilustração para o aplicativo Arcade da Arco Educação.
                Sua tarefa é extrair itens de uma pauta (que pode estar em formato CSV, Excel desestruturado ou texto) e organizá-los.
                
                CATEGORIAS DISPONÍVEIS:
                - IA
                - Reaproveitamento
                - Shutter/Adobe
                - Internas
                - Técnicas (Vestibular, Tratamento)
                - Encomendas

                REGRAS DE MAPEAMENTO:
                1. Mapeie cada linha/item para uma dessas categorias.
                2. Extraia o nome da retranca/tarefa para o campo 'text'.
                3. Links de referência vão para 'proofLink' ou 'imageUrl'.
                4. Identifique ilustradores para o campo 'illustrator'.
                5. Valores monetários devem ser salvos em centavos (número inteiro).
                6. Se encontrar informações de volume ou página, mapeie para 'volume' e 'page'.
            `;

            const response = await ai.models.generateContent({
                model: "gemini-3-flash-preview",
                contents: `Processe estes dados brutos e organize-os no JSON do Arcade: ${contentToProcess}`,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            IA: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, promptUsed: { type: Type.STRING } } } },
                            Reaproveitamento: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, volume: { type: Type.STRING }, page: { type: Type.STRING } } } },
                            "Shutter/Adobe": { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, imageUrl: { type: Type.STRING }, credit: { type: Type.STRING } } } },
                            Internas: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING } } } },
                            "Técnicas (Vestibular, Tratamento)": { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, proofLink: { type: Type.STRING }, question: { type: Type.STRING }, page: { type: Type.STRING } } } },
                            Encomendas: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { text: { type: Type.STRING }, illustrator: { type: Type.STRING }, value: { type: Type.NUMBER } } } }
                        }
                    }
                },
            });

            const resultJson = JSON.parse(response.text);
            const newTasks: ArcadeTasks = { ...currentTasks };
            
            Object.keys(resultJson).forEach(cat => {
                const category = cat as TaskCategory;
                const itemsFromIA = resultJson[cat] || [];
                
                const formattedItems: TaskItem[] = itemsFromIA.map((item: any) => ({
                    id: crypto.randomUUID(),
                    text: item.text || 'Tarefa sem nome',
                    completed: false,
                    approved: false,
                    comments: [],
                    ...item
                }));

                newTasks[category] = [...(newTasks[category] || []), ...formattedItems];
            });

            onImport(newTasks);
        } catch (err) {
            console.error(err);
            setError("Falha no processamento. Tente copiar e colar apenas o conteúdo relevante.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
            <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-4 border-b border-slate-700 flex justify-between items-center bg-slate-800/50">
                    <div className="flex items-center gap-2">
                        <SparklesIcon className="w-5 h-5 text-indigo-400" />
                        <h2 className="text-lg font-bold text-slate-100">Importação Inteligente</h2>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-slate-700 rounded-full text-slate-400 transition-colors">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="flex bg-slate-900/50 border-b border-slate-700">
                    <button onClick={() => setMethod('file')} className={`flex-1 py-3 px-4 text-sm font-medium transition-colors border-b-2 ${method === 'file' ? 'border-indigo-500 text-indigo-400 bg-slate-800' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
                        Upload Arquivo
                    </button>
                    <button onClick={() => setMethod('url')} className={`flex-1 py-3 px-4 text-sm font-medium transition-colors border-b-2 ${method === 'url' ? 'border-indigo-500 text-indigo-400 bg-slate-800' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
                        Google Sheets
                    </button>
                    <button onClick={() => setMethod('paste')} className={`flex-1 py-3 px-4 text-sm font-medium transition-colors border-b-2 ${method === 'paste' ? 'border-indigo-500 text-indigo-400 bg-slate-800' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
                        Colar Texto
                    </button>
                </div>
                
                <div className="p-6 space-y-4">
                    {method === 'file' && (
                        <div 
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center gap-3 hover:border-indigo-500 hover:bg-slate-700/30 transition-all cursor-pointer group"
                        >
                            <input type="file" ref={fileInputRef} className="hidden" accept=".csv,.xlsx,.xls,.txt" onChange={handleFileChange} />
                            <CloudIcon className="w-12 h-12 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                            <div className="text-center">
                                <p className="text-slate-300 font-medium">{fileName || "Clique para selecionar ou arraste o arquivo"}</p>
                                <p className="text-slate-500 text-xs mt-1">Suporta Excel (.xlsx), CSV ou Texto (.txt)</p>
                            </div>
                        </div>
                    )}

                    {method === 'url' && (
                        <div className="space-y-3">
                            <label className="text-xs text-slate-400 block">Link da Planilha (Compartilhada publicamente)</label>
                            <div className="flex gap-2">
                                <div className="relative flex-grow">
                                    <LinkIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                                    <input 
                                        type="text" 
                                        value={inputUrl} 
                                        onChange={(e) => setInputUrl(e.target.value)} 
                                        placeholder="https://docs.google.com/spreadsheets/d/..." 
                                        className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="p-3 bg-indigo-500/5 border border-indigo-500/20 rounded-lg">
                                <p className="text-[11px] text-indigo-300 leading-relaxed italic">
                                    Dica: Certifique-se de que a planilha está com acesso "Qualquer pessoa com o link pode ler". A IA irá ler o conteúdo automaticamente.
                                </p>
                            </div>
                        </div>
                    )}

                    {method === 'paste' && (
                        <textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Cole o conteúdo da sua pauta aqui..."
                            className="w-full h-48 bg-slate-900 border border-slate-700 rounded-lg p-4 text-sm font-mono text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        />
                    )}

                    {error && (
                        <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg text-red-400 text-xs flex items-center gap-2">
                            <span className="font-bold">!</span> {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-200 transition-colors">
                            Cancelar
                        </button>
                        <button
                            onClick={handleProcessWithIA}
                            disabled={isProcessing || (method === 'paste' && !inputText) || (method === 'url' && !inputUrl) || (method === 'file' && !fileName)}
                            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-500 px-6 py-2 rounded-lg text-sm font-bold text-white transition-all flex items-center gap-2"
                        >
                            {isProcessing ? (
                                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Processando...</>
                            ) : (
                                <><SparklesIcon className="w-4 h-4" /> Importar e Organizar</>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ImportPautaModal;
