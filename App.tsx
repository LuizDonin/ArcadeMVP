
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import ShareModal from './components/ShareModal';
import Dashboard from './components/Dashboard';
import SettingsPanel from './components/SettingsPanel';
import AIAssistant from './components/AIAssistant';
import Analytics from './components/Analytics';
import { ArcadeState, ArcadeTasks, TaskCategory, Status, User, AppModule, UserPreferences } from './types';
import { TASK_CATEGORIES, AVATAR_COLORS } from './constants';
import { fetchArcades, saveArcades, deleteArcadeById, isSupabaseConfigured } from './src/arcadesSupabase';

const STORAGE_KEYS = {
  arcades: 'arcades',
  users: 'arcade_users',
  prefs: 'arcade_prefs',
  currentUserId: 'arcade_current_user_id',
  lastActiveArcadeId: 'arcade_last_active_id',
} as const;

const App: React.FC = () => {
  const [arcades, setArcades] = useState<ArcadeState[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeModule, setActiveModule] = useState<AppModule>('dashboard');
  const [activeArcadeId, setActiveArcadeId] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>({ theme: 'dark', density: 'relaxed' });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSecondarySidebarOpen, setIsSecondarySidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sharingArcade, setSharingArcade] = useState<ArcadeState | null>(null);
  const hasHydrated = useRef(false);
  const didInitialSync = useRef(false);

  // Load Initial State (run once on mount)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (isSupabaseConfigured) {
          const list = await fetchArcades();
          if (!cancelled) setArcades(Array.isArray(list) ? list : []);
        } else {
          const savedArcades = localStorage.getItem(STORAGE_KEYS.arcades);
          if (savedArcades) {
            const parsed = JSON.parse(savedArcades) as ArcadeState[];
            if (!cancelled) setArcades(Array.isArray(parsed) ? parsed : []);
          }
        }

        const savedUsers = localStorage.getItem(STORAGE_KEYS.users);
        const savedPrefs = localStorage.getItem(STORAGE_KEYS.prefs);
        const savedCurrentUserId = localStorage.getItem(STORAGE_KEYS.currentUserId);
        const savedLastActiveId = localStorage.getItem(STORAGE_KEYS.lastActiveArcadeId);

        if (savedPrefs) {
            const parsedPrefs = JSON.parse(savedPrefs);
            setPreferences(parsedPrefs);
            if (parsedPrefs.theme === 'light') document.body.classList.add('light-mode');
        }
        
        if (savedUsers) {
          const parsedUsers = JSON.parse(savedUsers) as User[];
          const userList = Array.isArray(parsedUsers) ? parsedUsers : [];
          setUsers(userList);
          if (userList.length > 0) {
            const found = savedCurrentUserId ? userList.find((u: User) => u.id === savedCurrentUserId) : null;
            setCurrentUser(found ?? userList[0]);
          } else {
            const defaultUser: User = {
              id: crypto.randomUUID(),
              name: 'Gestor TechFirst',
              role: 'Supervisor de Ilustração',
              avatarColor: 'bg-indigo-600',
              createdAt: new Date().toISOString(),
              isAdmin: true
            };
            setUsers([defaultUser]);
            setCurrentUser(defaultUser);
          }
        } else {
            const defaultUser: User = {
                id: crypto.randomUUID(),
                name: 'Gestor TechFirst',
                role: 'Supervisor de Ilustração',
                avatarColor: 'bg-indigo-600',
                createdAt: new Date().toISOString(),
                isAdmin: true
            };
            setUsers([defaultUser]);
            setCurrentUser(defaultUser);
        }

        if (savedLastActiveId) {
          setActiveArcadeId(savedLastActiveId);
          setActiveModule('projects');
          setIsSecondarySidebarOpen(true);
        }
      } catch (error) {
        console.error("Failed to load data", error);
      } finally {
        if (!cancelled) {
          hasHydrated.current = true;
          setIsLoading(false);
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Sync State: demandas no Supabase (se configurado) ou localStorage; resto sempre no localStorage
  useEffect(() => {
      if (!hasHydrated.current) return;
      if (!didInitialSync.current) {
        didInitialSync.current = true;
        return;
      }
      if (isSupabaseConfigured) {
        saveArcades(arcades).then(({ ok }) => {
          if (!ok) console.warn('[Arcade] Falha ao salvar demandas no Supabase.');
        });
      } else {
        localStorage.setItem(STORAGE_KEYS.arcades, JSON.stringify(arcades));
      }
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
      localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(preferences));
      if (currentUser) localStorage.setItem(STORAGE_KEYS.currentUserId, currentUser.id);
      if (activeArcadeId) localStorage.setItem(STORAGE_KEYS.lastActiveArcadeId, activeArcadeId);
      else localStorage.removeItem(STORAGE_KEYS.lastActiveArcadeId);
  }, [arcades, users, currentUser, preferences, activeArcadeId]);

  const toggleTheme = useCallback(() => {
      const newTheme = preferences.theme === 'dark' ? 'light' : 'dark';
      setPreferences(prev => ({ ...prev, theme: newTheme }));
      if (newTheme === 'light') document.body.classList.add('light-mode');
      else document.body.classList.remove('light-mode');
  }, [preferences.theme]);

  const handleModuleChange = (module: AppModule) => {
      setActiveModule(module);
      if (module === 'projects' || module === 'team') {
          setIsSecondarySidebarOpen(true);
      } else {
          setIsSecondarySidebarOpen(false);
      }
  };

  const handleNewArcade = useCallback(() => {
    if (!currentUser) return;
    const newArcade: ArcadeState = {
      id: crypto.randomUUID(),
      name: `Nova Tarefa ${arcades.length + 1}`,
      status: Status.Pendente,
      receptionDate: new Date().toISOString().split('T')[0],
      deliveryDate: '',
      tasks: TASK_CATEGORIES.reduce((acc, category) => { acc[category] = []; return acc; }, {} as ArcadeTasks),
      createdAt: new Date().toISOString(),
      isExecutable: false,
      creator: currentUser.name,
      assignee: currentUser.name,
      accepted: true,
    };
    setArcades(prev => [newArcade, ...prev]);
    setActiveArcadeId(newArcade.id);
    setActiveModule('projects');
    setIsSecondarySidebarOpen(true);
  }, [arcades.length, currentUser]);

  const handleUpdateArcade = (updated: ArcadeState) => setArcades(prev => prev.map(a => a.id === updated.id ? updated : a));

  const handleDeleteArcade = useCallback((id: string) => {
    setArcades(prev => prev.filter(a => a.id !== id));
    if (activeArcadeId === id) setActiveArcadeId(null);
    deleteArcadeById(id).then(({ ok }) => {
      if (!ok) console.warn('[Arcade] Falha ao excluir demanda no Supabase.');
    });
  }, [activeArcadeId]);

  // Fix: Implemented handleAddUser to match (name: string, role: string) => User signature
  const handleAddUser = useCallback((name: string, role: string): User => {
    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      role,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      createdAt: new Date().toISOString(),
    };
    setUsers(prev => [...prev, newUser]);
    return newUser;
  }, []);

  // Fix: Implemented handleDeleteUser to match (id: string) => void signature
  const handleDeleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  }, []);
  
  const renderModuleContent = () => {
      if (activeArcadeId && activeModule === 'projects') {
          const activeArcade = arcades.find(a => a.id === activeArcadeId);
          if (!activeArcade) {
            return (
              <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-sm theme-text-sec">
                A demanda selecionada não foi encontrada. Ela pode ter sido removida ou ainda não foi carregada.
              </div>
            );
          }
          return (
            <MainContent
              key={activeArcadeId}
              arcade={activeArcade}
              onUpdate={handleUpdateArcade}
              isReadOnly={false}
            />
          );
      }

      switch (activeModule) {
          case 'dashboard':
              return (
                <Dashboard
                  arcades={arcades}
                  users={users}
                  currentUser={currentUser}
                  onSelectArcade={(id) => { setActiveArcadeId(id); setActiveModule('projects'); setIsSecondarySidebarOpen(true); }}
                  onNewArcade={handleNewArcade}
                  onAddUser={handleAddUser} 
                  onDeleteUser={handleDeleteUser}
                  onSwitchUser={(u) => setCurrentUser(u)}
                />
              );
          case 'projects':
              return activeArcadeId ? null : (
                <Dashboard 
                  arcades={arcades} 
                  users={users} 
                  currentUser={currentUser} 
                  onSelectArcade={(id) => setActiveArcadeId(id)} 
                  onNewArcade={handleNewArcade} 
                  onAddUser={handleAddUser} 
                  onDeleteUser={handleDeleteUser} 
                  onSwitchUser={(u) => setCurrentUser(u)} 
                />
              );
          case 'team':
              return (
                  <div className="p-10 text-center space-y-4 animate-in fade-in slide-in-from-bottom-4">
                      <h2 className="text-3xl font-bold">Gestão de Equipe</h2>
                      <p className="theme-text-sec">Gerencie ilustradores e permissões de supervisão.</p>
                  </div>
              );
          case 'analytics':
              return <Analytics arcades={arcades} />;
          case 'ai':
              return <AIAssistant arcades={arcades} currentUser={currentUser} />;
          default:
              return null;
      }
  };

  if (isLoading) return <div className="flex items-center justify-center h-screen bg-[#0d0f14] text-slate-400 font-bold">Iniciando Engine Arcade...</div>;

  return (
    <>
      <div className={`flex h-screen overflow-hidden ${preferences.theme === 'light' ? 'light-mode' : ''}`}>
        <Sidebar
          activeModule={activeModule}
          setActiveModule={handleModuleChange}
          arcades={arcades}
          activeArcadeId={activeArcadeId}
          currentUser={currentUser}
          onNewArcade={handleNewArcade}
          onSelectArcade={setActiveArcadeId}
          onDeleteArcade={handleDeleteArcade}
          onDuplicateArcade={() => {}}
          onShareArcade={(id) => setSharingArcade(arcades.find(a => a.id === id) || null)}
          onExportArcade={() => {}}
          onAcceptArcade={() => {}}
          onOpenSettings={() => setIsSettingsOpen(true)}
          isOpen={isSecondarySidebarOpen}
          onToggle={() => setIsSecondarySidebarOpen(!isSecondarySidebarOpen)}
        />
        
        <main className="flex-1 overflow-y-auto transition-all duration-300">
          <div className="p-4 md:p-10">
            {renderModuleContent()}
          </div>
        </main>
      </div>

      {isSettingsOpen && (
          <SettingsPanel 
            currentUser={currentUser!} 
            preferences={preferences} 
            onClose={() => setIsSettingsOpen(false)} 
            onToggleTheme={toggleTheme}
            onUpdateDensity={(d) => setPreferences(prev => ({...prev, density: d}))}
          />
      )}
      
      {sharingArcade && <ShareModal users={users} currentUser={currentUser} arcadeToShare={sharingArcade} onClose={() => setSharingArcade(null)} onShareToUser={() => {}} />}
    </>
  );
};

export default App;
