
import React from 'react';
import { Check, Plus, Minus, Clock, AlertCircle, Calendar } from 'lucide-react';
import { QuestItem } from '../types';

interface QuestCardProps {
  quest: QuestItem;
  onUpdate: (id: string, delta: number) => void;
  onToggle: (id: string) => void;
}

export const QuestCard: React.FC<QuestCardProps> = ({ quest, onUpdate, onToggle }) => {
  const hasTarget = quest.required && quest.required > 0;
  const isComplete = hasTarget ? quest.current >= (quest.required || 1) : quest.completed;

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  // Check deadline (Time)
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const isTimeExpired = !isComplete && quest.deadline && currentTime > quest.deadline && (!quest.dueDate || quest.dueDate === todayStr);
  
  // Check Due Date
  const isOverdue = !isComplete && quest.dueDate && quest.dueDate < todayStr;
  const isDueToday = quest.dueDate === todayStr;

  const isExpired = isTimeExpired || isOverdue;

  return (
    <div className={`relative p-5 mb-4 transition-all duration-300 rounded-lg overflow-hidden border group
      ${isComplete 
        ? 'bg-blue-950/20 border-blue-500/20 opacity-70' 
        : 'bg-gradient-to-r from-[#0F172A] to-[#1e293b]/90 border-blue-500/30 shadow-[0_4px_20px_rgba(0,0,0,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.15)] hover:border-blue-400/50'
      }
      ${isExpired ? 'border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : ''}
    `}>
      <div className={`absolute top-0 left-0 w-1 h-full transition-all duration-300 ${isExpired ? 'bg-red-500' : 'bg-gradient-to-b from-blue-400 to-blue-600'}`}></div>
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors"></div>

      <div className="flex justify-between items-start mb-3 relative z-10">
        <div className="flex items-center gap-4 overflow-hidden">
            <button 
                onClick={() => onToggle(quest.id)}
                className={`w-7 h-7 border-2 transition-all duration-300 flex items-center justify-center shrink-0 rounded-sm
                    ${isComplete 
                        ? 'bg-blue-600 border-blue-600 shadow-[0_0_15px_#2563eb] rotate-0 scale-110' 
                        : 'border-blue-400/50 hover:border-blue-400 bg-transparent rotate-45 group-hover:rotate-0'
                    }
                    ${!hasTarget && !isComplete ? 'rounded-sm' : ''} 
                `}
                style={{ transform: isComplete ? 'rotate(0deg)' : undefined }}
            >
                <div style={{ transform: isComplete ? 'rotate(0deg)' : 'rotate(-45deg)' }} className="transition-transform duration-300">
                     {isComplete && <Check className="w-4 h-4 text-white" />}
                </div>
            </button>
            <div className="min-w-0 flex-1">
                <h3 className={`font-system text-base font-bold tracking-wide break-words transition-colors truncate ${isComplete ? 'text-blue-400/50 line-through' : 'text-white text-gradient'}`}>
                    {quest.title}
                </h3>
                <div className="flex flex-wrap gap-2 mt-1.5">
                   <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded border ${
                       isComplete 
                       ? 'bg-green-900/20 border-green-500/30 text-green-400' 
                       : 'bg-blue-900/20 border-blue-500/30 text-blue-300'
                   }`}>
                      {isComplete ? 'COMPLETE' : 'INCOMPLETE'}
                   </span>
                   
                   {/* Time Deadline */}
                   {quest.deadline && (
                     <span className={`text-[10px] flex items-center gap-1 font-mono border px-1.5 rounded ${isExpired ? 'text-red-400 border-red-900/50 bg-red-900/10 font-bold animate-pulse' : 'text-gray-400 border-gray-800 bg-black/20'}`}>
                        {isExpired ? <AlertCircle className="w-3 h-3"/> : <Clock className="w-3 h-3" />}
                        {quest.deadline}
                     </span>
                   )}

                   {/* Date Deadline */}
                   {quest.dueDate && (
                     <span className={`text-[10px] flex items-center gap-1 font-mono border px-1.5 rounded ${isOverdue ? 'text-red-400 border-red-900/50 bg-red-900/10' : isDueToday ? 'text-blue-300 border-blue-500/30 bg-blue-900/20' : 'text-gray-500 border-gray-800'}`}>
                        <Calendar className="w-3 h-3"/>
                        {isDueToday ? 'TODAY' : quest.dueDate}
                     </span>
                   )}
                </div>
            </div>
        </div>
        
        {hasTarget && (
            <div className="text-right shrink-0 ml-2">
                <span className={`font-system text-xl font-bold ${isComplete ? 'text-green-400' : 'text-blue-400 system-glow'}`}>
                    {quest.current}
                </span>
                <span className="text-xs text-gray-500 ml-1 font-mono">/ {quest.required}</span>
            </div>
        )}
      </div>

      {hasTarget && (
          <div className="w-full h-1.5 bg-gray-900/80 mt-3 rounded-full overflow-hidden border border-white/5 relative">
            <div 
                className={`h-full transition-all duration-700 ease-out relative ${isExpired ? 'bg-red-500' : 'bg-gradient-to-r from-blue-600 to-blue-400'}`}
                style={{ width: `${Math.min((quest.current / (quest.required || 1)) * 100, 100)}%` }}
            >
                <div className="absolute top-0 right-0 h-full w-2 bg-white/60 blur-[3px]"></div>
            </div>
          </div>
      )}

      {hasTarget && (
          <div className="flex justify-end gap-3 mt-4 relative z-10">
             <button 
                onClick={() => onUpdate(quest.id, -1)}
                disabled={isComplete || quest.current <= 0}
                className="p-1.5 rounded-full border border-gray-600 text-gray-400 hover:bg-white/5 disabled:opacity-20 transition-all hover:border-gray-400"
             >
                <Minus className="w-4 h-4" />
             </button>
             <button 
                onClick={() => onUpdate(quest.id, 1)}
                disabled={isComplete}
                className="p-1.5 rounded-full bg-blue-600 border border-blue-400 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:scale-110 disabled:opacity-20 transition-all active:scale-95 hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]"
             >
                <Plus className="w-4 h-4" />
             </button>
             <button 
                 onClick={() => onUpdate(quest.id, 10)}
                 disabled={isComplete}
                 className="px-3 py-1 bg-blue-900/20 border border-blue-500/30 text-xs font-mono text-blue-300 hover:bg-blue-500/30 hover:border-blue-400 rounded disabled:opacity-20 transition-all"
             >
                +10
             </button>
          </div>
      )}
    </div>
  );
};
