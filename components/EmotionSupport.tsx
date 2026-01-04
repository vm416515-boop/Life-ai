
import React, { useState, useRef, useEffect } from 'react';
import { Heart, Send, Smile, CloudRain, Star, Loader2, Sparkles } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const EmotionSupport: React.FC = () => {
  const [mood, setMood] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: 'Namaste! Aaj aap kaisa mehsoos kar rahe hain? Hum yahan sirf aapki baat sunne ke liye hain.' }
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat]);

  const handleSend = async () => {
    if (!message.trim() || isLoading) return;
    
    const userText = message.trim();
    const newChat = [...chat, { role: 'user' as const, text: userText }];
    setChat(newChat);
    setMessage('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userText,
        config: {
          systemInstruction: "You are an empathetic, compassionate listener. Use a mix of Hindi and English. Your goal is to provide emotional support and comfort. Never judge. Be kind and warm. If someone is in a serious crisis, gently suggest professional help."
        }
      });

      const aiText = response.text || "Main aapke saath hoon. Kripya batayein.";
      setChat(prev => [...prev, { role: 'ai', text: aiText }]);
    } catch (error) {
      console.error("AI Support Error:", error);
      setChat(prev => [...prev, { role: 'ai', text: "Shayad connection mein dikat hai, par main aapki baat sun raha hoon." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const moods = [
    { icon: Smile, label: 'Khush', color: 'bg-green-500/20 text-green-400' },
    { icon: CloudRain, label: 'Udaas', color: 'bg-blue-500/20 text-blue-400' },
    { icon: Star, label: 'Theek', color: 'bg-yellow-500/20 text-yellow-400' },
    { icon: Heart, label: 'Shant', color: 'bg-pink-500/20 text-pink-400' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-pink-500/20 rounded-xl text-pink-400">
          <Heart size={20} className="fill-current" />
        </div>
        <div>
          <h2 className="text-xl font-black">Dil Ki Baat</h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Real Emotional Support</p>
        </div>
      </div>

      {!mood ? (
        <div className="space-y-6 py-4">
          <p className="text-center text-gray-400 font-medium">Aaj ka mood chuniye:</p>
          <div className="grid grid-cols-2 gap-4">
            {moods.map(m => (
              <button 
                key={m.label} 
                onClick={() => setMood(m.label)}
                className={`p-8 rounded-[2.5rem] border border-white/5 flex flex-col items-center gap-3 transition-all hover:border-pink-500/30 glass active:scale-95 ${m.color} shadow-xl`}
              >
                <m.icon size={40} />
                <span className="font-black tracking-tight">{m.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scrollbar-hide"
          >
            {chat.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-5 py-3 rounded-2xl ${msg.role === 'user' ? 'bg-pink-600 text-white rounded-tr-none' : 'glass text-gray-200 border border-white/10 rounded-tl-none'}`}>
                  <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="glass px-4 py-2 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <Loader2 size={14} className="animate-spin text-pink-400" />
                  <span className="text-[10px] font-black text-gray-500 uppercase">AI is listening...</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="relative pt-2">
            <input 
              type="text" 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Dil ki baat likhein..."
              className="w-full glass border border-white/10 rounded-2xl px-6 py-4 pr-14 text-sm focus:ring-2 focus:ring-pink-500 outline-none transition-all text-white"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !message.trim()}
              className="absolute right-2 top-[calc(50%+4px)] -translate-y-1/2 w-10 h-10 bg-pink-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-pink-700 disabled:opacity-50 transition-colors"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmotionSupport;
