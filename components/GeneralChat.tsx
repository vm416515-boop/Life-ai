
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Send, Loader2, Sparkles, Globe, ChevronRight } from 'lucide-react';

const GeneralChat: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string, links?: { uri: string, title: string }[] }[]>([
    { role: 'ai', text: 'Namaste! Main aapki kaise madad kar sakta hoon? Aap mujhse kuch bhi pooch sakte hain - chahe vo duniya ki khabre hon ya koi dilchasp baat.' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMessage,
        config: {
          tools: [{ googleSearch: {} }],
          systemInstruction: "You are LIFE AI, a helpful and universal assistant. Answer any user query in a mix of Hindi and English (Hinglish). If the user asks for 'new things', 'news', or 'facts', use Google Search grounding to provide accurate and up-to-date information. Keep the tone friendly and professional."
        }
      });

      const text = response.text || "Maf kijiye, main abhi samajh nahi paya.";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const links = groundingChunks?.map((chunk: any) => ({
        uri: chunk.web?.uri,
        title: chunk.web?.title
      })).filter((l: any) => l.uri);

      setMessages(prev => [...prev, { role: 'ai', text, links }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'ai', text: "Shayad network mein kuch dikkat hai. Kripya dobara koshish karein." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-180px)]">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-500/20 rounded-xl text-purple-400">
          <Sparkles size={20} />
        </div>
        <div>
          <h2 className="text-xl font-black">AI Explorer</h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Duniya ki har jaankari</p>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 scrollbar-hide"
      >
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'glass text-gray-200 border border-white/10 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed">{msg.text}</p>
              
              {msg.links && msg.links.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                  <p className="text-[10px] text-gray-500 font-black uppercase flex items-center gap-1">
                    <Globe size={10} /> Sources:
                  </p>
                  {msg.links.slice(0, 3).map((link, idx) => (
                    <a 
                      key={idx} 
                      href={link.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-2 bg-white/5 rounded-lg text-[10px] hover:bg-white/10 transition-colors"
                    >
                      <span className="truncate pr-2">{link.title || link.uri}</span>
                      <ChevronRight size={12} className="shrink-0" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="glass p-4 rounded-2xl rounded-tl-none flex items-center gap-3">
              <Loader2 className="animate-spin text-blue-400" size={16} />
              <span className="text-xs text-gray-400 font-bold">AI soch raha hai...</span>
            </div>
          </div>
        )}
      </div>

      <div className="relative mt-auto">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Kuch bhi poochein..."
          className="w-full glass border border-white/10 rounded-2xl px-6 py-4 pr-14 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        />
        <button 
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default GeneralChat;
