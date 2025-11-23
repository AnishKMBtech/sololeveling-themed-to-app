
import React, { useState, useEffect } from 'react';
import { PlayerStats, QuestItem, AppScreen, TabView, DailyLog, ChatMessage, AISettings } from './types';
import { INITIAL_STATS, INITIAL_QUESTS } from './constants';
import { IntroAlert } from './components/IntroAlert';
import { QuestCard } from './components/QuestCard';
import { StatusPanel } from './components/StatusPanel';
import { LevelUpOverlay } from './components/LevelUpOverlay';
import { CalendarView } from './components/CalendarView';
import { IgirisInterface } from './components/IgirisInterface';
import { Onboarding } from './components/Onboarding';
import { List, PlusCircle, Trash2, CalendarDays, Bot, X, User, Filter } from 'lucide-react';

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.BOOT);
  const [player, setPlayer] = useState<PlayerStats>({ ...INITIAL_STATS, name: 'Player' });
  const [quests, setQuests] = useState<QuestItem[]>(INITIAL_QUESTS);
  const [activeTab, setActiveTab] = useState<TabView>('QUESTS');
  const [levelUpQueue, setLevelUpQueue] = useState<number | null>(null);
  
  // Database / History State
  const [history, setHistory] = useState<Record<string, DailyLog>>({});
  const [lastLoginDate, setLastLoginDate] = useState<string>('');

  // AI / Igiris State
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [aiSettings, setAiSettings] = useState<AISettings>({
      apiKeys: [],
      model: "x-ai/grok-4.1-fast:free"
  });

  // Task Management State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskGoal, setNewTaskGoal] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [viewFilter, setViewFilter] = useState<'TODAY' | 'ALL'>('TODAY');

  // Time Notification State
  const [targetTime, setTargetTime] = useState<string>(''); 
  const [notifiedToday, setNotifiedToday] = useState(false);

  // --- Effects ---

  // Boot sequence & Data Load
  useEffect(() => {
    const savedPlayer = localStorage.getItem('sl_player');
    const savedQuests = localStorage.getItem('sl_quests');
    const savedHistory = localStorage.getItem('sl_history');
    const savedLastLogin = localStorage.getItem('sl_last_login');
    const savedAlarm = localStorage.getItem('sl_alarm');
    const savedChat = localStorage.getItem('sl_ai_chat');
    const savedAiSettings = localStorage.getItem('sl_ai_settings');

    if (savedQuests) setQuests(JSON.parse(savedQuests));
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedAlarm) setTargetTime(savedAlarm);
    if (savedChat) setChatHistory(JSON.parse(savedChat));
    if (savedAiSettings) setAiSettings(JSON.parse(savedAiSettings));
    
    const today = new Date().toISOString().split('T')[0];
    setLastLoginDate(today);
    localStorage.setItem('sl_last_login', today);

    setTimeout(() => {
        if (savedPlayer) {
            const parsedPlayer = JSON.parse(savedPlayer);
            setPlayer(parsedPlayer);
            
            // Archive Logic for new day
            if (savedLastLogin && savedLastLogin !== today) {
                archiveDay(savedLastLogin, savedQuests ? JSON.parse(savedQuests) : INITIAL_QUESTS, parsedPlayer);
            }
            setScreen(AppScreen.INTRO_ALERT);
        } else {
            // New User -> Go to Onboarding
            setScreen(AppScreen.ONBOARDING);
        }
    }, 1500);
  }, []);

  // Persistence
  useEffect(() => {
    if (screen !== AppScreen.BOOT && screen !== AppScreen.ONBOARDING) {
        localStorage.setItem('sl_player', JSON.stringify(player));
        localStorage.setItem('sl_quests', JSON.stringify(quests));
        localStorage.setItem('sl_history', JSON.stringify(history));
        localStorage.setItem('sl_alarm', targetTime);
        localStorage.setItem('sl_ai_chat', JSON.stringify(chatHistory));
        localStorage.setItem('sl_ai_settings', JSON.stringify(aiSettings));
    }
  }, [player, quests, history, targetTime, screen, chatHistory, aiSettings]);

  // Alarm Check
  useEffect(() => {
    const checkTime = () => {
        if (!targetTime || notifiedToday) return;
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (currentTime === targetTime) {
             if ('Notification' in window && Notification.permission === 'granted') {
                new Notification("STATUS OPEN", { body: "Daily Quest Time Limit Reached." });
            }
            // alert("SYSTEM ALERT: Time to train."); // Removed alert to prevent blocking UI
            setNotifiedToday(true);
        }
    };
    const interval = setInterval(checkTime, 1000);
    return () => clearInterval(interval);
  }, [targetTime, notifiedToday]);


  // --- Logic ---

  const handleOnboardingComplete = (name: string, job: string) => {
      setPlayer(prev => ({ ...prev, name, job, title: 'E-Rank Hunter' }));
      setScreen(AppScreen.INTRO_ALERT);
  };

  const archiveDay = (dateStr: string, currentQuests: QuestItem[], currentStats: PlayerStats) => {
      const total = currentQuests.length;
      const completed = currentQuests.filter(q => {
          if (q.required && q.required > 0) return q.current >= q.required;
          return q.completed;
      }).length;
      const rate = total === 0 ? 0 : (completed / total) * 100;

      const newLog: DailyLog = {
          date: dateStr,
          statsSnapshot: currentStats,
          completedQuests: currentQuests.filter(q => q.current > 0 || q.completed).map(q => ({ title: q.title, count: q.current })),
          completionRate: rate
      };

      setHistory(prev => ({ ...prev, [dateStr]: newLog }));
  };

  const handleLevelUp = (currentLevel: number) => {
    setLevelUpQueue(currentLevel + 1);
    setScreen(AppScreen.LEVEL_UP);
    setPlayer(prev => ({
        ...prev,
        level: prev.level + 1,
        hp: prev.maxHp + 10,
        maxHp: prev.maxHp + 10,
        mp: prev.maxMp + 5,
        maxMp: prev.maxMp + 5,
        strength: prev.strength + 2,
        agility: prev.agility + 2,
        xp: 0,
        xpToNextLevel: Math.floor(prev.xpToNextLevel * 1.2)
    }));
  };

  const gainXp = (amount: number) => {
    setPlayer(prev => {
        const newXp = prev.xp + amount;
        if (newXp >= prev.xpToNextLevel) {
            setTimeout(() => handleLevelUp(prev.level), 100);
            return prev;
        }
        return { ...prev, xp: newXp };
    });
  };

  const updateQuestProgress = (id: string, delta: number) => {
    setQuests(prev => prev.map(q => {
        if (q.id !== id) return q;
        const required = q.required || 1;
        const newCurrent = Math.max(0, q.current + delta);
        
        if (delta > 0 && newCurrent <= required) gainXp(1); 
        const isNowComplete = newCurrent >= required;
        if (isNowComplete && !q.completed) gainXp(50);

        return { ...q, current: newCurrent, completed: isNowComplete };
    }));
  };

  const toggleQuestCompletion = (id: string) => {
     setQuests(prev => prev.map(q => {
         if (q.id !== id) return q;
         const newState = !q.completed;
         if (newState) {
             gainXp(50);
             return { ...q, completed: true, current: q.required || 1 };
         } else {
             return { ...q, completed: false, current: 0 };
         }
     }));
  };

  const addNewTask = () => {
      if (!newTaskTitle) return;
      const target = parseInt(newTaskGoal);
      const newQuest: QuestItem = {
          id: Date.now().toString(),
          title: newTaskTitle.toUpperCase(),
          current: 0,
          required: isNaN(target) || target <= 0 ? undefined : target,
          completed: false,
          unit: 'units',
          deadline: newTaskDeadline || undefined,
          dueDate: newTaskDate || undefined
      };
      setQuests([...quests, newQuest]);
      setNewTaskTitle('');
      setNewTaskGoal('');
      setNewTaskDeadline('');
      setNewTaskDate('');
      setIsAddingTask(false);
  };

  const removeTask = (id: string) => {
      setQuests(quests.filter(q => q.id !== id));
  };

  // Filter quests based on View Mode
  const getVisibleQuests = () => {
      const today = new Date().toISOString().split('T')[0];
      
      return quests.filter(q => {
          if (viewFilter === 'ALL') return true;
          // For 'TODAY': Show Undated (Daily) OR Dates <= Today
          if (!q.dueDate) return true;
          return q.dueDate <= today;
      }).sort((a, b) => {
          // 1. Sort by Date (Ascending) - Undated (Daily) counts as Today for sorting
          const dateA = a.dueDate || today;
          const dateB = b.dueDate || today;
          
          if (dateA !== dateB) return dateA.localeCompare(dateB);

          // 2. Sort Completed to bottom
          if (a.completed !== b.completed) return a.completed ? 1 : -1;

          return 0;
      });
  };

  const visibleQuests = getVisibleQuests();

  // --- Render ---

  if (screen === AppScreen.BOOT) {
      return (
        <div className="h-[100dvh] bg-[#020617] flex flex-col items-center justify-center font-system relative overflow-hidden">
             <div className="absolute w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px] animate-pulse"></div>
             <div className="z-10 text-center">
                 <div className="text-5xl font-black text-white mb-2 system-glow tracking-tighter">STATUS OPEN</div>
                 <div className="h-px w-32 bg-gradient-to-r from-transparent via-blue-500 to-transparent mx-auto mb-6"></div>
                 <div className="flex justify-center gap-3">
                    <div className="w-2 h-2 bg-blue-500 shadow-[0_0_10px_#3b82f6] animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-500 shadow-[0_0_10px_#3b82f6] animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-blue-500 shadow-[0_0_10px_#3b82f6] animate-bounce delay-200"></div>
                 </div>
             </div>
        </div>
      );
  }

  if (screen === AppScreen.ONBOARDING) {
      return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="h-[100dvh] bg-[#020617] text-gray-100 font-sans flex flex-col relative overflow-hidden select-none">
        {screen === AppScreen.INTRO_ALERT && <IntroAlert onAccept={() => setScreen(AppScreen.DASHBOARD)} />}
        {screen === AppScreen.LEVEL_UP && levelUpQueue && <LevelUpOverlay newLevel={levelUpQueue} onClose={() => setScreen(AppScreen.DASHBOARD)} />}

        <div className="fixed inset-0 pointer-events-none z-0">
             <div className="absolute inset-0 grid-bg opacity-30"></div>
             <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-900/10 rounded-full blur-[120px]"></div>
             <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-purple-900/10 rounded-full blur-[120px]"></div>
             <div className="absolute inset-0 bg-radial-gradient from-transparent to-[#020617]/90"></div>
        </div>

        {/* Header HUD */}
        <header className="shrink-0 glass-panel-heavy border-b border-blue-500/30 px-5 pb-4 pt-safe-top flex justify-between items-center z-40 relative shadow-2xl">
            <div className="flex items-center gap-3">
                <div>
                    <h1 className="text-xs text-blue-400 font-bold tracking-[0.2em] font-system system-glow">SYSTEM</h1>
                    <div className="text-[10px] text-gray-400 font-mono tracking-wider uppercase">{player.name}</div>
                </div>
            </div>
            <div className="text-right">
                <div className="text-2xl font-system font-black text-white leading-none system-glow italic drop-shadow-lg">LVL {player.level}</div>
                <div className="text-[9px] text-blue-400 font-mono text-right mt-1 opacity-80">EXP {(player.xp / player.xpToNextLevel * 100).toFixed(0)}%</div>
                <div className="w-24 h-1 bg-gray-900 ml-auto mt-1 rounded-full overflow-hidden border border-white/10">
                    <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 shadow-[0_0_5px_#3b82f6]" style={{ width: `${(player.xp / player.xpToNextLevel * 100)}%` }}></div>
                </div>
            </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto px-4 py-6 z-10 scrollbar-hide relative">
            {activeTab === 'QUESTS' && (
                <div className="animate-in slide-in-from-bottom-5 duration-500 pb-24">
                    <div className="mb-8 text-center relative">
                        <h2 className="relative inline-block bg-[#020617] px-4 text-3xl font-system font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-400 mb-1 tracking-tighter uppercase system-glow drop-shadow-lg">Daily Quest</h2>
                        <div className="text-blue-500 font-mono text-[10px] tracking-[0.4em] uppercase mt-2 opacity-80">Player Training Directive</div>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between items-center glass-panel p-3 rounded-lg border-l-4 border-l-blue-500 shadow-lg">
                            <h3 className="text-xs text-blue-300 font-bold uppercase tracking-wider flex items-center gap-2">
                                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse shadow-[0_0_10px_#3b82f6]"></span>
                                Active Directives
                            </h3>
                            <button onClick={() => setIsAddingTask(!isAddingTask)} className="text-blue-400 hover:text-white transition-colors bg-blue-500/10 p-1.5 rounded-full hover:bg-blue-500/30 border border-transparent hover:border-blue-500/50">
                                {isAddingTask ? <X className="w-5 h-5"/> : <PlusCircle className="w-5 h-5" />}
                            </button>
                        </div>

                        {/* View Toggle Switch */}
                        <div className="bg-black/40 p-1 rounded-lg flex border border-blue-900/30 relative overflow-hidden">
                             <button 
                                onClick={() => setViewFilter('TODAY')}
                                className={`flex-1 py-2 text-[10px] font-bold font-system tracking-wider rounded transition-all relative z-10 ${viewFilter === 'TODAY' ? 'text-white shadow-[0_0_10px_rgba(59,130,246,0.4)]' : 'text-gray-500 hover:text-gray-300'}`}
                             >
                                TODAY
                             </button>
                             <button 
                                onClick={() => setViewFilter('ALL')}
                                className={`flex-1 py-2 text-[10px] font-bold font-system tracking-wider rounded transition-all relative z-10 ${viewFilter === 'ALL' ? 'text-white shadow-[0_0_10px_rgba(59,130,246,0.4)]' : 'text-gray-500 hover:text-gray-300'}`}
                             >
                                ALL TASKS
                             </button>
                             
                             {/* Sliding Background */}
                             <div 
                                className="absolute top-1 bottom-1 bg-blue-600 rounded transition-all duration-300 ease-out opacity-20"
                                style={{ 
                                    left: viewFilter === 'TODAY' ? '4px' : '50%', 
                                    width: 'calc(50% - 4px)'
                                }}
                             ></div>
                              <div 
                                className="absolute top-1 bottom-1 border border-blue-500 rounded transition-all duration-300 ease-out opacity-50"
                                style={{ 
                                    left: viewFilter === 'TODAY' ? '4px' : '50%', 
                                    width: 'calc(50% - 4px)'
                                }}
                             ></div>
                        </div>

                        {isAddingTask && (
                            <div className="glass-panel p-4 border border-blue-500/50 mb-4 animate-in fade-in zoom-in-95 shadow-[0_0_30px_rgba(59,130,246,0.2)] rounded-lg">
                                <div className="text-xs text-blue-400 mb-3 font-bold tracking-wider font-system border-b border-blue-900/50 pb-1">NEW DIRECTIVE</div>
                                <input 
                                    type="text" 
                                    placeholder="QUEST NAME" 
                                    className="glass-input w-full p-3 text-sm mb-3 font-mono uppercase rounded"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    autoFocus
                                />
                                <div className="flex gap-3 mb-3">
                                    <input 
                                        type="number" 
                                        placeholder="TARGET (OPT)" 
                                        className="glass-input w-1/2 p-3 text-sm font-mono rounded"
                                        value={newTaskGoal}
                                        onChange={(e) => setNewTaskGoal(e.target.value)}
                                    />
                                    <input 
                                        type="time" 
                                        className="glass-input w-1/2 p-3 text-sm font-mono rounded"
                                        value={newTaskDeadline}
                                        onChange={(e) => setNewTaskDeadline(e.target.value)}
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="text-[10px] text-blue-400 uppercase tracking-widest mb-1 block">Due Date (Optional)</label>
                                    <input 
                                        type="date"
                                        className="glass-input w-full p-3 text-sm font-mono rounded uppercase text-white"
                                        value={newTaskDate}
                                        onChange={(e) => setNewTaskDate(e.target.value)}
                                    />
                                </div>
                                <button onClick={addNewTask} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs py-3 tracking-[0.2em] font-system rounded border border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all">INITIALIZE</button>
                            </div>
                        )}

                        {visibleQuests.map(quest => (
                            <div key={quest.id} className="group relative transition-all duration-300 hover:scale-[1.01]">
                                <QuestCard quest={quest} onUpdate={updateQuestProgress} onToggle={toggleQuestCompletion} />
                                <button onClick={() => removeTask(quest.id)} className="absolute -right-3 top-1/2 -translate-y-1/2 bg-red-900/90 p-2 rounded-l-lg text-white opacity-0 group-hover:opacity-100 transition-all duration-300 border border-red-500 hover:pr-4 z-20"><Trash2 className="w-4 h-4" /></button>
                            </div>
                        ))}
                        
                        {visibleQuests.length === 0 && (
                            <div className="text-center py-12 glass-panel border-dashed border-gray-700/50 rounded-xl">
                                <div className="text-gray-600 font-mono text-xs mb-2">SYSTEM STATUS: IDLE</div>
                                <div className="text-blue-500/50 font-system text-sm tracking-widest">
                                    {viewFilter === 'TODAY' ? 'NO ACTIVE DIRECTIVES FOR TODAY' : 'NO DIRECTIVES FOUND'}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'STATUS' && <div className="animate-in slide-in-from-right duration-300 pb-24"><StatusPanel stats={player} setStats={setPlayer} /></div>}
            
            {activeTab === 'CALENDAR' && <div className="pb-24"><CalendarView history={history} quests={quests} /></div>}
            
            {activeTab === 'IGIRIS' && <IgirisInterface chatHistory={chatHistory} setChatHistory={setChatHistory} settings={aiSettings} setSettings={setAiSettings} playerStats={player} />}
        </main>

        <nav className="shrink-0 glass-panel-heavy flex justify-between items-center px-6 py-3 z-50 shadow-[0_-5px_30px_rgba(0,0,0,0.7)] pb-safe-bottom rounded-t-2xl mx-2 mb-2 border border-blue-500/20">
            <button onClick={() => setActiveTab('QUESTS')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'QUESTS' ? 'text-blue-400 -translate-y-1' : 'text-gray-500'}`}><List className="w-6 h-6"/><span className="text-[9px] font-bold tracking-wider font-system">QUESTS</span></button>
            <button onClick={() => setActiveTab('IGIRIS')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'IGIRIS' ? 'text-red-500 -translate-y-1' : 'text-gray-500'}`}><Bot className="w-6 h-6"/><span className="text-[9px] font-bold tracking-wider font-system">IGIRIS</span></button>
            <button onClick={() => setActiveTab('CALENDAR')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'CALENDAR' ? 'text-blue-400 -translate-y-1' : 'text-gray-500'}`}><CalendarDays className="w-6 h-6"/><span className="text-[9px] font-bold tracking-wider font-system">LOG</span></button>
            <button onClick={() => setActiveTab('STATUS')} className={`flex flex-col items-center gap-1 transition-all ${activeTab === 'STATUS' ? 'text-blue-400 -translate-y-1' : 'text-gray-500'}`}><User className="w-6 h-6"/><span className="text-[9px] font-bold tracking-wider font-system">PROFILE</span></button>
        </nav>
    </div>
  );
};

export default App;
