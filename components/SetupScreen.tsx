
import React, { useState, useEffect } from 'react';
import { SessionConfig, ImageSourceType } from '../types';
import { Button } from './Button';
import { Play, Image as ImageIcon, Upload, Grid, Zap, Sparkles, Link as LinkIcon, CheckCircle, FolderOpen } from 'lucide-react';
import { translations, Language } from '../utils/i18n';

interface SetupScreenProps {
  onStart: (config: SessionConfig) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  initialConfig?: SessionConfig | null;
}

const BUILTIN_CATEGORIES_DATA = [
  { id: 'dynamic', keywords: ['dance', 'parkour', 'sports', 'action'] },
  { id: 'portraits', keywords: ['portrait', 'face', 'expression'] },
  { id: 'hands', keywords: ['hands', 'feet'] },
  { id: 'animals', keywords: ['animal', 'wildlife'] },
  { id: 'fashion', keywords: ['fashion', 'model', 'clothing'] },
];

export const SetupScreen: React.FC<SetupScreenProps> = ({ onStart, language, setLanguage, initialConfig }) => {
  const t = translations[language];
  
  const [config, setConfig] = useState<SessionConfig>({
    durationPerPose: 60,
    totalDuration: 30,
    isWarmupEnabled: true,
    showGrid: false,
    sourceType: ImageSourceType.BUILTIN,
    selectedCategory: 'dynamic',
    aiPrompt: '',
    localFiles: [],
    externalUrls: [],
    ...initialConfig // Merge initial config if available
  });

  // Text area state for external URLs
  const [urlText, setUrlText] = useState(initialConfig?.externalUrls?.join('\n') || '');

  useEffect(() => {
    // Update config when text area changes
    const urls = urlText.split('\n').map(u => u.trim()).filter(u => u.length > 0);
    setConfig(prev => ({ ...prev, externalUrls: urls }));
  }, [urlText]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setConfig(prev => ({ ...prev, localFiles: Array.from(e.target.files || []) }));
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 bg-neutral-900 p-6 lg:p-8 rounded-3xl shadow-2xl border border-neutral-800 relative my-4">
        
        {/* Language Selector */}
        <div className="absolute top-6 right-6 lg:top-8 lg:right-8 flex items-center gap-2 z-10">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="bg-neutral-800 text-neutral-300 text-sm font-medium py-2 pl-3 pr-8 rounded-lg border border-neutral-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none appearance-none cursor-pointer hover:bg-neutral-700 transition-colors"
            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: `right 0.5rem center`, backgroundRepeat: 'no-repeat', backgroundSize: '1.5em 1.5em' }}
          >
            <option value="zh">中文</option>
            <option value="en">English</option>
          </select>
        </div>

        {/* Header Section */}
        <div className="lg:col-span-12 mb-2 text-center lg:text-left pr-0 lg:pr-32">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent mb-2">
            {t.appTitle}
          </h1>
          <p className="text-neutral-400">{t.appSubtitle}</p>
        </div>

        {/* Left Column: Timing & Modes */}
        <div className="lg:col-span-5 space-y-6 lg:space-y-8 border-b lg:border-b-0 lg:border-r border-neutral-800 pb-6 lg:pb-0 pr-0 lg:pr-8">
          
          {/* Duration Slider */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-neutral-300">{t.poseDuration}</label>
              <span className="text-indigo-400 font-bold">
                {config.durationPerPose >= 60 
                  ? `${Math.floor(config.durationPerPose / 60)}${t.minutesShort}${config.durationPerPose % 60 > 0 ? ` ${config.durationPerPose % 60}${t.secondsShort}` : ''}`
                  : `${config.durationPerPose}${t.secondsShort}`}
              </span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="1800" 
              step="10" 
              value={config.durationPerPose}
              onChange={(e) => setConfig({...config, durationPerPose: parseInt(e.target.value)})}
              className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-neutral-600 mt-1">
              <span>10{t.secondsShort}</span>
              <span>15{t.minutesShort}</span>
              <span>30{t.minutesShort}</span>
            </div>
          </div>

          {/* Total Time Slider */}
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-medium text-neutral-300">{t.sessionLength}</label>
              <span className="text-indigo-400 font-bold">{config.totalDuration}{t.minutesShort}</span>
            </div>
            <input 
              type="range" 
              min="5" 
              max="240" 
              step="5" 
              value={config.totalDuration}
              onChange={(e) => setConfig({...config, totalDuration: parseInt(e.target.value)})}
              className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-xs text-neutral-600 mt-1">
              <span>5{t.minutesShort}</span>
              <span>2{t.hoursShort}</span>
              <span>4{t.hoursShort}</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-4">
             <button 
              onClick={() => setConfig({...config, isWarmupEnabled: !config.isWarmupEnabled})}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${config.isWarmupEnabled ? 'border-indigo-500/50 bg-indigo-500/10' : 'border-neutral-800 bg-neutral-800/50 hover:border-neutral-700'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${config.isWarmupEnabled ? 'bg-indigo-500 text-white' : 'bg-neutral-700 text-neutral-400'}`}>
                  <Zap size={20} />
                </div>
                <div className="text-left">
                  <div className="font-medium">{t.warmupMode}</div>
                  <div className="text-xs text-neutral-400">{t.warmupDesc}</div>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full border flex items-center justify-center ${config.isWarmupEnabled ? 'border-indigo-500 bg-indigo-500' : 'border-neutral-600'}`}>
                {config.isWarmupEnabled && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
            </button>

            <button 
              onClick={() => setConfig({...config, showGrid: !config.showGrid})}
              className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${config.showGrid ? 'border-indigo-500/50 bg-indigo-500/10' : 'border-neutral-800 bg-neutral-800/50 hover:border-neutral-700'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${config.showGrid ? 'bg-indigo-500 text-white' : 'bg-neutral-700 text-neutral-400'}`}>
                  <Grid size={20} />
                </div>
                <div className="text-left">
                  <div className="font-medium">{t.gridOverlay}</div>
                  <div className="text-xs text-neutral-400">{t.gridDesc}</div>
                </div>
              </div>
              <div className={`w-6 h-6 rounded-full border flex items-center justify-center ${config.showGrid ? 'border-indigo-500 bg-indigo-500' : 'border-neutral-600'}`}>
                {config.showGrid && <div className="w-2 h-2 bg-white rounded-full" />}
              </div>
            </button>
          </div>
        </div>

        {/* Right Column: Source Selection */}
        <div className="lg:col-span-7 space-y-4 lg:space-y-6 flex flex-col">
          <div>
            <label className="text-sm font-medium text-neutral-300 mb-4 block">{t.imgSource}</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                onClick={() => setConfig({...config, sourceType: ImageSourceType.BUILTIN})}
                className={`p-3 rounded-lg text-xs lg:text-sm font-medium flex flex-col items-center gap-2 transition-all ${config.sourceType === ImageSourceType.BUILTIN ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'}`}
              >
                <ImageIcon size={20} /> {t.sourceBuiltin}
              </button>
              <button
                onClick={() => setConfig({...config, sourceType: ImageSourceType.LOCAL})}
                className={`p-3 rounded-lg text-xs lg:text-sm font-medium flex flex-col items-center gap-2 transition-all ${config.sourceType === ImageSourceType.LOCAL ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'}`}
              >
                <FolderOpen size={20} /> {t.sourceUpload}
              </button>
              <button
                onClick={() => setConfig({...config, sourceType: ImageSourceType.EXTERNAL_URL})}
                className={`p-3 rounded-lg text-xs lg:text-sm font-medium flex flex-col items-center gap-2 transition-all ${config.sourceType === ImageSourceType.EXTERNAL_URL ? 'bg-neutral-100 text-neutral-900' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'}`}
              >
                <LinkIcon size={20} /> {t.sourceExternal}
              </button>
              <button
                onClick={() => setConfig({...config, sourceType: ImageSourceType.AI_GENERATED})}
                className={`p-3 rounded-lg text-xs lg:text-sm font-medium flex flex-col items-center gap-2 transition-all ${config.sourceType === ImageSourceType.AI_GENERATED ? 'bg-gradient-to-br from-purple-500 to-indigo-500 text-white' : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'}`}
              >
                <Sparkles size={20} /> {t.sourceAI}
              </button>
            </div>
          </div>

          <div className="bg-neutral-950/50 rounded-xl p-6 border border-neutral-800 min-h-[180px] flex-grow">
            {config.sourceType === ImageSourceType.BUILTIN && (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <p className="text-sm text-neutral-400">{t.selectLibrary}</p>
                <div className="grid grid-cols-2 gap-3">
                  {BUILTIN_CATEGORIES_DATA.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setConfig({...config, selectedCategory: cat.id})}
                      className={`p-4 rounded-lg text-left transition-all border ${config.selectedCategory === cat.id ? 'border-indigo-500 bg-indigo-900/20 text-indigo-100' : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:border-neutral-700'}`}
                    >
                      {t.categories[cat.id] || cat.id}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {config.sourceType === ImageSourceType.LOCAL && (
              <div className="animate-in fade-in duration-300 h-full flex flex-col justify-center">
                {config.localFiles && config.localFiles.length > 0 ? (
                   <div className="flex flex-col items-center justify-center py-4">
                      <CheckCircle size={48} className="text-green-500 mb-4" />
                      <p className="text-neutral-300 font-medium mb-1">{t.usingFiles.replace('{count}', config.localFiles.length.toString())}</p>
                      <p className="text-neutral-500 text-sm mb-6">{config.localFiles.length} {t.filesReady}</p>
                      
                      <div className="relative">
                        <input 
                          type="file" 
                          multiple 
                          accept="image/*" 
                          onChange={handleFileChange}
                          className="hidden"
                          id="file-upload-replace"
                        />
                        <label htmlFor="file-upload-replace">
                          <span className="bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 px-4 py-2 rounded-lg cursor-pointer text-sm font-medium transition-colors">
                            {t.replaceFiles}
                          </span>
                        </label>
                      </div>
                   </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-40 border-2 border-dashed border-neutral-800 rounded-lg hover:border-neutral-600 transition-colors">
                    <Upload size={32} className="text-neutral-600 mb-2" />
                    <p className="text-neutral-400 text-sm mb-4">{t.dragDrop}</p>
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*" 
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload">
                      <span className="bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg cursor-pointer text-sm font-medium transition-colors">
                        {t.chooseFiles}
                      </span>
                    </label>
                  </div>
                )}
              </div>
            )}

             {config.sourceType === ImageSourceType.EXTERNAL_URL && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div>
                  <label className="text-sm text-neutral-400 mb-2 block">{t.externalLabel}</label>
                  <textarea 
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-sm text-neutral-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none h-32 font-mono"
                    placeholder={t.externalPlaceholder}
                    value={urlText}
                    onChange={(e) => setUrlText(e.target.value)}
                  />
                  <p className="text-xs text-neutral-500 mt-2 text-right">
                    {config.externalUrls && config.externalUrls.length > 0 
                      ? `${config.externalUrls.length} links found` 
                      : 'No links detected'}
                  </p>
                </div>
              </div>
            )}

            {config.sourceType === ImageSourceType.AI_GENERATED && (
               <div className="space-y-4 animate-in fade-in duration-300">
                 <div className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Sparkles className="text-purple-400 shrink-0 mt-1" size={16} />
                      <p className="text-sm text-purple-200">
                        {t.aiInfo}
                      </p>
                    </div>
                 </div>
                 <div>
                   <label className="text-sm text-neutral-400 mb-2 block">{t.aiPromptLabel}</label>
                   <textarea 
                    className="w-full bg-neutral-900 border border-neutral-700 rounded-lg p-3 text-sm text-neutral-200 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none resize-none h-24"
                    placeholder={t.aiPromptPlaceholder}
                    value={config.aiPrompt}
                    onChange={(e) => setConfig({...config, aiPrompt: e.target.value})}
                   />
                 </div>
               </div>
            )}
          </div>

          <div className="pt-2">
            <Button 
              className="w-full py-4 text-lg shadow-xl shadow-indigo-900/20" 
              onClick={() => onStart(config)}
              disabled={
                (config.sourceType === ImageSourceType.LOCAL && (!config.localFiles || config.localFiles.length === 0)) ||
                (config.sourceType === ImageSourceType.EXTERNAL_URL && (!config.externalUrls || config.externalUrls.length === 0))
              }
            >
              {t.startSession} <Play size={20} className="ml-2 fill-current" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};