
import React, { useState, useEffect } from 'react';
import { AppView, Bill, Reminder, BankAccount } from './types.ts';
import Dashboard from './components/Dashboard.tsx';
import Navigation from './components/Navigation.tsx';
import VoiceInterface from './components/VoiceInterface.tsx';
import BillManager from './components/BillManager.tsx';
import DoctorFinder from './components/DoctorFinder.tsx';
import ResumeGenerator from './components/ResumeGenerator.tsx';
import EmotionSupport from './components/EmotionSupport.tsx';
import GeneralChat from './components/GeneralChat.tsx';
import LocationTracker from './components/LocationTracker.tsx';
import { Mic, Sparkles, Activity } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [showSplash, setShowSplash] = useState(true);
  
  const [bills, setBills] = useState<Bill[]>(() => {
    try {
      const saved = localStorage.getItem('life_ai_bills');
      return saved ? JSON.parse(saved) : [
        { id: '1', name: 'Electricity Bill', amount: 1450, dueDate: '2024-05-20', status: 'pending' },
        { id: '2', name: 'Wi-Fi Recharge', amount: 799, dueDate: '2024-05-25', status: 'pending' }
      ];
    } catch(e) { return []; }
  });

  const [accounts, setAccounts] = useState<BankAccount[]>(() => {
    try {
      const saved = localStorage.getItem('life_ai_accounts');
      return saved ? JSON.parse(saved) : [
        { id: 'acc_1', bankName: 'SBI Bank', accountNumber: '**** 4582', balance: 25400, type: 'Savings', vpa: 'user@okaxis' }
      ];
    } catch(e) { return []; }
  });

  const [reminders, setReminders] = useState<Reminder[]>(() => {
    try {
      const saved = localStorage.getItem('life_ai_reminders');
      return saved ? JSON.parse(saved) : [
        { id: '1', title: 'Medicine (After Lunch)', time: '14:00' },
        { id: '2', title: 'Grocery Shopping', time: '18:30' }
      ];
    } catch(e) { return []; }
  });

  useEffect(() => {
    localStorage.setItem('life_ai_bills', JSON.stringify(bills));
    localStorage.setItem('life_ai_accounts', JSON.stringify(accounts));
    localStorage.setItem('life_ai_reminders', JSON.stringify(reminders));
  }, [bills, accounts, reminders]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const handlePay = (billId: string, accountId: string) => {
    const bill = bills.find(b => b.id === billId);
    if (!bill) return;
    setBills(prev => prev.map(b => b.id === billId ? { ...b, status: 'paid' } : b));
    setAccounts(prev => prev.map(acc => 
      acc.id === accountId ? { ...acc, balance: acc.balance - bill.amount } : acc
    ));
  };

  const handleAddAccount = (newAcc: Omit<BankAccount, 'id' | 'balance'>) => {
    const account: BankAccount = {
      ...newAcc,
      id: `acc_${Date.now()}`,
      balance: Math.floor(Math.random() * 50000) + 5000
    };
    setAccounts(prev => [...prev, account]);
  };

  const handleDeleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const handleAddBill = (newBill: Omit<Bill, 'id' | 'status'>) => {
    const bill: Bill = {
      ...newBill,
      id: `bill_${Date.now()}`,
      status: 'pending'
    };
    setBills(prev => [bill, ...prev]);
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#0f172a] text-white z-[100]">
        <div className="relative">
          <div className="w-24 h-24 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-3xl flex items-center justify-center shadow-2xl animate-bounce">
            <span className="text-4xl font-black">L</span>
          </div>
          <Sparkles className="absolute -top-4 -right-4 text-blue-400 animate-pulse" size={32} />
        </div>
        <h1 className="mt-8 text-4xl font-black tracking-tighter">LIFE AI</h1>
        <p className="mt-2 text-blue-300 font-medium tracking-widest uppercase text-xs">The Universal OS</p>
        <div className="mt-12 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite]"></div>
        </div>
        <style>{`
          @keyframes loading {
            0% { width: 0%; transform: translateX(-100%); }
            50% { width: 100%; transform: translateX(0%); }
            100% { width: 0%; transform: translateX(100%); }
          }
        `}</style>
      </div>
    );
  }

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD: return <Dashboard bills={bills} reminders={reminders} onNavigate={setCurrentView} />;
      case AppView.VOICE: return <VoiceInterface onNavigate={setCurrentView} />;
      case AppView.BILLS: return <BillManager bills={bills} accounts={accounts} onPay={handlePay} onAddAccount={handleAddAccount} onAddBill={handleAddBill} onDeleteAccount={handleDeleteAccount} />;
      case AppView.DOCTORS: return <DoctorFinder />;
      case AppView.RESUME: return <ResumeGenerator />;
      case AppView.EMOTION: return <EmotionSupport />;
      case AppView.CHAT: return <GeneralChat />;
      case AppView.LOCATION: return <LocationTracker />;
      default: return <Dashboard bills={bills} reminders={reminders} onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-lg mx-auto bg-[#0f172a] relative overflow-hidden text-white transition-all duration-500">
      <header className="px-6 py-5 flex items-center justify-between sticky top-0 z-[60] backdrop-blur-2xl border-b border-white/5 bg-[#0f172a]/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg border border-white/10">L</div>
          <div>
            <h1 className="text-xl font-black tracking-tight leading-none">LIFE AI</h1>
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-[0.2em]">v2.1 Stable</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/10 rounded-full border border-green-500/20">
              <Activity size={12} className="text-green-500 animate-pulse" />
              <span className="text-[9px] font-black text-green-400 uppercase tracking-widest">Live</span>
           </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-32 px-6 pt-6 relative">
        {renderView()}
      </main>

      <Navigation currentView={currentView} onNavigate={setCurrentView} />
      
      {currentView !== AppView.VOICE && (
        <button 
          onClick={() => setCurrentView(AppView.VOICE)}
          className="fixed bottom-28 right-6 w-16 h-16 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-full shadow-2xl flex items-center justify-center text-white z-[70] hover:scale-110 active:scale-95 transition-transform"
        >
          <Mic size={30} />
        </button>
      )}
    </div>
  );
};

export default App;
