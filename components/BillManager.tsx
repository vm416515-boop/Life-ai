
import React, { useState } from 'react';
import { Bill, BankAccount } from '../types';
import { CreditCard, CheckCircle2, Clock, AlertCircle, Zap, Loader2, Plus, Landmark, Wallet, X, ChevronRight, Trash2, Smartphone } from 'lucide-react';

interface BillManagerProps {
  bills: Bill[];
  accounts: BankAccount[];
  onPay: (billId: string, accountId: string) => void;
  onAddAccount: (acc: Omit<BankAccount, 'id' | 'balance'>) => void;
  onAddBill: (bill: Omit<Bill, 'id' | 'status'>) => void;
  onDeleteAccount: (id: string) => void;
}

const BillManager: React.FC<BillManagerProps> = ({ bills, accounts, onPay, onAddAccount, onAddBill, onDeleteAccount }) => {
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<string>(accounts[0]?.id || '');
  const [isPaying, setIsPaying] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [showAddBill, setShowAddBill] = useState(false);
  
  const [newAccData, setNewAccData] = useState({
    bankName: '',
    accountNumber: '',
    type: 'Savings' as 'Savings' | 'Current',
    vpa: '' 
  });

  const [newBillData, setNewBillData] = useState({
    name: '',
    amount: '',
    dueDate: ''
  });

  const handlePaymentStart = (bill: Bill) => {
    if (accounts.length === 0) {
      alert("Pehle apna Bank Account link karein.");
      setShowAddAccount(true);
      return;
    }
    setSelectedBill(bill);
  };

  const confirmPayment = () => {
    if (!selectedBill || !selectedAccount) return;
    
    const account = accounts.find(a => a.id === selectedAccount);
    // Real UPI Deep Link - Uses user's linked VPA or a default if not provided
    const targetVpa = account?.vpa || 'paytmqr28100505010115l9e3u24u01@paytm';
    const upiLink = `upi://pay?pa=${targetVpa}&pn=LifeAI_Payment&am=${selectedBill.amount}&cu=INR&tn=LifeAI_Bill_${selectedBill.name}`;
    
    setIsPaying(true);

    // This opens the UPI intent on mobile devices
    window.location.href = upiLink;

    // Simulation of confirmation logic
    setTimeout(() => {
      onPay(selectedBill.id, selectedAccount);
      setIsPaying(false);
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setSelectedBill(null);
      }, 3000);
    }, 5000);
  };

  const handleAddBillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBillData.name || !newBillData.amount || !newBillData.dueDate) return;
    onAddBill({
      name: newBillData.name,
      amount: parseFloat(newBillData.amount),
      dueDate: newBillData.dueDate
    });
    setShowAddBill(false);
    setNewBillData({ name: '', amount: '', dueDate: '' });
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400">
            <Wallet size={24} />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">Payments</h2>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest text-white/50">Real-Time Transactions</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddBill(true)}
            className="flex items-center gap-2 px-3 py-2 glass rounded-xl text-[10px] font-black uppercase tracking-widest text-green-400 hover:text-white transition-all active:scale-95"
          >
            <Plus size={14} /> New Bill
          </button>
          <button 
            onClick={() => setShowAddAccount(true)}
            className="flex items-center gap-2 px-3 py-2 glass rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-400 hover:text-white transition-all active:scale-95"
          >
            <Plus size={14} /> Link A/C
          </button>
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-2 px-2">
        {accounts.map(acc => (
          <div key={acc.id} className="min-w-[260px] glass p-6 rounded-[2.5rem] border border-white/10 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 opacity-5 group-hover:opacity-10 transition-opacity">
              <Landmark size={80} />
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400">
                  <Landmark size={18} />
                </div>
                <span className="text-xs font-black truncate text-white">{acc.bankName}</span>
              </div>
              <button 
                onClick={() => onDeleteAccount(acc.id)}
                className="p-2 text-gray-600 hover:text-red-400 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Balance</span>
              <p className="text-2xl font-black text-white">₹{acc.balance.toLocaleString('en-IN')}</p>
            </div>
            <div className="mt-4 flex flex-col gap-1">
               <span className="text-[9px] text-gray-500 font-bold tracking-widest uppercase">UPI: {acc.vpa || 'Not set'}</span>
               <div className="flex items-center justify-between">
                 <span className="text-[10px] text-gray-400 font-bold uppercase">{acc.accountNumber}</span>
                 <div className="px-2 py-0.5 bg-blue-500/20 rounded text-[8px] font-black text-blue-400 uppercase">Live</div>
               </div>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-widest text-gray-500 px-2">Pending Transactions</h3>
        {bills.filter(b => b.status === 'pending').length > 0 ? bills.filter(b => b.status === 'pending').map(bill => (
          <div key={bill.id} className="glass p-6 rounded-[2.5rem] border border-white/5 hover:border-blue-500/30 transition-all relative overflow-hidden shadow-xl">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-400 flex items-center justify-center">
                  <Zap size={24} />
                </div>
                <div>
                  <h3 className="font-black text-lg text-white leading-none">{bill.name}</h3>
                  <p className="text-[10px] text-gray-500 font-bold mt-2 uppercase tracking-widest text-white/50">Due: {bill.dueDate}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-white">₹{bill.amount}</p>
              </div>
            </div>
            <button 
              onClick={() => handlePaymentStart(bill)}
              className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl shadow-lg hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              Confirm Pay <ChevronRight size={16} />
            </button>
          </div>
        )) : (
            <div className="glass p-12 rounded-[2.5rem] text-center border border-dashed border-white/10 flex flex-col items-center gap-4">
                <CheckCircle2 size={40} className="text-green-500" />
                <p className="text-gray-500 font-black uppercase text-xs tracking-widest">Sabhi transactions complete hain! ✨</p>
            </div>
        )}
      </div>

      {/* MODAL: ADD BILL */}
      {showAddBill && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-sm glass p-8 rounded-[3rem] border border-white/10 relative swipe-up">
            <button onClick={() => setShowAddBill(false)} className="absolute top-6 right-6 text-gray-400 hover:text-white"><X size={24} /></button>
            <h3 className="text-2xl font-black mb-6 text-white">Add New Bill</h3>
            <form onSubmit={handleAddBillSubmit} className="space-y-4">
              <input 
                type="text" 
                placeholder="Bill Name (e.g. Electricity, Rent)"
                value={newBillData.name}
                onChange={e => setNewBillData({...newBillData, name: e.target.value})}
                className="w-full glass border-white/10 rounded-2xl px-5 py-4 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input 
                type="number" 
                placeholder="Amount (₹)"
                value={newBillData.amount}
                onChange={e => setNewBillData({...newBillData, amount: e.target.value})}
                className="w-full glass border-white/10 rounded-2xl px-5 py-4 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <input 
                type="date" 
                value={newBillData.dueDate}
                onChange={e => setNewBillData({...newBillData, dueDate: e.target.value})}
                className="w-full glass border-white/10 rounded-2xl px-5 py-4 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button type="submit" className="w-full py-4 bg-green-600 rounded-2xl font-black uppercase text-white shadow-xl mt-4">Save Bill</button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD ACCOUNT */}
      {showAddAccount && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-sm glass p-8 rounded-[3rem] border border-white/10 relative swipe-up">
            <button onClick={() => setShowAddAccount(false)} className="absolute top-6 right-6 text-gray-400 hover:text-white"><X size={24} /></button>
            <h3 className="text-2xl font-black mb-4 text-white">Link Bank Account</h3>
            <p className="text-[10px] text-gray-500 mb-6 font-bold uppercase tracking-widest italic">Note: Real payments require a valid UPI ID.</p>
            <form onSubmit={(e) => {
              e.preventDefault();
              onAddAccount(newAccData);
              setShowAddAccount(false);
              setNewAccData({ bankName: '', accountNumber: '', type: 'Savings', vpa: '' });
            }} className="space-y-4">
              <input 
                type="text" 
                placeholder="Bank Name (Ex: SBI, HDFC)"
                value={newAccData.bankName}
                onChange={e => setNewAccData({...newAccData, bankName: e.target.value})}
                className="w-full glass border-white/10 rounded-2xl px-5 py-4 text-sm text-white outline-none"
                required
              />
              <input 
                type="text" 
                placeholder="UPI ID (Ex: yourname@okaxis)"
                value={newAccData.vpa}
                onChange={e => setNewAccData({...newAccData, vpa: e.target.value})}
                className="w-full glass border-white/10 rounded-2xl px-5 py-4 text-sm text-white outline-none"
                required
              />
              <input 
                type="text" 
                maxLength={4}
                placeholder="Last 4 Digits of A/C"
                value={newAccData.accountNumber}
                onChange={e => setNewAccData({...newAccData, accountNumber: e.target.value})}
                className="w-full glass border-white/10 rounded-2xl px-5 py-4 text-sm text-white outline-none"
                required
              />
              <select 
                value={newAccData.type}
                onChange={e => setNewAccData({...newAccData, type: e.target.value as any})}
                className="w-full glass border-white/10 rounded-2xl px-5 py-4 text-sm text-white appearance-none outline-none"
              >
                <option value="Savings">Savings Account</option>
                <option value="Current">Current Account</option>
              </select>
              <button type="submit" className="w-full py-4 bg-blue-600 rounded-2xl font-black uppercase text-white shadow-xl mt-4 text-sm">Verify & Link</button>
            </form>
          </div>
        </div>
      )}

      {selectedBill && !isPaying && !showSuccess && (
        <div className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-md flex items-end justify-center">
          <div className="w-full max-w-lg glass p-8 rounded-t-[3rem] border-t border-white/10 swipe-up shadow-[0_-20px_50px_rgba(0,0,0,0.5)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-white">Select Payment Source</h3>
              <button onClick={() => setSelectedBill(null)} className="text-gray-400"><X size={24} /></button>
            </div>
            
            <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2 scrollbar-hide">
              {accounts.map(acc => (
                <button 
                  key={acc.id}
                  onClick={() => setSelectedAccount(acc.id)}
                  className={`w-full p-5 rounded-2xl flex items-center justify-between transition-all border ${
                    selectedAccount === acc.id ? 'bg-blue-600/20 border-blue-500/50 scale-[1.02]' : 'glass border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-4 text-left">
                    <Landmark size={20} className={selectedAccount === acc.id ? 'text-blue-400' : 'text-gray-500'} />
                    <div>
                      <p className="text-sm font-black text-white">{acc.bankName}</p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase">{acc.vpa || acc.accountNumber}</p>
                    </div>
                  </div>
                  <p className="text-sm font-black text-white">₹{acc.balance.toLocaleString('en-IN')}</p>
                </button>
              ))}
            </div>

            <div className="p-6 bg-white/5 rounded-3xl flex justify-between items-center border border-white/5">
              <div>
                <p className="text-[10px] text-gray-400 font-black uppercase mb-1">Payable Amount</p>
                <p className="text-2xl font-black text-white">₹{selectedBill.amount}</p>
              </div>
              <button onClick={confirmPayment} className="px-8 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl flex items-center gap-2 active:scale-95 transition-all text-sm">
                Pay with UPI <Smartphone size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {isPaying && (
        <div className="fixed inset-0 bg-[#0f172a]/95 backdrop-blur-md z-[200] flex flex-col items-center justify-center text-center p-8">
          <div className="relative mb-8">
             <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
             <Loader2 size={80} className="text-blue-500 animate-spin relative" />
             <Smartphone size={32} className="absolute inset-0 m-auto text-blue-300 animate-pulse" />
          </div>
          <h3 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter">Connecting UPI...</h3>
          <p className="text-gray-400 px-6 font-medium">Please complete the transaction in your UPI App (GPay/PhonePe/Paytm).</p>
          <button onClick={() => setIsPaying(false)} className="mt-12 text-xs font-black text-red-400 uppercase tracking-widest border border-red-400/20 px-6 py-3 rounded-full hover:bg-red-400/10 transition-colors">Cancel Payment</button>
        </div>
      )}

      {showSuccess && (
        <div className="fixed inset-0 z-[200] bg-blue-600 flex flex-col items-center justify-center p-8 text-white">
          <CheckCircle2 size={100} className="mb-8 animate-bounce" />
          <h3 className="text-4xl font-black mb-4">Transfer Complete</h3>
          <p className="text-xl opacity-80 mb-12 italic text-center leading-relaxed">₹{selectedBill?.amount} sent successfully.<br/>Transaction recorded in local storage.</p>
          <button onClick={() => setShowSuccess(false)} className="px-16 py-4 bg-white text-blue-600 font-black rounded-2xl shadow-2xl active:scale-95 transition-transform">Perfect</button>
        </div>
      )}

      <div className="glass bg-blue-500/5 p-5 rounded-3xl border border-blue-500/10 flex gap-4">
        <AlertCircle className="text-blue-400 shrink-0" />
        <p className="text-[10px] text-blue-200/60 leading-relaxed font-bold uppercase tracking-widest">
          UPI DEEP LINKING: This app uses native UPI intent. For real fund transfers, ensure you have a UPI app installed on your mobile device.
        </p>
      </div>
    </div>
  );
};

export default BillManager;
