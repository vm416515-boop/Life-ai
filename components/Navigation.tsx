
import React from 'react';
import { Home, CreditCard, MapPin, FileText, Heart } from 'lucide-react';
import { AppView } from '../types';

interface NavigationProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onNavigate }) => {
  const items = [
    { icon: Home, view: AppView.DASHBOARD, label: 'Home' },
    { icon: CreditCard, view: AppView.BILLS, label: 'Bills' },
    { icon: MapPin, view: AppView.LOCATION, label: 'Location' },
    { icon: FileText, view: AppView.RESUME, label: 'Resume' },
    { icon: Heart, view: AppView.EMOTION, label: 'Mind' },
  ];

  return (
    <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-sm glass rounded-full px-4 py-3 flex justify-between items-center z-50 shadow-2xl border border-white/10">
      {items.map(({ icon: Icon, view, label }) => (
        <button
          key={view}
          onClick={() => onNavigate(view)}
          className={`flex flex-col items-center p-2 rounded-2xl transition-all duration-300 group ${
            currentView === view ? 'text-blue-400' : 'text-gray-500 hover:text-white'
          }`}
        >
          <div className={`transition-transform duration-300 ${currentView === view ? 'scale-125 -translate-y-1' : ''}`}>
            <Icon size={22} />
          </div>
          <span className={`text-[8px] mt-1 font-black uppercase tracking-widest transition-opacity duration-300 ${currentView === view ? 'opacity-100' : 'opacity-0'}`}>
            {label}
          </span>
        </button>
      ))}
    </nav>
  );
};

export default Navigation;
