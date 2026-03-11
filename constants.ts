
import { TaskCategory, Status } from './types';

export const TASK_CATEGORIES: TaskCategory[] = [
  TaskCategory.IA,
  TaskCategory.Reaproveitamento,
  TaskCategory.ShutterAdobe,
  TaskCategory.Internas,
  TaskCategory.Tecnicas,
  TaskCategory.Encomendas,
];

export const STATUS_COLORS: Record<Status, string> = {
  [Status.EmAndamento]: 'bg-blue-500',
  [Status.Concluido]: 'bg-green-500',
  [Status.Pendente]: 'bg-yellow-500',
  [Status.Atrasado]: 'bg-red-500',
  [Status.AguardandoValidacao]: 'bg-purple-500',
};

export const STATUS_OPTIONS: Status[] = [
    Status.Pendente,
    Status.EmAndamento,
    Status.AguardandoValidacao,
    Status.Atrasado,
    Status.Concluido,
];

export const AVATAR_COLORS = [
    'bg-rose-500',
    'bg-sky-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-indigo-500',
    'bg-fuchsia-500',
    'bg-orange-500',
    'bg-teal-500',
];
