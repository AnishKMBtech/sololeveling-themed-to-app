
import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Settings, Key, Bot, Trash2, X } from 'lucide-react';
import { ChatMessage, AISettings, PlayerStats } from '../types';

interface IgirisProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  settings: AISettings;
  setSettings: React.Dispatch<React.SetStateAction<AISettings>>;
  playerStats: PlayerStats;
}

// Default models
const DEFAULT_MODELS = [
  "x-ai/grok-4.1-fast:free",
  "meituan/longcat-flash-chat:free"
];

export const IgirisInterface: React.FC<IgirisProps> = ({ 
  chatHistory, 
  setChatHistory, 
  settings, 
  setSettings,
  playerStats
}) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // Settings Inputs
  const [newKey, setNewKey] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  // Speech Recognition Only (No TTS)
  const handleMicClick = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition not supported.");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };

    recognition.start();
  };

  // API Call Logic
  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;
    if (settings.apiKeys.length === 0) {
      alert("IGIRIS: I require an API Key to function, My Liege.");
      setShowSettings(true);
      return;
    }

    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: Date.now() };
    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);
    setInput('');
    setIsLoading(true);

    try {
      // 1. Cluster & Random Key Selection
      const randomKey = settings.apiKeys[Math.floor(Math.random() * settings.apiKeys.length)];

      // 2. Prepare Context
      const systemPrompt: ChatMessage = {
        role: 'system',
        content: `You are IGIRIS, a loyal shadow commander serving ${playerStats.name}. 
        Current Player Stats: Level ${playerStats.level}, Job: ${playerStats.job}, Title: ${playerStats.title}.
        Speak formally, loyally, and concisely.
        Your goal is to assist the player in their daily quests and growth.`,
        timestamp: Date.now()
      };
      
      const payloadMessages = [
        systemPrompt,
        ...updatedHistory.slice(-10) // Keep context window reasonable
      ].map(m => ({ role: m.role, content: m.content }));

      // 3. Fetch OpenRouter
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${randomKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.href, 
          "X-Title": "Status Open"
        },
        body: JSON.stringify({
          model: settings.model || DEFAULT_MODELS[0],
          messages: payloadMessages
        })
      });

      if (!response.ok) throw new Error("Connection severed.");

      const data = await response.json();
      const aiContent = data.choices?.[0]?.message?.content || "I apologize, My Liege. I could not interpret the void.";

      const aiMsg: ChatMessage = { role: 'assistant', content: aiContent, timestamp: Date.now() };
      setChatHistory(prev => [...prev, aiMsg]);

    } catch (error) {
      const errorMsg: ChatMessage = { role: 'assistant', content: "My Liege, I cannot connect to the network. Please check your keys.", timestamp: Date.now() };
      setChatHistory(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const addKey = () => {
    if (newKey.trim()) {
      setSettings(prev => ({ ...prev, apiKeys: [...prev.apiKeys, newKey.trim()] }));
      setNewKey('');
    }
  };

  const removeKey = (index: number) => {
    setSettings(prev => ({
      ...prev,
      apiKeys: prev.apiKeys.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="h-full flex flex-col relative animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-red-900/50 pb-2 shrink-0">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-900/20 rounded-full border border-red-500 flex items-center justify-center animate-pulse">
                <Bot className="w-5 h-5 text-red-500" />
            </div>
            <div>
                <h2 className="text-xl font-system font-bold text-red-500 tracking-widest">IGIRIS</h2>
                <div className="text-[9px] text-red-400/50 uppercase tracking-[0.2em]">Shadow Commander</div>
            </div>
        </div>
        <button onClick={() => setShowSettings(!showSettings)} className="p-2 text-red-500 hover:text-white transition-colors">
            <Settings className="w-5 h-5 animate-[spin_10s_linear_infinite]" />
        </button>
      </div>

      {/* Chat Area - Scrollable */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 scrollbar-thin scrollbar-thumb-red-900 min-h-0">
        {chatHistory.length === 0 && (
            <div className="text-center text-red-900/50 mt-10 text-sm font-mono">
                <p>AWAITING COMMANDS, MY LIEGE.</p>
            </div>
        )}
        {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div 
                    className={`max-w-[80%] p-3 rounded-lg text-sm border ${
                        msg.role === 'user' 
                        ? 'bg-blue-900/20 border-blue-500 text-blue-100' 
                        : 'bg-red-950/40 border-red-800 text-red-100 shadow-[0_0_15px_rgba(153,27,27,0.2)]'
                    }`}
                >
                    {msg.content}
                </div>
            </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                 <div className="bg-red-950/40 border border-red-800 p-3 rounded-lg flex gap-1">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce delay-200"></div>
                 </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Fixed at bottom of container */}
      <div className="bg-black/50 border border-red-900/30 p-2 rounded-lg flex gap-2 items-center shrink-0">
        <button 
            onClick={handleMicClick}
            className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-600 text-white animate-pulse' : 'text-gray-400 hover:text-red-400'}`}
        >
            <Mic className="w-5 h-5" />
        </button>
        <input 
            type="text" 
            className="flex-1 bg-transparent border-none outline-none text-white font-mono text-sm placeholder-red-900/50"
            placeholder="Command your shadow..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button 
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            className="p-2 text-red-500 disabled:opacity-30 hover:text-red-400"
        >
            <Send className="w-5 h-5" />
        </button>
      </div>

      {/* Settings Modal Overlay */}
      {showSettings && (
        <div className="absolute inset-0 bg-black/95 z-50 p-4 flex flex-col animate-in slide-in-from-bottom-10">
            <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-2">
                <h3 className="text-white font-system font-bold">IGIRIS SETTINGS</h3>
                <button onClick={() => setShowSettings(false)}><X className="text-gray-400" /></button>
            </div>

            <div className="space-y-6 overflow-y-auto">
                <div>
                    <label className="text-xs text-gray-500 uppercase block mb-2">Model Strategy</label>
                    <select 
                        value={settings.model} 
                        onChange={(e) => setSettings({...settings, model: e.target.value})}
                        className="w-full bg-[#1e293b] text-white border border-gray-700 p-2 rounded text-sm"
                    >
                        {DEFAULT_MODELS.map(m => (
                            <option key={m} value={m}>{m}</option>
                        ))}
                    </select>
                </div>

                {/* API Keys */}
                <div>
                     <label className="text-xs text-gray-500 uppercase block mb-2">API Key Cluster (OpenRouter)</label>
                     <div className="flex gap-2 mb-2">
                        <input 
                            type="password" 
                            value={newKey}
                            onChange={(e) => setNewKey(e.target.value)}
                            placeholder="sk-or-..."
                            className="flex-1 bg-[#1e293b] text-white border border-gray-700 p-2 rounded text-sm"
                        />
                        <button onClick={addKey} className="bg-blue-600 px-3 rounded text-white"><Key className="w-4 h-4" /></button>
                     </div>
                     
                     <div className="space-y-2">
                        {settings.apiKeys.map((k, i) => (
                            <div key={i} className="flex justify-between items-center bg-gray-900 p-2 rounded border border-gray-800">
                                <span className="text-xs text-gray-400 font-mono">
                                    {k.substring(0, 8)}...{k.substring(k.length - 4)}
                                </span>
                                <button onClick={() => removeKey(i)} className="text-red-500 hover:text-red-400">
                                    <Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                     </div>
                </div>
                
                <div className="text-[10px] text-gray-600 mt-4 leading-relaxed">
                    Voice modules (TTS) have been disabled for system stability.
                </div>
            </div>
        </div>
      )}
    </div>
  );
};