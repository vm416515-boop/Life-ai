
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { MapPin, Navigation, Loader2, Globe, Send, ShieldCheck, Map as MapIcon } from 'lucide-react';

const LocationTracker: React.FC = () => {
  const [coords, setCoords] = useState<{ lat: number, lng: number } | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [input, setInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [links, setLinks] = useState<{ uri: string, title: string }[]>([]);

  useEffect(() => {
    getLocation();
  }, []);

  const getLocation = () => {
    setIsLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lng: longitude });
          setIsLocating(false);
          // Auto-ask AI about the area
          getAreaInfo(latitude, longitude);
        },
        (error) => {
          console.error("Error getting location:", error);
          setIsLocating(false);
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
      setIsLocating(false);
    }
  };

  const getAreaInfo = async (lat: number, lng: number, customQuery?: string) => {
    setIsAiLoading(true);
    setAiResponse(null);
    setLinks([]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = customQuery || `I am at coordinates ${lat}, ${lng}. What is this place exactly? Tell me about the neighborhood and 2-3 important landmarks nearby. Use Google Maps for verified data. Answer in Hinglish.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: lat,
                longitude: lng
              }
            }
          }
        },
      });

      setAiResponse(response.text || "Maf kijiye, location data load nahi ho paya.");
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks) {
        const extractedLinks = groundingChunks
          .map((chunk: any) => ({
            uri: chunk.maps?.uri,
            title: chunk.maps?.title
          }))
          .filter((l: any) => l.uri);
        setLinks(extractedLinks);
      }
    } catch (error) {
      console.error("AI Location Error:", error);
      setAiResponse("Network error. Please try again.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleCustomQuery = () => {
    if (!input.trim() || !coords) return;
    getAreaInfo(coords.lat, coords.lng, input);
    setInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400">
          <MapPin size={24} />
        </div>
        <div>
          <h2 className="text-xl font-black">Live Location</h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Real-time Verified Spot</p>
        </div>
      </div>

      {/* Location Card */}
      <div className="glass p-6 rounded-[2rem] border border-white/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <Navigation size={80} className="text-blue-500" />
        </div>
        
        <div className="space-y-4 relative z-10">
          {isLocating ? (
            <div className="flex items-center gap-3">
              <Loader2 className="animate-spin text-blue-400" size={20} />
              <span className="text-gray-400 font-bold">Signal dhund rahe hain...</span>
            </div>
          ) : coords ? (
            <>
              <div className="flex items-center gap-2 text-green-400 text-xs font-black uppercase tracking-widest">
                <ShieldCheck size={14} /> Verified Coordinates
              </div>
              <div>
                <p className="text-sm text-gray-400">Latitude: <span className="text-white font-mono">{coords.lat.toFixed(5)}</span></p>
                <p className="text-sm text-gray-400">Longitude: <span className="text-white font-mono">{coords.lng.toFixed(5)}</span></p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={getLocation} 
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-colors"
                >
                  Refresh
                </button>
                <a 
                  href={`https://www.google.com/maps?q=${coords.lat},${coords.lng}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-blue-600/20 text-blue-400 rounded-xl text-xs font-bold transition-colors flex items-center gap-2"
                >
                  <MapIcon size={14} /> View on Map
                </a>
              </div>
            </>
          ) : (
            <p className="text-red-400 text-sm">Location permission denied or unavailable.</p>
          )}
        </div>
      </div>

      {/* AI Location Analysis */}
      <div className="space-y-4">
        <h3 className="text-sm font-black uppercase tracking-widest text-gray-500 px-2 flex items-center gap-2">
          <Globe size={14} /> AI Analysis (Real-time)
        </h3>
        
        <div className="glass p-6 rounded-[2rem] border border-white/5 min-h-[150px] relative">
          {isAiLoading ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <Loader2 className="animate-spin text-blue-500" size={32} />
              <p className="text-xs text-gray-500 font-bold">Maps se data le rahe hain...</p>
            </div>
          ) : aiResponse ? (
            <div className="space-y-4">
              <p className="text-sm text-gray-200 leading-relaxed italic">"{aiResponse}"</p>
              {links.length > 0 && (
                <div className="pt-4 border-t border-white/10 space-y-2">
                  <p className="text-[10px] text-gray-500 font-black uppercase">Verified Places Nearby:</p>
                  {links.map((link, i) => (
                    <a 
                      key={i} 
                      href={link.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-white/5"
                    >
                      <span className="text-xs font-bold truncate">{link.title || 'View Place'}</span>
                      <Navigation size={14} className="text-blue-400" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8 italic">Location load hone ka intezar karein...</p>
          )}
        </div>
      </div>

      {/* Chat about Location */}
      <div className="relative pt-4">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCustomQuery()}
          placeholder="Is jagah ke baare mein kuch poochein..."
          className="w-full glass border border-white/10 rounded-2xl px-6 py-4 pr-14 text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
        />
        <button 
          onClick={handleCustomQuery}
          disabled={isAiLoading || !input.trim() || !coords}
          className="absolute right-2 top-[calc(50%+8px)] -translate-y-1/2 w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default LocationTracker;
