
import React, { useState, useRef } from 'react';
/* Added missing Sparkles and ChevronRight icons to the imports */
import { FileText, Download, Wand2, User, Briefcase, GraduationCap, Loader2, CheckCircle2, Mail, Phone, MapPin, Printer, Sparkles, ChevronRight } from 'lucide-react';
import { GoogleGenAI, Type } from '@google/genai';

interface GeneratedResume {
  professionalSummary: string;
  experienceItems: { company: string; role: string; duration: string; description: string }[];
  skillSets: string[];
}

const ResumeGenerator: React.FC = () => {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    experience: '',
    skills: '',
    education: '',
  });
  const [aiData, setAiData] = useState<GeneratedResume | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const generateWithAI = async () => {
    if (!formData.name || !formData.experience) {
      alert("Kripya apna naam aur anubhav (experience) bharein.");
      return;
    }

    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Create a professional, high-impact resume for ${formData.name}. 
      Details provided: 
      Experience: ${formData.experience}
      Skills: ${formData.skills}
      Education: ${formData.education}
      
      Instructions:
      1. Write a compelling 2-line professional summary.
      2. Structure the experience into a clear list of roles and responsibilities.
      3. Organize skills into professional categories.
      4. Language: English (Professional standard).
      
      Return as JSON.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              professionalSummary: { type: Type.STRING },
              experienceItems: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    company: { type: Type.STRING },
                    role: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["company", "role", "description"]
                }
              },
              skillSets: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["professionalSummary", "experienceItems", "skillSets"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      setAiData(result);
      setStep(3);
    } catch (err) {
      console.error("Resume AI Error:", err);
      alert("AI generation mein kuch dikkat aayi. Kripya dobara koshish karein.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header hidden during print */}
      <div className="flex items-center gap-3 print:hidden">
        <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400">
          <FileText size={24} />
        </div>
        <div>
          <h2 className="text-xl font-black">AI Resume Builder</h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Job Ready in Minutes</p>
        </div>
      </div>

      {step === 1 && (
        <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white space-y-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Wand2 size={120} />
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
            <Sparkles className="text-white" size={32} />
          </div>
          <div className="relative z-10">
            <h3 className="text-3xl font-black leading-tight">Professional Resume, <br/>Taiyar Karein.</h3>
            <p className="text-blue-100/80 mt-3 font-medium">Bas apni details batate jao, AI aapke liye ek premium resume design kar dega.</p>
          </div>
          <button 
            onClick={() => setStep(2)}
            className="w-full py-4 bg-white text-blue-600 font-black rounded-2xl shadow-xl hover:scale-[1.02] transition-transform active:scale-95 flex items-center justify-center gap-2"
          >
            Details Bharein <ChevronRight size={20} />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="glass rounded-[2rem] p-6 border border-white/5 shadow-2xl space-y-6">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Basic Info</label>
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Pura Naam"
                    className="w-full glass border-white/10 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-blue-500 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input 
                      type="email" 
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      placeholder="Email"
                      className="w-full glass border-white/10 rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-blue-500 text-xs outline-none"
                    />
                  </div>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input 
                      type="text" 
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      placeholder="Phone"
                      className="w-full glass border-white/10 rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-blue-500 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Professional Experience</label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-4 text-gray-500" size={18} />
                <textarea 
                  value={formData.experience}
                  onChange={(e) => setFormData({...formData, experience: e.target.value})}
                  placeholder="Kahan kaam kiya? (Ex: 2 years at TCS as Developer)"
                  className="w-full glass border-white/10 rounded-xl pl-12 pr-4 py-3 focus:ring-2 focus:ring-blue-500 text-sm outline-none min-h-[120px]"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Skills & Education</label>
              <div className="flex flex-col gap-3">
                <input 
                  type="text" 
                  value={formData.skills}
                  onChange={(e) => setFormData({...formData, skills: e.target.value})}
                  placeholder="Hunnar (Skills) - Ex: React, Python, Sales"
                  className="w-full glass border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 text-sm outline-none"
                />
                <input 
                  type="text" 
                  value={formData.education}
                  onChange={(e) => setFormData({...formData, education: e.target.value})}
                  placeholder="Padhai (Education) - Ex: B.Tech in CS"
                  className="w-full glass border-white/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 text-sm outline-none"
                />
              </div>
            </div>
          </div>
          
          <button 
            onClick={generateWithAI}
            disabled={isGenerating || !formData.name}
            className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl flex items-center justify-center gap-3 hover:bg-blue-700 disabled:opacity-50 transition-all"
          >
            {isGenerating ? (
              <><Loader2 className="animate-spin" size={20} /> AI Drafting Resume...</>
            ) : (
              <><Wand2 size={20} /> AI Resume Banayein</>
            )}
          </button>
        </div>
      )}

      {step === 3 && aiData && (
        <div className="space-y-6">
          {/* Action Buttons */}
          <div className="flex gap-4 print:hidden">
            <button onClick={() => setStep(2)} className="flex-1 py-3 glass rounded-2xl font-bold text-gray-300">Edit</button>
            <button 
              onClick={handleDownload}
              className="flex-1 py-3 bg-green-600 text-white font-black rounded-2xl shadow-lg flex items-center justify-center gap-2"
            >
              <Printer size={18} /> Print / Save PDF
            </button>
          </div>

          {/* Resume Document Wrapper */}
          <div id="resume-to-print" className="bg-white text-slate-900 rounded-3xl p-8 shadow-2xl min-h-[700px] border border-gray-100 print:shadow-none print:m-0 print:p-8 print:w-full">
            {/* Header */}
            <header className="border-b-4 border-blue-600 pb-6 mb-8 text-center sm:text-left">
              <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">{formData.name}</h1>
              <div className="mt-4 flex flex-wrap gap-4 justify-center sm:justify-start text-sm font-bold text-slate-500">
                {formData.email && <span className="flex items-center gap-1"><Mail size={14} className="text-blue-600"/> {formData.email}</span>}
                {formData.phone && <span className="flex items-center gap-1"><Phone size={14} className="text-blue-600"/> {formData.phone}</span>}
                <span className="flex items-center gap-1"><MapPin size={14} className="text-blue-600"/> India</span>
              </div>
            </header>

            {/* Summary */}
            <section className="mb-8">
              <h3 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] mb-3">Professional Profile</h3>
              <p className="text-slate-700 leading-relaxed font-medium">{aiData.professionalSummary}</p>
            </section>

            {/* Experience */}
            <section className="mb-8">
              <h3 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] mb-4">Work Experience</h3>
              <div className="space-y-6">
                {aiData.experienceItems.map((item, i) => (
                  <div key={i} className="relative pl-6 border-l-2 border-slate-100">
                    <div className="absolute w-3 h-3 bg-blue-600 rounded-full -left-[7px] top-1"></div>
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="font-black text-slate-900 text-lg leading-none">{item.role}</h4>
                      <span className="text-xs font-bold text-slate-400">{item.duration || 'Present'}</span>
                    </div>
                    <p className="text-sm font-black text-blue-500 mb-2">{item.company}</p>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">{item.description}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Skills */}
            <section className="mb-8">
              <h3 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] mb-4">Expertise & Skills</h3>
              <div className="flex flex-wrap gap-2">
                {aiData.skillSets.map((skill, i) => (
                  <span key={i} className="px-4 py-1.5 bg-slate-100 text-slate-800 rounded-lg text-xs font-black uppercase">
                    {skill}
                  </span>
                ))}
              </div>
            </section>

            {/* Education */}
            {formData.education && (
              <section>
                <h3 className="text-xs font-black text-blue-600 uppercase tracking-[0.2em] mb-4">Education</h3>
                <div className="font-black text-slate-900">{formData.education}</div>
              </section>
            )}
            
            <footer className="mt-12 pt-6 border-t border-slate-100 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest hidden print:block">
              Generated by LIFE AI - The Universal OS
            </footer>
          </div>
        </div>
      )}

      {/* Global CSS for printing */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #resume-to-print, #resume-to-print * { visibility: visible; }
          #resume-to-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 0;
            margin: 0;
          }
          .swipe-up { animation: none !important; }
        }
      `}</style>
    </div>
  );
};

export default ResumeGenerator;
