
import React, { useState, useEffect } from 'react';

interface MusicPlayerProps {
  isOpen: boolean;
  onClose: () => void;
  currentLink?: string;
  onLinkChange: (link: string) => void;
}

const PRESETS = [
  { name: 'Lofi Girl (Study)', id: '0vvXsWCC9xrXsKd4FyS8kM' },
  { name: 'Deep Focus', id: '37i9dQZF1DWZeKCadgRdKQ' },
  { name: 'Classical for Study', id: '37i9dQZF1DWWEJlAGA9gs0' },
  { name: 'White Noise', id: '37i9dQZF1DWZZbwlv3Vmtr' }
];

const MusicPlayer: React.FC<MusicPlayerProps> = ({ isOpen, onClose, currentLink, onLinkChange }) => {
  const [inputLink, setInputLink] = useState('');
  const [embedUrl, setEmbedUrl] = useState('');

  // แปลง Spotify Link/ID เป็น Embed URL
  useEffect(() => {
    const linkToUse = currentLink || '0vvXsWCC9xrXsKd4FyS8kM'; // Default Lofi Girl
    
    let id = '';
    if (linkToUse.includes('spotify.com')) {
      // Extract ID from URL like https://open.spotify.com/playlist/37i9dQZF1DWZeKCadgRdKQ
      const parts = linkToUse.split('/');
      const lastPart = parts[parts.length - 1];
      id = lastPart.split('?')[0];
    } else if (linkToUse.includes(':')) {
       // spotify:playlist:37i9dQZF1DWZeKCadgRdKQ
       const parts = linkToUse.split(':');
       id = parts[parts.length - 1];
    } else {
      id = linkToUse;
    }

    // Determine type (playlist, track, album) - default to playlist if unknown
    let type = 'playlist';
    if (linkToUse.includes('track')) type = 'track';
    if (linkToUse.includes('album')) type = 'album';

    setEmbedUrl(`https://open.spotify.com/embed/${type}/${id}?utm_source=generator&theme=0`);
  }, [currentLink]);

  const handleApplyCustomLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputLink.trim()) {
      onLinkChange(inputLink.trim());
      setInputLink('');
    }
  };

  return (
    <div className={`fixed inset-x-0 bottom-0 z-50 flex flex-col items-center justify-end sm:justify-center sm:inset-0 pointer-events-none`}>
      {/* Backdrop for mobile closing or desktop focus */}
      <div 
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} 
        onClick={onClose}
      ></div>

      {/* Content */}
      <div className={`w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden pointer-events-auto transform transition-transform duration-300 ease-out border-t-2 sm:border-2 border-green-500 ${isOpen ? 'translate-y-0' : 'translate-y-[120%]'}`}>
        
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-4 flex justify-between items-center text-white">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="animate-pulse">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.59 14.42c-.2.3-.57.4-.86.22-2.35-1.44-5.3-1.76-8.78-.96-.32.07-.65-.13-.73-.45-.07-.32.13-.65.45-.73 3.84-.88 7.12-.51 9.7 1.06.3.18.4.56.22.86zm1.2-3.15c-.24.4-.77.52-1.16.27-2.9-1.79-7.33-2.31-10.76-1.26-.44.13-.91-.12-1.04-.56-.13-.44.12-.91.56-1.04 3.93-1.2 8.91-.62 12.13 1.36.4.24.52.77.27 1.16zm.13-3.28c-3.48-2.07-9.22-2.26-12.54-1.25-.5.15-1.03-.13-1.18-.63-.15-.5.13-1.03.63-1.18 3.82-1.16 10.15-.94 14.17 1.45.45.27.6.85.33 1.3-.26.45-.85.6-1.3.33z"/>
            </svg>
            <h3 className="font-bold text-lg">Spotify Player</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors" title="ย่อหน้าต่าง (เพลงยังเล่นอยู่)">
            {/* ไอคอน Chevron Down สื่อถึงการย่อ */}
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        <div className="p-4 bg-gray-50">
          {/* Player */}
          <div className="rounded-xl overflow-hidden shadow-md bg-black mb-4 h-[152px]">
             <iframe 
               src={embedUrl} 
               width="100%" 
               height="152" 
               frameBorder="0" 
               allowFullScreen 
               allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
               loading="lazy"
               title="Spotify"
             ></iframe>
          </div>

          {/* Quick Select */}
          <div className="mb-4">
            <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">เพลย์ลิสต์แนะนำ</label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => onLinkChange(preset.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                     embedUrl.includes(preset.id) 
                     ? 'bg-green-100 text-green-700 border-green-200 shadow-sm' 
                     : 'bg-white text-gray-600 border-gray-200 hover:border-green-300'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Link */}
          <form onSubmit={handleApplyCustomLink} className="relative">
             <input
               type="text"
               value={inputLink}
               onChange={(e) => setInputLink(e.target.value)}
               placeholder="วางลิงก์ Spotify ที่นี่..."
               className="w-full pl-4 pr-12 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400"
             />
             <button 
               type="submit"
               disabled={!inputLink}
               className="absolute right-1 top-1 p-1 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
             >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
               </svg>
             </button>
          </form>
          <p className="text-[10px] text-gray-400 mt-2 text-center">
             
          </p>
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
