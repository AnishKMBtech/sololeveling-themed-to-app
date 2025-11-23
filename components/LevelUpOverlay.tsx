import React, { useEffect, useState } from 'react';

interface LevelUpProps {
  newLevel: number;
  onClose: () => void;
}

export const LevelUpOverlay: React.FC<LevelUpProps> = ({ newLevel, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
        onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/95 transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
        
        {/* Particle Effects Background (Simulated) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
             <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-500/20 rounded-full blur-[50px] animate-pulse"></div>
             <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-purple-500/20 rounded-full blur-[60px] animate-pulse delay-700"></div>
        </div>

        <div className="relative text-center w-full px-4 z-10">
            <h1 className="text-7xl md:text-8xl font-system font-black text-transparent bg-clip-text bg-gradient-to-t from-blue-600 via-blue-400 to-white animate-bounce tracking-widest system-glow drop-shadow-2xl mx-auto">
                LEVEL UP!
            </h1>
            
            <div className="mt-12 flex flex-col items-center">
                <div className="text-2xl font-mono text-blue-400 mb-2 uppercase tracking-[0.5em]">Current Level</div>
                <div className="relative">
                    <div className="text-8xl font-black text-white font-system system-glow">{newLevel}</div>
                    <div className="absolute -inset-4 bg-blue-500/20 blur-xl -z-10 rounded-full"></div>
                </div>
            </div>
            
            <div className="mt-8 text-sm text-gray-400 animate-pulse font-mono border-t border-b border-gray-800 py-2 inline-block px-8 bg-black/50">
                ALL STATS RESTORED
            </div>
        </div>
    </div>
  );
};