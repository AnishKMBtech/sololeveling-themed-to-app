import React from 'react';
import { Bell, AlertTriangle } from 'lucide-react';

interface IntroAlertProps {
  onAccept: () => void;
}

export const IntroAlert: React.FC<IntroAlertProps> = ({ onAccept }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/90 backdrop-blur-lg pt-safe-top pb-safe-bottom animate-in fade-in duration-300">
      
      {/* Container with max height and margin to ensure it fits nicely below status bars */}
      <div className="w-full max-w-md mx-4 mt-8 flex flex-col max-h-[85dvh] relative overflow-hidden rounded-xl border border-blue-500/50 shadow-[0_0_50px_rgba(59,130,246,0.3)] bg-[#020617] animate-in slide-in-from-top-10 duration-500">
        
        {/* Animated Background Elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse z-20"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none"></div>
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-blue-600/20 rounded-full blur-[50px]"></div>

        {/* Header - Fixed */}
        <div className="bg-gradient-to-r from-blue-950/80 to-[#020617] p-4 border-b border-blue-500/30 flex items-center justify-between shrink-0 relative z-10">
            <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-blue-400 animate-[pulse_2s_infinite]" />
                <span className="text-blue-400 font-system tracking-[0.2em] font-bold text-xs glow-text">SYSTEM NOTIFICATION</span>
            </div>
            <div className="flex gap-1.5">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full shadow-[0_0_5px_#60a5fa]"></div>
                <div className="w-1.5 h-1.5 bg-blue-400/50 rounded-full"></div>
            </div>
        </div>

        {/* Content - Scrollable */}
        <div className="p-8 flex flex-col items-center text-center overflow-y-auto custom-scrollbar relative z-10 bg-gradient-to-b from-transparent to-blue-900/10">
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-blue-500 blur-[20px] opacity-20 rounded-full"></div>
                <AlertTriangle className="w-16 h-16 text-blue-500 relative z-10 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
            </div>
            
            <h2 className="text-3xl font-system font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-blue-300 mb-2 tracking-widest uppercase system-glow">
                QUEST ARRIVED
            </h2>
            
            <div className="w-24 h-0.5 bg-blue-500/50 my-4"></div>
            
            <div className="glass-input p-5 rounded-lg w-full mb-6 border-l-2 border-l-blue-500 text-left">
                <p className="text-gray-300 text-sm leading-relaxed font-mono">
                    <span className="text-blue-400 font-bold">[Player]</span>, a new daily quest is available. 
                    <br/><br/>
                    Complete the directives to avoid the <span className="text-red-400">Penalty Zone</span>.
                </p>
            </div>

            <p className="text-red-400 text-[10px] font-bold tracking-[0.2em] border border-red-500/30 bg-red-950/30 px-4 py-2 rounded mb-8 animate-pulse shadow-[0_0_10px_rgba(220,38,38,0.2)]">
                 WARNING: FAILURE WILL RESULT IN PENALTY
            </p>

            <button 
                onClick={onAccept}
                className="w-full group relative px-8 py-4 bg-blue-600/10 border border-blue-400 text-blue-400 font-system font-bold tracking-[0.2em] hover:text-white transition-all duration-300 overflow-hidden shadow-[0_0_20px_rgba(59,130,246,0.2)] hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] active:scale-95"
            >
                <span className="relative z-10 text-lg">ACCEPT</span>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-400 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300 ease-out"></div>
            </button>
        </div>
      </div>
    </div>
  );
};