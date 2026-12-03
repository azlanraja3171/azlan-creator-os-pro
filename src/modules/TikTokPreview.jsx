import React, { useRef, useState } from 'react';
import {
  Heart, MessageCircle, Bookmark, Share2, Music2, Plus, Radio, Search,
  Upload, Play, Pause, Sparkles, Scissors, Eye, EyeOff
} from 'lucide-react';

const FEEDS = ['Explore', 'Following', 'Friends', 'For You'];

export default function TikTokPreview({
  profile, mediaState, setMediaState, overlayText, onOpenEditor, onOpenLive, onNotify
}) {
  const [activeFeed, setActiveFeed] = useState('For You');
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showSafeOverlay, setShowSafeOverlay] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [caption, setCaption] = useState('Line 1 search phrase + honest takeaway #ukcreator #tips');
  const [soundTitle, setSoundTitle] = useState('Original Sound · Studio Mix');
  const fileRef = useRef(null);
  const vidRef = useRef(null);

  const handleUpload = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (mediaState.url) URL.revokeObjectURL(mediaState.url);
    const url = URL.createObjectURL(f);
    const type = f.type.startsWith('video/') ? 'video' : 'image';
    setMediaState({ type, url, name: f.name });
    setIsPlaying(false);
    onNotify(`Loaded ${type} into 9:16 TikTok Preview`, 'local');
  };

  const togglePlay = () => {
    const v = vidRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleLabel = profile.creatorName ? `@${profile.creatorName.replace(/^@/, '')}` : '@yourhandle';

  return (
    <div className="flex flex-col items-center gap-3">
      <input ref={fileRef} type="file" accept="video/*,image/*" onChange={handleUpload} className="hidden" />

      {/* Authentic 9:16 TikTok Mobile Viewport Simulator */}
      <div className="relative w-full max-w-[390px] aspect-[9/16] rounded-[28px] overflow-hidden border border-[var(--border-subtle)] bg-black shadow-2xl select-none">
        {/* Background Media */}
        {mediaState.type === 'video' && mediaState.url ? (
          <video
            ref={vidRef}
            src={mediaState.url}
            loop
            playsInline
            onClick={togglePlay}
            className="absolute inset-0 w-full h-full object-cover cursor-pointer"
          />
        ) : mediaState.type === 'image' && mediaState.url ? (
          <img
            src={mediaState.url}
            alt="TikTok preview"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-[#0e1326] to-black flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
              <Upload className="w-6 h-6 text-[#25f4ee]" />
            </div>
            <p className="text-sm font-semibold text-white">9:16 TikTok FYP Simulator</p>
            <p className="text-xs text-slate-400 mt-1 max-w-[240px]">
              Load a video or photo to test exact TikTok UI placement, right-rail clearance, and bilingual text overlays.
            </p>
            <button
              onClick={() => fileRef.current?.click()}
              className="mt-4 px-4 py-2 rounded-full bg-[#fe2c55] text-white text-xs font-semibold shadow-lg"
            >
              Load Video / Photo
            </button>
          </div>
        )}

        {/* Top TikTok Bar: LIVE button + Swipeable Feeds + Search */}
        <div className="absolute top-0 inset-x-0 z-20 pt-3 px-3.5 pb-6 bg-gradient-to-b from-black/75 to-transparent flex items-center justify-between text-white">
          <button
            onClick={onOpenLive}
            className="px-2 py-1 rounded-md bg-white/10 backdrop-blur-sm border border-white/15 text-[10px] font-bold tracking-wider flex items-center gap-1"
          >
            <Radio className="w-3 h-3 text-[#fe2c55]" /> LIVE
          </button>

          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
            {FEEDS.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFeed(f)}
                className={`text-xs font-semibold whitespace-nowrap pb-0.5 transition ${
                  activeFeed === f ? 'text-white border-b-2 border-white' : 'text-white/60'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowSafeOverlay((v) => !v)}
            aria-label="Toggle safe zone guide"
            className="p-1.5 rounded-full bg-white/10 backdrop-blur-sm"
          >
            {showSafeOverlay ? <Eye className="w-3.5 h-3.5 text-[#25f4ee]" /> : <EyeOff className="w-3.5 h-3.5 text-white/70" />}
          </button>
        </div>

        {/* Center Safe-Zone Guide + Live Bilingual Text Preview */}
        {showSafeOverlay && (
          <div className="absolute top-14 left-3 right-16 bottom-36 z-10 border border-dashed border-[#25f4ee]/50 rounded-xl pointer-events-none flex flex-col items-center justify-center p-3 text-center">
            <span className="absolute top-1.5 left-2 text-[9px] uppercase tracking-wider text-[#25f4ee]/80 font-semibold">
              9:16 Safe Zone
            </span>
            <div className="bg-black/60 backdrop-blur-xs px-3 py-2 rounded-xl max-w-full">
              <p className="text-sm font-bold text-white leading-snug">{overlayText.en || 'English Hook Overlay'}</p>
              <p className="urdu-nastaliq text-base text-[#e0e7ff] mt-0.5">{overlayText.ur || 'اردو نستعلیق اوورلے'}</p>
            </div>
          </div>
        )}

        {/* Center Play Indicator for Video */}
        {mediaState.type === 'video' && !isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white z-20"
            aria-label="Play preview"
          >
            <Play className="w-6 h-6 ml-0.5" />
          </button>
        )}

        {/* Right-Side Floating TikTok Action Rail */}
        <div className="absolute right-2.5 bottom-20 z-20 flex flex-col items-center gap-4 text-white">
          <div className="relative">
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#fe2c55] to-[#25f4ee] p-[2px]">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-xs font-bold">
                {(profile.creatorName || 'Z').slice(0, 1).toUpperCase()}
              </div>
            </div>
            <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#fe2c55] flex items-center justify-center">
              <Plus className="w-3 h-3 text-white" />
            </span>
          </div>

          <button onClick={() => setLiked((v) => !v)} className="flex flex-col items-center gap-0.5">
            <Heart className={`w-7 h-7 drop-shadow ${liked ? 'fill-[#fe2c55] text-[#fe2c55]' : 'text-white'}`} />
            <span className="text-[10px] font-semibold">{liked ? '12.5K' : '12.4K'}</span>
          </button>

          <button onClick={() => onNotify('Simulated Comment Drawer check', 'local')} className="flex flex-col items-center gap-0.5">
            <MessageCircle className="w-7 h-7 drop-shadow" />
            <span className="text-[10px] font-semibold">348</span>
          </button>

          <button onClick={() => setSaved((v) => !v)} className="flex flex-col items-center gap-0.5">
            <Bookmark className={`w-7 h-7 drop-shadow ${saved ? 'fill-amber-400 text-amber-400' : 'text-white'}`} />
            <span className="text-[10px] font-semibold">{saved ? '2,105' : '2,104'}</span>
          </button>

          <button onClick={() => onNotify('Share rail clear of overlay', 'local')} className="flex flex-col items-center gap-0.5">
            <Share2 className="w-6 h-6 drop-shadow" />
            <span className="text-[10px] font-semibold">892</span>
          </button>

          <div className="w-10 h-10 rounded-full bg-slate-900 border-4 border-slate-700 flex items-center justify-center spin-disc">
            <Music2 className="w-4 h-4 text-[#25f4ee]" />
          </div>
        </div>

        {/* Bottom Caption & Sound Bar */}
        <div className="absolute bottom-0 inset-x-0 z-20 p-3.5 pr-16 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white">
          <p className="text-xs font-bold">{handleLabel}</p>
          <p className="text-[11px] text-white/90 line-clamp-2 mt-0.5">{caption}</p>
          <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-white/80">
            <Music2 className="w-3 h-3 shrink-0" />
            <span className="truncate">{soundTitle}</span>
          </div>
        </div>
      </div>

      {/* Quick Action Strip under 9:16 Preview */}
      <div className="w-full max-w-[390px] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5">
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => fileRef.current?.click()}
            className="py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-[#25f4ee]" /> Media
          </button>
          <button
            onClick={onOpenEditor}
            className="py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium flex items-center justify-center gap-1.5"
          >
            <Scissors className="w-3.5 h-3.5" /> Edit in NLE
          </button>
          <button
            onClick={onOpenLive}
            className="py-2 rounded-xl bg-[#fe2c55] text-white text-xs font-medium flex items-center justify-center gap-1.5"
          >
            <Radio className="w-3.5 h-3.5" /> Go LIVE
          </button>
        </div>

        <input
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Test how your caption sits at the bottom of TikTok..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs outline-none focus:border-indigo-500"
        />
      </div>
    </div>
  );
}
