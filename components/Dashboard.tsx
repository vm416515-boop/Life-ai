
import React, { useState, useEffect } from 'react';
import { AppView, Bill, Reminder } from '../types';
import { Bell, Calendar, ChevronRight, TrendingUp, Stethoscope, Heart, Zap, ShieldCheck, Search, Sparkles, MapPin, Database, Cloud, Newspaper, Loader2, Globe, RefreshCcw, Wifi, BatteryMedium, Cpu } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface DashboardProps {
  bills: Bill[];
  reminders: Reminder[];
  onNavigate: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ bills, reminders, onNavigate }) => {
  const [briefing, setBriefing] = useState<string | null>(null);
  const [isBriefingLoading, setIsBriefingLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  
  const pendingBills = bills.filter(b => b.status === 'pending');

  const fetchLiveBriefing = async () => {
    setIsBriefingLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Provide a sharp 2-line briefing for right now: Weather status and one top trending headline for India. Use a premium Hinglish professional tone.",
        config: {
          tools: [{ googleSearch: {} }]
        }
      });
      setBriefing(response.text || "Neural connection established. All systems nominal.");
    } catch (err) {
      setBriefing("Secure node active. Local intelligence protocols initialized.");
    } finally {
      setIsBriefingLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveBriefing();
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="space-y-8 pb-10">
      {/* System Status Bar */}
      <div className="flex items-center justify-between px-2 mb-2">
         <div className="flex items-center gap-2">
            <span className="text-xs font-black tracking-widest text-white">{currentTime}</span>
         </div>
         <div className="flex items-center gap-3 text-white/40">
            <Wifi size={14} className="text-blue-400" />
            <BatteryMedium size={14} />
         </div>
      </div>

      {/* Dynamic Greeting */}
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
        <div className="relative bg-[#1e293b] rounded-[2.5rem] p-8 border border-white/10 shadow-2xl overflow-hidden">
            <div className="absolute -top-10 -right-10 opacity-5">
                <Globe size={200} className="text-blue-400" />
            </div>
            
            <div className="flex justify-between items-start">
               <div>
                  <h2 className="text-3xl font-black text-white leading-tight">System Online.</h2>
                  <p className="text-blue-400 font-black uppercase text-[10px] tracking-[0.3em] mt-1">Universal Node Deployment</p>
               </div>
               <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center text-blue-400">
                  <Cpu size={24} className="animate-spin-slow" />
               </div>
            </div>
            
            {/* Live Briefing Section */}
            <div className="mt-8 p-5 bg-white/5 rounded-3xl border border-white/5 relative overflow-hidden">
               <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <Cloud size={14} className="text-blue-400" />
                    <span className="text-[10px] text-blue-400 font-black uppercase tracking-widest">Neural Briefing</span>
                  </div>
                  <button 
                    onClick={fetchLiveBriefing}
                    className={`p-2 hover:bg-white/10 rounded-xl transition-all ${isBriefingLoading ? 'animate-spin opacity-50' : ''}`}
                  >
                    <RefreshCcw size={12} className="text-white/40" />
                  </button>
               </div>
               
               {isBriefingLoading ? (
                 <div className="space-y-2">
                   <div className="h-3 w-full bg-white/5 rounded-full shimmer"></div>
                   <div className="h-3 w-2/3 bg-white/5 rounded-full shimmer"></div>
                 </div>
               ) : (
                 <p className="text-sm text-blue-100/70 font-medium leading-relaxed italic">
                    {briefing || "Searching for live signals..."}
                 </p>
               )}
            </div>
            
            <div className="mt-6 flex gap-3">
                <div className="flex-1 glass p-4 rounded-2xl border-white/5 flex flex-col items-center gap-1">
                    <Database size={14} className="text-green-400" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Persistence On</span>
                </div>
                <div className="flex-1 glass p-4 rounded-2xl border-white/5 flex flex-col items-center gap-1">
                    <ShieldCheck size={14} className="text-blue-400" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Secure Sync</span>
                </div>
            </div>
        </div>
      </div>

      {/* AI Explorer - SEARCH GROUNDING */}
      <section>
        <button 
          onClick={() => onNavigate(AppView.CHAT)}
          className="w-full relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 to-blue-500 rounded-[2rem] blur opacity-30 group-hover:opacity-100 transition duration-500"></div>
          <div className="relative glass p-6 rounded-[2rem] flex items-center justify-between border border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center text-purple-400">
                <Search size={24} />
              </div>
              <div className="text-left">
                <h4 className="font-black text-white text-lg">Neural Explorer</h4>
                <p className="text-[10px] text-purple-200/60 font-black uppercase tracking-widest mt-1">Live Google Search Enabled</p>
              </div>
            </div>
            <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center">
               <Sparkles size={16} className="text-purple-400" />
            </div>
          </div>
        </button>
      </section>

      {/* Action Grid */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => onNavigate(AppView.LOCATION) as any}
          className="glass p-6 rounded-[2.5rem] flex flex-col items-start gap-4 hover:bg-white/10 transition-all border border-white/5 active:scale-95"
        >
          <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center text-blue-400">
            <MapPin size={24} />
          </div>
          <div className="text-left">
            <span className="block font-black text-lg">Spotlight</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Live Tracking</span>
          </div>
        </button>
        <button 
          onClick={() => onNavigate(AppView.DOCTORS) as any}
          className="glass p-6 rounded-[2.5rem] flex flex-col items-start gap-4 hover:bg-white/10 transition-all border border-white/5 active:scale-95"
        >
          <div className="w-12 h-12 bg-rose-500/20 rounded-2xl flex items-center justify-center text-rose-400">
            <Stethoscope size={24} />
          </div>
          <div className="text-left">
            <span className="block font-black text-lg">MediMap</span>
            <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Verified Health</span>
          </div>
        </button>
      </div>

      {/* Critical Tasks */}
      <section>
        <div className="flex items-center justify-between mb-4 px-2">
          <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-500">Asset Ledger</h3>
          <button onClick={() => onNavigate(AppView.BILLS)} className="text-blue-400 text-[10px] font-black uppercase tracking-widest flex items-center gap-1">
            History <ChevronRight size={14} />
          </button>
        </div>
        <div className="space-y-4">
          {pendingBills.length > 0 ? (
            pendingBills.slice(0, 2).map(bill => (
              <div key={bill.id} className="glass p-6 rounded-[2rem] flex items-center justify-between border border-white/5 shadow-xl">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-400">
                    <TrendingUp size={24} />
                  </div>
                  <div>
                    <h4 className="font-black text-white text-lg leading-tight">{bill.name}</h4>
                    <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-wider">Pending Action</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-black text-xl text-white">₹{bill.amount}</p>
                  <button onClick={() => onNavigate(AppView.BILLS)} className="text-[10px] bg-blue-600 text-white px-4 py-2 rounded-xl font-black uppercase tracking-widest mt-2 hover:bg-blue-500 transition-colors">Pay</button>
                </div>
              </div>
            ))
          ) : (
            <div className="glass p-10 rounded-[2.5rem] text-center border border-dashed border-white/10">
                <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-green-400">
                   <ShieldCheck size={24} />
                </div>
                <p className="text-gray-500 font-black text-xs uppercase tracking-widest">Protocols Synchronized. ✨</p>
            </div>
          )}
        </div>
      </section>
      
      <div className="text-center py-6">
         <p className="text-[10px] text-white/10 font-black uppercase tracking-[0.8em]">Production Build v2.1</p>
      </div>
      <style>{`
        .animate-spin-slow {
          animation: spin 8s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
