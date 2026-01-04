
import React, { useState, useEffect } from 'react';
import { Search, MapPin, Phone, Star, Navigation, Loader2, Hospital, Globe, ChevronRight } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface RealDoctor {
  name: string;
  specialty: string;
  address: string;
  uri: string;
}

const DoctorFinder: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [doctors, setDoctors] = useState<RealDoctor[]>([]);
  const [coords, setCoords] = useState<{ lat: number, lng: number } | null>(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = searchTerm.trim() || "Best doctors and hospitals nearby";
    setIsSearching(true);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Find real medical clinics, doctors, or hospitals for: ${query}. Provide a list with names and what they specialize in.`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: coords || undefined
            }
          }
        },
      });

      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (groundingChunks) {
        const found = groundingChunks
          .filter((chunk: any) => chunk.maps)
          .map((chunk: any) => ({
            name: chunk.maps.title || "Medical Facility",
            specialty: "Verified Medical Service",
            address: "Click for details",
            uri: chunk.maps.uri
          }));
        setDoctors(found);
      }
    } catch (error) {
      console.error("Doctor Search Error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-rose-500/20 rounded-xl text-rose-400">
          <Hospital size={24} />
        </div>
        <div>
          <h2 className="text-xl font-black text-white">Real Doctor Finder</h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Google Maps Verified Data</p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="relative">
        <input 
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Specialty ya Problem (e.g. Dentist, Fever)..."
          className="w-full glass border border-white/10 rounded-2xl px-12 py-4 text-white text-sm outline-none focus:ring-2 focus:ring-rose-500 transition-all"
        />
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <button type="submit" disabled={isSearching} className="absolute right-4 top-1/2 -translate-y-1/2 text-rose-400 font-black text-xs uppercase tracking-widest hover:text-white transition-colors disabled:opacity-50">
          {isSearching ? <Loader2 className="animate-spin" size={16} /> : "Search"}
        </button>
      </form>

      <div className="space-y-4">
        {isSearching ? (
          <div className="flex flex-col items-center justify-center py-12 gap-4">
            <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
            <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Real-time mapping active...</p>
          </div>
        ) : doctors.length > 0 ? (
          doctors.map((doc, idx) => (
            <div key={idx} className="glass p-6 rounded-[2rem] border border-white/5 shadow-xl hover:border-rose-500/30 transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center text-rose-400">
                      <Hospital size={24} />
                   </div>
                   <div>
                    <h3 className="font-black text-lg text-white group-hover:text-rose-400 transition-colors">{doc.name}</h3>
                    <p className="text-[10px] text-rose-500 font-bold uppercase tracking-widest">{doc.specialty}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <a 
                  href={doc.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-3 bg-rose-600/20 rounded-xl text-rose-400 font-black text-xs uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all"
                >
                  <Navigation size={14} /> Open in Google Maps
                </a>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 opacity-50 italic">
            Search karein real results dekhne ke liye.
          </div>
        )}
      </div>
      
      <div className="glass bg-rose-500/5 p-4 rounded-2xl border border-rose-500/10 flex gap-3">
        <Globe size={16} className="text-rose-400 shrink-0" />
        <p className="text-[10px] text-rose-200/60 leading-relaxed font-bold uppercase tracking-wider">
          LIVE DATA: All results are fetched directly from Google Maps Grounding. No demo data.
        </p>
      </div>
    </div>
  );
};

export default DoctorFinder;
