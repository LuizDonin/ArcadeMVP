
export enum Status {
  EmAndamento = 'Em Andamento',
  Pendente = 'Pendente',
  Concluido = 'Concluído',
  Atrasado = 'Atrasado',
  AguardandoValidacao = 'Aguardando validação',
}

export type AppModule = 'dashboard' | 'projects' | 'team' | 'analytics' | 'ai';

export interface UserPreferences {
  theme: 'dark' | 'light';
  density: 'compact' | 'relaxed';
}

export interface Comment {
  id: string;
  text: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  role: string;
  avatarColor: string;
  createdAt: string;
  isAdmin?: boolean;
}

export interface TaskItem {
  id: string;
  text: string;
  completed: boolean;
  approved: boolean;
  comments: Comment[];
  
  // IA specific
  promptUsed?: string;
  gemini?: boolean;
  firefly?: boolean;
  chatGPT?: boolean;

  // Shutter/Adobe specific
  adobe?: boolean;
  shutter?: boolean;
  imageUrl?: string;
  credit?: string;

  // Reaproveitamento specific
  volume?: string;
  page?: string;
  modified?: boolean;

  // Tecnicas specific
  proofLink?: string;
  question?: string;

  // Encomendas specific
  illustrator?: string;
  value?: number; // Store value in cents
  requestDate?: string;
  deliveryDate?: string;
}

export enum TaskCategory {
  IA = 'IA',
  Reaproveitamento = 'Reaproveitamento',
  ShutterAdobe = 'Shutter/Adobe',
  Internas = 'Internas',
  Tecnicas = 'Técnicas (Vestibular, Tratamento)',
  Encomendas = 'Encomendas',
}

export type ArcadeTasks = {
  [key in TaskCategory]: TaskItem[];
};

export interface ArcadeState {
  id: string;
  name: string;
  status: Status;
  receptionDate: string;
  deliveryDate: string;
  tasks: ArcadeTasks;
  createdAt: string;
  isExecutable: boolean;
  // Collaboration fields
  creator: string;
  assignee: string | null;
  accepted: boolean;
}
