
import React, { useState } from 'react';
import { Bell } from 'lucide-react';

interface OnboardingProps {
  onComplete: (name: string, job: string) => void;
}

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [job, setJob] = useState('None');
  const [permGranted, setPermGranted] = useState(false);

  const requestNotification = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setPermGranted(true);
      }
    } else {
        setPermGranted(true);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#020617] z-50 flex items-center justify-center p-6 pt-safe-top pb-safe-bottom overflow-y-auto">
      
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none"></div>
      <div className="absolute inset-0 bg-radial-gradient from-blue-900/20 to-black/80 pointer-events-none"></div>

      <div className="w-full max-w-md glass-panel-heavy border border-blue-500/30 p-8 shadow-[0_0_50px_rgba(59,130,246,0.2)] animate-in fade-in zoom-in duration-500 rounded-xl relative overflow-hidden">
        
        {/* Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent"></div>
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-500/20 blur-[40px] rounded-full"></div>

        <div className="text-center mb-8 relative z-10">
            <h1 className="text-3xl font-system font-black text-white tracking-tighter mb-2 system-glow">SYSTEM BOOT</h1>
            <div className="w-full h-px bg-blue-900 relative mt-4">
                <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-2 h-2 bg-blue-500 rotate-45 shadow-[0_0_10px_#3b82f6]"></div>
            </div>
            <p className="text-blue-400/70 font-mono text-xs mt-2 tracking-[0.3em]">PLAYER REGISTRATION</p>
        </div>

        {step === 1 && (
            <div className="space-y-6 relative z-10">
                <div className="space-y-2">
                    <label className="block text-xs text-blue-300 uppercase tracking-widest font-bold">Enter Name</label>
                    <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="glass-input w-full p-4 text-white font-system text-xl text-center uppercase rounded-lg border-blue-500/30 focus:border-blue-400 focus:shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                        placeholder="PLAYER NAME"
                        autoFocus
                    />
                </div>
                
                <div className="space-y-2">
                     <label className="block text-xs text-gray-400 uppercase tracking-widest font-bold">Select Class</label>
                     <select 
                        value={job}
                        onChange={(e) => setJob(e.target.value)}
                        className="glass-input w-full p-3 text-gray-300 font-mono text-center text-sm rounded-lg appearance-none"
                     >
                        <option value="None">None (Civilian)</option>
                        <option value="Fighter">Fighter</option>
                        <option value="Mage">Mage</option>
                        <option value="Assassin">Assassin</option>
                        <option value="Healer">Healer</option>
                        <option value="Necromancer">Necromancer</option>
                        <option value="Shadow Monarch">Shadow Monarch</option>
                     </select>
                </div>

                <button 
                    onClick={() => name.trim() && setStep(2)}
                    disabled={!name.trim()}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold font-system tracking-[0.2em] shadow-[0_0_15px_rgba(37,99,235,0.4)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)] transition-all rounded border border-blue-400 disabled:opacity-50 disabled:grayscale"
                >
                    INITIALIZE
                </button>
            </div>
        )}

        {step === 2 && (
            <div className="text-center space-y-6 relative z-10">
                 <div className="flex justify-center mb-4">
                    <div className="w-20 h-20 bg-blue-900/20 rounded-full flex items-center justify-center border border-blue-500 animate-pulse shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                        <Bell className="w-8 h-8 text-blue-400" />
                    </div>
                 </div>
                 
                 <div className="glass-panel p-4 rounded border-l-2 border-l-blue-500 text-left">
                     <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2">Permission Required</h2>
                     <p className="text-gray-400 text-xs leading-relaxed font-mono">
                        The System requires access to your device's notification protocol to issue Daily Quest alerts. 
                        <br/><br/>
                        <span className="text-red-400">WARNING: Turning off alerts may lead to Penalty Zone enforcement.</span>
                     </p>
                 </div>
                 
                 <button 
                    onClick={requestNotification}
                    className={`w-full py-3 border border-blue-500 text-blue-400 font-mono text-xs tracking-wider hover:bg-blue-900/20 transition-all rounded ${permGranted ? 'bg-blue-900/50 border-blue-400 text-white shadow-lg' : ''}`}
                 >
                    {permGranted ? 'ACCESS GRANTED' : 'GRANT PERMISSION'}
                 </button>

                 <button 
                    onClick={() => onComplete(name, job)}
                    className="w-full py-4 bg-white text-black font-bold font-system tracking-[0.3em] hover:bg-gray-200 transition-all rounded shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                 >
                    AWAKEN
                </button>
            </div>
        )}
      </div>
    </div>
  );
};
