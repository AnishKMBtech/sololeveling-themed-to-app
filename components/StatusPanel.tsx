
import React, { useState } from 'react';
import { PlayerStats } from '../types';
import { User, Briefcase, Crown, Save, Edit2, Shield } from 'lucide-react';

interface StatusPanelProps {
  stats: PlayerStats;
  setStats: React.Dispatch<React.SetStateAction<PlayerStats>>;
}

export const StatusPanel: React.FC<StatusPanelProps> = ({ stats, setStats }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
      name: stats.name,
      job: stats.job,
      title: stats.title
  });

  const handleSave = () => {
      setStats(prev => ({
          ...prev,
          name: editForm.name,
          job: editForm.job,
          title: editForm.title
      }));
      setIsEditing(false);
  };

  const handleEditToggle = () => {
      if (isEditing) {
          handleSave();
      } else {
          // Sync state before editing
          setEditForm({
              name: stats.name,
              job: stats.job,
              title: stats.title
          });
          setIsEditing(true);
      }
  };

  return (
    <div className="animate-in fade-in duration-500 pb-20">
       <div className="mb-8 text-center relative">
            <h2 className="text-3xl font-system font-black text-white mb-1 tracking-tighter uppercase system-glow">
                HUNTER ID
            </h2>
            <div className="text-blue-500 font-mono text-[10px] tracking-[0.4em] uppercase opacity-80">
                Official Registry
            </div>
        </div>

      <div className="holo-card p-0 rounded-2xl relative overflow-hidden group transition-all duration-300">
        
        <div className="h-24 bg-gradient-to-r from-blue-900/40 via-blue-800/20 to-transparent relative border-b border-blue-500/30">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            <div className="absolute bottom-3 left-4 flex items-end gap-3">
                 <div className="w-16 h-16 rounded-xl border-2 border-blue-400 bg-black/60 shadow-[0_0_20px_rgba(59,130,246,0.3)] flex items-center justify-center backdrop-blur-sm z-10">
                    <User className="w-8 h-8 text-blue-200" />
                 </div>
                 <div className="mb-1">
                     <div className="text-[10px] text-blue-300 font-mono">RANKING EVALUATION</div>
                     <div className="text-xl font-system font-bold text-white tracking-wider">E-RANK</div>
                 </div>
            </div>
            
            <button 
                onClick={handleEditToggle}
                className="absolute top-4 right-4 p-2 rounded-full glass-input hover:bg-blue-500/20 text-blue-300 hover:text-white transition-all shadow-lg z-20"
            >
                {isEditing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
            </button>
        </div>

        <div className="p-6 pt-4 space-y-6 relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10"></div>

            <div className="relative">
                <label className="flex items-center gap-2 text-[10px] text-blue-400 uppercase tracking-widest mb-1 font-bold pl-1">
                    <User className="w-3 h-3" /> Name
                </label>
                {isEditing ? (
                    <input 
                        type="text" 
                        value={editForm.name}
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        className="w-full glass-input p-3 rounded-lg font-system text-lg tracking-widest text-white uppercase outline-none"
                    />
                ) : (
                    <div className="w-full p-3 rounded-lg border border-transparent bg-gradient-to-r from-blue-900/10 to-transparent font-system text-xl text-white tracking-widest uppercase shadow-sm truncate">
                        {stats.name}
                    </div>
                )}
            </div>

            <div className="relative">
                <label className="flex items-center gap-2 text-[10px] text-purple-400 uppercase tracking-widest mb-1 font-bold pl-1">
                    <Briefcase className="w-3 h-3" /> Class
                </label>
                {isEditing ? (
                    <select 
                        value={editForm.job}
                        onChange={(e) => setEditForm({...editForm, job: e.target.value})}
                        className="w-full glass-input p-3 rounded-lg font-mono text-white outline-none appearance-none"
                    >
                        <option value="None">None</option>
                        <option value="Fighter">Fighter</option>
                        <option value="Mage">Mage</option>
                        <option value="Assassin">Assassin</option>
                        <option value="Healer">Healer</option>
                        <option value="Necromancer">Necromancer</option>
                        <option value="Shadow Monarch">Shadow Monarch</option>
                    </select>
                ) : (
                    <div className="w-full p-3 rounded-lg border border-transparent bg-gradient-to-r from-purple-900/10 to-transparent font-mono text-lg text-purple-200 tracking-wider truncate">
                        {stats.job}
                    </div>
                )}
            </div>

             <div className="relative">
                <label className="flex items-center gap-2 text-[10px] text-yellow-500 uppercase tracking-widest mb-1 font-bold pl-1">
                    <Crown className="w-3 h-3" /> Title
                </label>
                {isEditing ? (
                    <input 
                        type="text" 
                        value={editForm.title}
                        onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                        className="w-full glass-input p-3 rounded-lg font-cinzel text-yellow-100 outline-none border-yellow-500/30 focus:border-yellow-500/80"
                    />
                ) : (
                    <div className="w-full p-3 rounded-lg border border-transparent bg-gradient-to-r from-yellow-900/10 to-transparent font-cinzel text-lg text-yellow-400 font-bold tracking-wide truncate">
                        {stats.title}
                    </div>
                )}
            </div>
        </div>

        <div className="bg-black/40 p-4 border-t border-blue-900/30 flex justify-between items-center backdrop-blur-md">
            <div className="flex items-center gap-2 text-gray-500">
                <Shield className="w-3 h-3" />
                <span className="text-[10px] font-mono tracking-widest">ID: {Math.random().toString(36).substr(2, 6).toUpperCase()}</span>
            </div>
            <div className="text-[10px] text-blue-500 font-mono animate-pulse">
                STATUS: ACTIVE
            </div>
        </div>
      </div>
    </div>
  );
};
