
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { SessionConfig, PlaylistItem, ImageSourceType } from '../types';
import { Button } from './Button';
import { Pause, Play, SkipForward, X, Grid as GridIcon, Clock, ChevronLeft } from 'lucide-react';
import { generatePoseImage } from '../services/geminiService';
import { translations, Language } from '../utils/i18n';

interface PlayerScreenProps {
  config: SessionConfig;
  playlist: PlaylistItem[];
  onExit: () => void;
  language: Language;
}

export const PlayerScreen: React.FC<PlayerScreenProps> = ({ config, playlist: initialPlaylist, onExit, language }) => {
  const t = translations[language];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeftInPose, setTimeLeftInPose] = useState(0);
  const [timeLeftTotal, setTimeLeftTotal] = useState(config.totalDuration * 60);
  const [isPaused, setIsPaused] = useState(false);
  const [showGrid, setShowGrid] = useState(config.showGrid);
  const [currentImageSrc, setCurrentImageSrc] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [playlist, setPlaylist] = useState<PlaylistItem[]>(initialPlaylist);

  // Use refs to access latest state in async/interval callbacks without dependencies issues
  const currentIndexRef = useRef(currentIndex);
  const isPausedRef = useRef(isPaused);
  
  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  // Initialize first pose
  useEffect(() => {
    if (playlist.length > 0) {
      setTimeLeftInPose(playlist[0].duration);
      loadImage(0);
    }
  }, []);

  const loadImage = async (index: number) => {
    setIsLoading(true);
    const item = playlist[index];
    
    if (!item) {
       onExit(); // End of playlist
       return;
    }

    if (item.image.isLocal) {
      setCurrentImageSrc(item.image.url);
      setIsLoading(false);
    } else if (config.sourceType === ImageSourceType.AI_GENERATED) {
      // Generate on the fly
      const generatedUrl = await generatePoseImage(config.aiPrompt || 'figure drawing pose');
      if (generatedUrl) {
        setCurrentImageSrc(generatedUrl);
      } else {
        // Fallback if AI fails
        setCurrentImageSrc(`https://picsum.photos/seed/${item.image.id}/1024/1024?grayscale`);
      }
      setIsLoading(false);
    } else {
      // Built-in / Fallback
      // Use a new image object to trigger reload
      const img = new Image();
      img.src = item.image.url;
      img.onload = () => {
        setCurrentImageSrc(item.image.url);
        setIsLoading(false);
      };
    }
  };

  // Timer Logic
  useEffect(() => {
    const timer = setInterval(() => {
      if (isPausedRef.current || isLoading) return;

      // Update total time
      setTimeLeftTotal(prev => {
        if (prev <= 0) {
          onExit(); // Session over
          return 0;
        }
        return prev - 1;
      });

      // Update pose time
      setTimeLeftInPose(prev => {
        if (prev <= 0) {
          handleNext();
          return 0; // Will be reset by handleNext logic implicitly via effect but handled explicitly in function
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading]); 

  const handleNext = useCallback(() => {
    const nextIndex = currentIndexRef.current + 1;
    if (nextIndex < playlist.length) {
      setCurrentIndex(nextIndex);
      setTimeLeftInPose(playlist[nextIndex].duration);
      loadImage(nextIndex);
    } else {
      onExit();
    }
  }, [playlist, onExit]);

  const handlePrev = useCallback(() => {
    const prevIndex = currentIndexRef.current - 1;
    if (prevIndex >= 0) {
        setCurrentIndex(prevIndex);
        setTimeLeftInPose(playlist[prevIndex].duration);
        loadImage(prevIndex);
    }
  }, [playlist]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Calculate progress
  const progress = ((playlist[currentIndex]?.duration - timeLeftInPose) / playlist[currentIndex]?.duration) * 100;

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
      
      {/* Main Image Area */}
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 text-neutral-500">
            <div className="w-12 h-12 border-4 border-neutral-800 border-t-indigo-500 rounded-full animate-spin"></div>
            <p>{t.loading}</p>
          </div>
        ) : (
          <>
            <img 
              src={currentImageSrc} 
              alt="Pose reference" 
              className="max-w-full max-h-full object-contain select-none pointer-events-none"
            />
            {showGrid && (
               <div className="absolute inset-0 pointer-events-none opacity-30">
                 <div className="w-full h-full grid grid-cols-3 grid-rows-3">
                    <div className="border-r border-b border-white/50"></div>
                    <div className="border-r border-b border-white/50"></div>
                    <div className="border-b border-white/50"></div>
                    <div className="border-r border-b border-white/50"></div>
                    <div className="border-r border-b border-white/50"></div>
                    <div className="border-b border-white/50"></div>
                    <div className="border-r border-white/50"></div>
                    <div className="border-r border-white/50"></div>
                    <div></div>
                 </div>
               </div>
            )}
          </>
        )}
      </div>

      {/* Top HUD */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
        <div className="pointer-events-auto">
           <Button variant="ghost" onClick={onExit} className="text-white/70 hover:text-white hover:bg-white/10">
             <X size={24} />
           </Button>
        </div>
        
        <div className="flex flex-col items-end">
          <div className="flex items-baseline gap-4">
            {isPaused && (
                <span className="text-xl font-bold tracking-widest text-indigo-400 animate-pulse border-2 border-indigo-400 px-2 rounded">
                    {t.paused}
                </span>
            )}
            <div className={`text-6xl font-bold font-mono tracking-tighter drop-shadow-lg transition-colors ${isPaused ? 'text-neutral-500' : 'text-white'}`}>
                {formatTime(timeLeftInPose)}
            </div>
          </div>
          <div className="flex items-center gap-2 text-neutral-400 text-sm font-medium bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm mt-2">
            <Clock size={14} /> 
            <span>{t.session}: {formatTime(timeLeftTotal)}</span>
            <span className="mx-1">|</span>
            <span>{currentIndex + 1}/{playlist.length}</span>
          </div>
        </div>
      </div>

      {/* Bottom HUD / Controls */}
      <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col items-center bg-gradient-to-t from-black/90 to-transparent transition-opacity duration-300 hover:opacity-100">
        
        {/* Progress Bar */}
        <div className="w-full max-w-2xl h-1 bg-white/20 rounded-full mb-6 overflow-hidden">
            <div 
                className="h-full bg-indigo-500 transition-all duration-1000 ease-linear"
                style={{ width: `${progress}%` }}
            ></div>
        </div>

        <div className="flex items-center gap-6 pointer-events-auto">
            <button onClick={handlePrev} disabled={currentIndex === 0} className="p-4 rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-30 transition-all">
                <ChevronLeft size={24} />
            </button>

            <button 
                onClick={() => setIsPaused(!isPaused)}
                className="p-6 rounded-full bg-white text-black hover:bg-indigo-50 hover:text-indigo-600 transition-all shadow-xl scale-100 hover:scale-105 active:scale-95"
            >
                {isPaused ? <Play size={32} fill="currentColor" /> : <Pause size={32} fill="currentColor" />}
            </button>

            <button onClick={handleNext} className="p-4 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all">
                <SkipForward size={24} fill="currentColor" />
            </button>

            <div className="w-px h-8 bg-white/20 mx-2"></div>

            <button 
                onClick={() => setShowGrid(!showGrid)}
                className={`p-3 rounded-lg transition-all ${showGrid ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white/70 hover:text-white'}`}
            >
                <GridIcon size={20} />
            </button>
        </div>
      </div>
    </div>
  );
};
