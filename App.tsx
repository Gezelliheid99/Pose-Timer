
import React, { useState } from 'react';
import { AppStatus, SessionConfig, PlaylistItem, ImageSourceType } from './types';
import { SetupScreen } from './components/SetupScreen';
import { PlayerScreen } from './components/PlayerScreen';
import { Language } from './utils/i18n';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.SETUP);
  const [config, setConfig] = useState<SessionConfig | null>(null);
  const [playlist, setPlaylist] = useState<PlaylistItem[]>([]);
  // Default to Chinese as requested
  const [language, setLanguage] = useState<Language>('zh');

  const generatePlaylist = (config: SessionConfig) => {
    let items: PlaylistItem[] = [];
    const totalSeconds = config.totalDuration * 60;
    let accumulatedTime = 0;
    let imageIndex = 0;

    // Warmup Logic
    const warmupSequence = config.isWarmupEnabled ? [
      { count: 5, duration: 30 }, // 5 poses of 30s
      { count: 3, duration: 60 }, // 3 poses of 1 min
    ] : [];

    // Process Warmup
    for (const seq of warmupSequence) {
      for (let i = 0; i < seq.count; i++) {
        if (accumulatedTime + seq.duration > totalSeconds) break;
        items.push(createPlaylistItem(imageIndex++, seq.duration, config));
        accumulatedTime += seq.duration;
      }
    }

    // Main Session
    while (accumulatedTime + config.durationPerPose <= totalSeconds) {
      items.push(createPlaylistItem(imageIndex++, config.durationPerPose, config));
      accumulatedTime += config.durationPerPose;
    }
    
    setPlaylist(items);
    setConfig(config);
    setStatus(AppStatus.PLAYING);
  };

  const createPlaylistItem = (index: number, duration: number, config: SessionConfig): PlaylistItem => {
    let url = '';
    let isLocal = false;

    if (config.sourceType === ImageSourceType.LOCAL && config.localFiles) {
      const file = config.localFiles[index % config.localFiles.length];
      url = URL.createObjectURL(file);
      isLocal = true;
    } else if (config.sourceType === ImageSourceType.EXTERNAL_URL && config.externalUrls && config.externalUrls.length > 0) {
      url = config.externalUrls[index % config.externalUrls.length];
    } else if (config.sourceType === ImageSourceType.BUILTIN) {
      // Use Picsum with seed for consistent but random images
      const seed = `${config.selectedCategory}-${index}-${Date.now()}`;
      url = `https://picsum.photos/seed/${seed}/1280/1280`; 
    } else if (config.sourceType === ImageSourceType.AI_GENERATED) {
       // Placeholder URL, handled in Player component via API call
       url = 'ai-generated-placeholder';
    }

    return {
      image: {
        id: `img-${index}`,
        url,
        isLocal
      },
      duration
    };
  };

  const handleStart = (newConfig: SessionConfig) => {
    generatePlaylist(newConfig);
  };

  const handleExit = () => {
    // Cleanup local object URLs to prevent memory leaks
    // Note: We do not clear the 'File' objects in the config, allowing the user to re-use them in setup.
    playlist.forEach(item => {
      if (item.image.isLocal) {
        URL.revokeObjectURL(item.image.url);
      }
    });
    setStatus(AppStatus.SETUP);
  };

  return (
    <div className="min-h-screen bg-neutral-950 font-sans">
      {status === AppStatus.SETUP && (
        <SetupScreen 
          onStart={handleStart} 
          language={language}
          setLanguage={setLanguage}
          initialConfig={config}
        />
      )}

      {status === AppStatus.PLAYING && config && (
        <PlayerScreen 
          config={config} 
          playlist={playlist} 
          onExit={handleExit} 
          language={language}
        />
      )}
    </div>
  );
};

export default App;
