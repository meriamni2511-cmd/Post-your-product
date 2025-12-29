
import React, { useState } from 'react';
import { GeneratedPoster } from '../types';

interface ShareModalProps {
  poster: GeneratedPoster;
  onClose: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({ poster, onClose }) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = window.location.href; // In a real app, this would be a permalink to the generated asset

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const socialPlatforms = [
    {
      name: 'Twitter',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
      color: 'hover:bg-blue-400',
      action: () => window.open(`https://twitter.com/intent/tweet?text=Check out my new marketing poster for ${poster.location}!&url=${encodeURIComponent(shareUrl)}`, '_blank')
    },
    {
      name: 'Facebook',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
      ),
      color: 'hover:bg-blue-600',
      action: () => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank')
    },
    {
      name: 'LinkedIn',
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
      color: 'hover:bg-blue-700',
      action: () => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank')
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}>
      <div 
        className="glass-panel w-full max-w-md rounded-3xl p-8 space-y-6 border-white/10 shadow-2xl relative animate-in zoom-in-95 duration-300"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="space-y-2">
          <h3 className="text-2xl font-bold">Share your Campaign</h3>
          <p className="text-slate-400 text-sm">Spread the word about your new {poster.location} ad placement.</p>
        </div>

        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-900 border border-white/5">
          <img src={poster.url} alt={poster.location} className="w-full h-full object-cover" />
        </div>

        <div className="space-y-4">
          <div className="flex gap-4">
            {socialPlatforms.map(platform => (
              <button
                key={platform.name}
                onClick={platform.action}
                className={`flex-1 flex flex-col items-center justify-center gap-2 py-4 rounded-2xl bg-slate-800/50 border border-white/5 transition-all ${platform.color} group`}
              >
                <div className="text-slate-300 group-hover:text-white transition-colors">
                  {platform.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-white transition-colors">
                  {platform.name}
                </span>
              </button>
            ))}
          </div>

          <div className="relative group">
            <input 
              type="text" 
              readOnly 
              value={shareUrl}
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-xs text-slate-400 font-mono focus:outline-none"
            />
            <button 
              onClick={copyToClipboard}
              className={`absolute right-2 top-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${copied ? 'bg-green-500 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-500/20'}`}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
