
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { X, Mic, Volume2, Loader2, Sparkles } from 'lucide-react';
import { AppView } from '../types';

interface VoiceInterfaceProps {
  onNavigate: (view: AppView) => void;
}

const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onNavigate }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState('Boliye, main sun raha hoon...');
  const [transcription, setTranscription] = useState('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // PCM Encoding Helpers
  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };
  const decode = (base64: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  };
  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
    return buffer;
  };

  const startSession = async () => {
    try {
      setIsConnecting(true);
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              sessionPromise.then(session => {
                session.sendRealtimeInput({ media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            // Audio Output
            const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            // Transcriptions
            if (message.serverContent?.inputTranscription) {
              setTranscription(prev => prev + ' ' + message.serverContent?.inputTranscription?.text);
            }
            if (message.serverContent?.turnComplete) {
              // Reset if needed
            }

            // Logic simulation: If AI mentions "bill", "doctor", "resume", etc., suggest switching
            const text = message.serverContent?.modelTurn?.parts?.find(p => p.text)?.text || '';
            if (text.toLowerCase().includes('bill')) setStatus('Bill module ki jaankari...');
            if (text.toLowerCase().includes('doctor')) setStatus('Doctors dhund raha hoon...');
          },
          onerror: (e) => { console.error(e); setIsActive(false); },
          onclose: () => setIsActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: 'Aap ek universal personal AI assistant hain jiska naam LIFE AI hai. Aapka kaam hai users ko unke daily kaam jaise bills, reminders, doctor dhundne, aur resume banane mein madad karna. Aap hamesha friendly, respectful aur helpful rahen. Aap Hindi aur English mix karke bolte hain.',
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          inputAudioTranscription: {},
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setIsConnecting(false);
    }
  };

  const stopSession = () => {
    if (sessionRef.current) sessionRef.current.close();
    sourcesRef.current.forEach(s => s.stop());
    setIsActive(false);
  };

  useEffect(() => {
    startSession();
    return () => stopSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-8 text-white">
      <button onClick={() => onNavigate(AppView.DASHBOARD)} className="absolute top-6 right-6 p-2 bg-white/10 rounded-full">
        <X size={24} />
      </button>

      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm space-y-12">
        {/* Animated Circle */}
        <div className={`relative flex items-center justify-center w-48 h-48 rounded-full border-4 ${isActive ? 'border-blue-500 voice-pulse' : 'border-gray-700'}`}>
          <div className={`absolute inset-0 rounded-full bg-blue-500/20 blur-2xl ${isActive ? 'animate-pulse' : 'hidden'}`}></div>
          <Mic size={64} className={isActive ? 'text-blue-500' : 'text-gray-500'} />
        </div>

        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
            {isConnecting ? <Loader2 className="animate-spin" /> : <Sparkles className="text-blue-400" />}
            {isConnecting ? 'Taiyari ho rahi hai...' : 'Main Sun Raha Hoon'}
          </h2>
          <p className="text-blue-200 opacity-80 min-h-[3rem]">{status}</p>
        </div>

        {/* Transcription Overlay */}
        <div className="w-full bg-white/5 p-4 rounded-2xl border border-white/10 min-h-[100px] overflow-y-auto max-h-48 text-sm">
           <span className="text-blue-400 font-bold block mb-1 uppercase text-[10px] tracking-widest">You said:</span>
           <p className="italic text-gray-300">{transcription || 'Kuch boliye...'}</p>
        </div>
      </div>

      <div className="pb-12 space-y-4 w-full max-w-xs text-center">
        <div className="flex justify-center gap-8">
            <button className="flex flex-col items-center gap-2 opacity-60 hover:opacity-100">
                <div className="p-3 bg-white/10 rounded-xl"><Volume2 size={20} /></div>
                <span className="text-[10px]">Bolna</span>
            </button>
        </div>
        <p className="text-xs text-gray-500">"Namaste" se shuru karein</p>
      </div>
    </div>
  );
};

export default VoiceInterface;
