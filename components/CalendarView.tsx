
import React, { useState } from 'react';
import { DailyLog, QuestItem } from '../types';
import { ChevronLeft, ChevronRight, Database, X, Calendar } from 'lucide-react';

interface CalendarViewProps {
  history: Record<string, DailyLog>;
  quests: QuestItem[]; // Active/Future quests
}

export const CalendarView: React.FC<CalendarViewProps> = ({ history, quests }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const monthName = currentDate.toLocaleString('default', { month: 'long' }).toUpperCase();
  const year = currentDate.getFullYear();

  const changeMonth = (delta: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1));
  };

  // Helper to check if a date has tasks
  const getTasksForDate = (dateStr: string) => {
      return quests.filter(q => q.dueDate === dateStr);
  };

  // Render Grid
  const renderCalendarDays = () => {
    const days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-16 bg-transparent border border-gray-800/20"></div>);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${year}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const log = history[dateKey];
      const tasks = getTasksForDate(dateKey);
      const isToday = new Date().toDateString() === new Date(year, currentDate.getMonth(), d).toDateString();
      const hasFutureTasks = tasks.length > 0;

      let statusClass = 'border-gray-800/30 bg-black/20 text-gray-600 hover:border-blue-500/50 hover:bg-blue-900/10';
      
      // Styling based on History
      if (log) {
          if (log.completionRate >= 100) statusClass = 'border-blue-500/30 bg-blue-900/20 text-blue-300';
          else if (log.completionRate > 0) statusClass = 'border-yellow-600/30 bg-yellow-900/10 text-yellow-500';
          else statusClass = 'border-red-900/30 bg-red-900/10 text-red-500';
      }

      if (isToday) statusClass += ' border-white/80 bg-white/5 font-bold shadow-[inset_0_0_10px_rgba(255,255,255,0.1)]';

      days.push(
        <button 
          key={d} 
          onClick={() => setSelectedDateKey(dateKey)}
          className={`h-16 flex flex-col items-center justify-center border transition-all relative group overflow-hidden ${statusClass}`}
        >
          <span className="text-sm font-mono relative z-10">{d}</span>
          
          {/* History Indicator */}
          {log && (
            <div className="text-[9px] mt-1 relative z-10 font-bold opacity-70">
                {Math.round(log.completionRate)}%
            </div>
          )}

          {/* Scheduled Task Indicator (Dot) */}
          {hasFutureTasks && (
              <div className="absolute top-2 right-2 w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_5px_#60a5fa] animate-pulse"></div>
          )}

          {/* Hover Effect */}
          <div className="absolute inset-0 bg-blue-400/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
        </button>
      );
    }
    return days;
  };

  // Get data for modal
  const selectedLog = selectedDateKey ? history[selectedDateKey] : null;
  const selectedTasks = selectedDateKey ? getTasksForDate(selectedDateKey) : [];

  return (
    <div className="animate-in fade-in duration-500">
       <div className="mb-8 text-center relative">
            <h2 className="text-3xl font-system font-black text-white mb-1 tracking-tighter uppercase system-glow">
                SYSTEM LOG
            </h2>
            <div className="text-blue-500 font-mono text-sm tracking-[0.2em] uppercase">
                Directives & Archives
            </div>
             <div className="w-full h-px bg-gradient-to-r from-transparent via-blue-600 to-transparent mt-4 shadow-[0_0_10px_#2563eb]"></div>
        </div>

      <div className="glass-panel rounded-t-lg border-b-0 p-3 flex items-center justify-between">
        <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-white/10 rounded-full text-blue-400 transition-colors"><ChevronLeft /></button>
        <span className="font-system font-bold text-xl tracking-widest text-white drop-shadow-md">{monthName} <span className="text-gray-500 text-base">{year}</span></span>
        <button onClick={() => changeMonth(1)} className="p-2 hover:bg-white/10 rounded-full text-blue-400 transition-colors"><ChevronRight /></button>
      </div>

      <div className="grid grid-cols-7 gap-px bg-blue-900/20 p-px border border-blue-500/20 shadow-lg">
        {['SUN','MON','TUE','WED','THU','FRI','SAT'].map(day => (
            <div key={day} className="bg-[#020617] text-center py-2 text-[10px] text-gray-500 font-mono tracking-widest">{day}</div>
        ))}
        {renderCalendarDays()}
      </div>

      <div className="mt-6 p-4 border border-dashed border-gray-700 bg-black/40 rounded-lg flex items-center justify-between">
        <div className="flex items-center gap-3 text-gray-400">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-mono uppercase tracking-wider">Database Link: STABLE</span>
        </div>
      </div>

      {/* Modal for Day Details */}
      {selectedDateKey && (selectedLog || selectedTasks.length > 0) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in zoom-in-95 duration-200">
            <div className="w-full max-w-sm glass-panel p-6 relative rounded-xl border border-blue-500 shadow-[0_0_50px_rgba(59,130,246,0.3)]">
                <button onClick={() => setSelectedDateKey(null)} className="absolute top-3 right-3 text-gray-500 hover:text-white"><X /></button>
                
                <h3 className="font-system text-xl text-white mb-4 border-b border-blue-900 pb-2 flex justify-between items-center">
                    <span>{selectedDateKey}</span>
                    {selectedLog && <span className="text-sm bg-blue-900/50 px-2 py-1 rounded border border-blue-500/50">{Math.round(selectedLog.completionRate)}%</span>}
                </h3>
                
                <div className="space-y-6 font-mono text-sm max-h-[60dvh] overflow-y-auto pr-2">
                    {/* Active / Planned Tasks */}
                    {selectedTasks.length > 0 && (
                        <div>
                            <div className="text-[10px] text-blue-400 uppercase tracking-widest mb-2 font-bold flex items-center gap-2">
                                <Calendar className="w-3 h-3" /> Scheduled Directives
                            </div>
                            <div className="space-y-2">
                                {selectedTasks.map((q, i) => (
                                    <div key={i} className="bg-blue-900/10 border border-blue-500/30 p-3 rounded flex justify-between items-center">
                                        <span className="text-white">{q.title}</span>
                                        <span className="text-[10px] text-blue-300">{q.deadline || 'ALL DAY'}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Historical Data */}
                    {selectedLog && (
                        <div>
                            <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 font-bold flex items-center gap-2">
                                <Database className="w-3 h-3" /> Completed Log
                            </div>
                            <div className="space-y-2">
                                {selectedLog.completedQuests.map((q, i) => (
                                    <div key={i} className="flex justify-between bg-white/5 p-2 rounded border border-white/10">
                                        <span className="text-xs text-gray-300">{q.title}</span>
                                        <span className="text-xs text-green-400 font-bold">{q.count}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
