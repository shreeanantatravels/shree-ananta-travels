"use client";
import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion } from 'motion/react';
import {
  Video,
  Sparkles,
  BadgeCheck,
  Volume2,
  VolumeX,
  Star,
  ShieldCheck,
  ArrowUpRight,
  Play,
  Compass,
} from 'lucide-react';
import { Testimonials } from './Testimonials';
import { getCloudinaryVideoPoster } from '../utils/cloudinary';

interface VideoTestimonialItem {
  id: string;
  customerName: string;
  destination?: string;
  rating: number;
  videoUrl: string;
  posterUrl?: string;
  initials: string;
  isYouTube: boolean;
  embedUrl?: string;
}

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{6,})/);
  return match ? match[1] : null;
}

function SoundBars({ active }: { active: boolean }) {
  return (
    <span className="inline-flex items-end gap-[2.5px] h-3.5" aria-hidden="true">
      <span
        className={`w-[2.5px] rounded-full bg-current transition-all duration-300 ${
          active ? 'animate-[bounce_0.75s_ease-in-out_infinite] h-3.5' : 'h-1.5 opacity-70'
        }`}
      />
      <span
        className={`w-[2.5px] rounded-full bg-current transition-all duration-300 ${
          active ? 'animate-[bounce_0.6s_ease-in-out_0.15s_infinite] h-2' : 'h-3 opacity-70'
        }`}
      />
      <span
        className={`w-[2.5px] rounded-full bg-current transition-all duration-300 ${
          active ? 'animate-[bounce_0.85s_ease-in-out_0.25s_infinite] h-3.5' : 'h-2 opacity-70'
        }`}
      />
      <span
        className={`w-[2.5px] rounded-full bg-current transition-all duration-300 ${
          active ? 'animate-[bounce_0.65s_ease-in-out_0.35s_infinite] h-2.5' : 'h-1.5 opacity-70'
        }`}
      />
    </span>
  );
}

export function VideoTestimonials() {
  const [apiTestimonials, setApiTestimonials] = useState<any[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [startedIds, setStartedIds] = useState<Record<string, boolean>>({});
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const iframeRefs = useRef<Record<string, HTMLIFrameElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  useEffect(() => {
    fetch('/api/testimonials')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data?.length > 0) {
          setApiTestimonials(data.data);
        } else {
          setApiTestimonials([]);
        }
      })
      .catch(() => setApiTestimonials([]));
  }, []);

  const videoTestimonials: VideoTestimonialItem[] = useMemo(() => {
    if (!apiTestimonials) return [];
    return apiTestimonials
      .filter((t) => !!t.videoUrl)
      .map((t) => {
        const ytId = getYouTubeId(t.videoUrl);
        return {
          id: t._id,
          customerName: t.customerName || '',
          destination: t.destination || '',
          rating: t.rating || 5,
          videoUrl: t.videoUrl,
          posterUrl: ytId ? undefined : getCloudinaryVideoPoster(t.videoUrl, 640),
          initials: t.customerName
            ? t.customerName
                .split(' ')
                .map((n: string) => n[0])
                .join('')
                .toUpperCase()
            : 'AT',
          isYouTube: !!ytId,
          embedUrl: ytId
            ? `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&rel=0&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(origin)}`
            : undefined,
        };
      });
  }, [apiTestimonials, origin]);

  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (!el) return;
      el.muted = id !== activeId;
    });
    Object.entries(iframeRefs.current).forEach(([id, el]) => {
      if (!el?.contentWindow) return;
      const cmd = id === activeId ? 'unMute' : 'mute';
      el.contentWindow.postMessage(JSON.stringify({ event: 'command', func: cmd, args: [] }), '*');
    });
  }, [activeId]);

  const toggleAudio = useCallback((id: string) => {
    setStartedIds((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
    setActiveId((prev) => (prev === id ? null : id));
  }, []);

  useEffect(() => {
    if (!activeId) return;
    const el = cardRefs.current[activeId];
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setActiveId((prev) => (prev === activeId ? null : prev));
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeId]);

  const hasTextTestimonials = !!apiTestimonials?.some((t) => !!t.review && !!t.customerName);
  const isFewVideos = videoTestimonials.length > 0 && videoTestimonials.length <= 2;

  if (!apiTestimonials || (videoTestimonials.length === 0 && !hasTextTestimonials)) {
    return null;
  }

  return (
    <section
      id="video-reviews"
      className="relative py-20 lg:py-24 bg-gradient-to-b from-amber-50/35 via-white to-slate-50/70 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 overflow-hidden"
    >
      {/* Subtle Theme Ambient Glow Blobs (Matches Brand Theme) */}
      <div
        className="pointer-events-none absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full opacity-[0.11] blur-[120px]"
        style={{ background: 'var(--theme-primary)' }}
      />
      <div
        className="pointer-events-none absolute top-1/3 -right-24 w-[400px] h-[400px] rounded-full opacity-[0.10] blur-[120px]"
        style={{ background: 'var(--theme-secondary)' }}
      />

      {/* Subtle Radial Texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.28] dark:opacity-[0.12]"
        style={{
          backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          color: 'var(--theme-primary)',
          maskImage: 'radial-gradient(ellipse 70% 55% at 50% 45%, black 0%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 55% at 50% 45%, black 0%, transparent 75%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div
          className={
            isFewVideos
              ? 'grid grid-cols-1 lg:grid-cols-12 items-center gap-12 lg:gap-10 mb-16'
              : ''
          }
        >
          {/* ━━━ Left / Header Column with First-Scroll Reveal ━━━ */}
          <div
            className={
              isFewVideos
                ? 'lg:col-span-5 text-center lg:text-left'
                : 'text-center max-w-3xl mx-auto mb-12'
            }
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--theme-primary)]/10 border border-[var(--theme-primary)]/25 text-[var(--theme-primary)] text-[11px] font-extrabold uppercase tracking-widest mb-5 shadow-2xs"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--theme-primary)] opacity-70" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--theme-primary)]" />
              </span>
              <Video className="w-3.5 h-3.5" />
              <span>In Their Own Words</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="relative mb-6"
              style={{ fontFamily: 'var(--font-montserrat), var(--font-poppins), sans-serif' }}
            >
              <span className="block text-xl sm:text-2xl lg:text-[1.6rem] font-semibold text-gray-500 dark:text-gray-400 tracking-[-0.015em] mb-1.5">
                What{' '}
                <span className="font-extrabold text-gray-900 dark:text-white underline decoration-[var(--theme-primary)]/45 decoration-2 underline-offset-4">
                  Travelers
                </span>{' '}
                Have
              </span>
              <span className="block text-4xl sm:text-5xl lg:text-[3.2rem] font-black leading-[1.06] tracking-[-0.035em] text-gray-900 dark:text-white">
                To Say{' '}
                <span className="relative inline-block">
                  <span
                    className="text-transparent bg-clip-text italic pr-1"
                    style={{ backgroundImage: 'var(--theme-gradient)' }}
                  >
                    About Us
                  </span>
                  <svg
                    className="absolute left-0 -bottom-2.5 w-full h-3 overflow-visible pointer-events-none"
                    viewBox="0 0 220 12"
                    preserveAspectRatio="none"
                    fill="none"
                  >
                    <motion.path
                      d="M3 8.5C58 2.5 162 2 217 7.5"
                      stroke="url(#video-heading-stroke)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.85, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    />
                    <defs>
                      <linearGradient id="video-heading-stroke" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="var(--theme-primary)" />
                        <stop offset="100%" stopColor="var(--theme-secondary)" />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className={`text-gray-600 dark:text-gray-300 text-sm sm:text-[15.5px] font-normal leading-relaxed tracking-[-0.01em] mb-7 ${
                isFewVideos ? 'max-w-lg mx-auto lg:mx-0' : 'max-w-2xl mx-auto'
              }`}
              style={{ fontFamily: 'var(--font-poppins), sans-serif' }}
            >
              Real travelers, back from their trips, sharing their honest holiday experience — unfiltered and on camera.
            </motion.p>

            {/* Light Glass Bento Cards + Reel Selector */}
            {isFewVideos && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3.5 max-w-md mx-auto lg:mx-0"
              >
                {/* 2 Modern Mini Trust Tiles matching website colors */}
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="rounded-2xl bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/80 dark:border-gray-800 p-4 shadow-sm hover:shadow-md hover:border-[var(--theme-primary)]/40 transition-all">
                    <div className="flex items-center gap-0.5 text-amber-400 mb-1.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <div className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">
                      5.0 / 5 Rating
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                      Verified Guest Reviews
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/80 dark:border-gray-800 p-4 shadow-sm hover:shadow-md hover:border-[var(--theme-primary)]/40 transition-all">
                    <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-1.5 border border-emerald-200/60 dark:border-emerald-800/50">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="text-lg font-extrabold text-gray-900 dark:text-white tracking-tight">
                      100% Authentic
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                      Real Camera Stories
                    </p>
                  </div>
                </div>

                {/* Interactive Story Dock + Plan Trip CTA */}
                <div className="rounded-2xl bg-white/90 dark:bg-gray-900/90 backdrop-blur-xl border border-gray-200/80 dark:border-gray-800 p-3 shadow-sm flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {videoTestimonials.map((item, idx) => {
                      const isPlaying = activeId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleAudio(item.id)}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            isPlaying
                              ? 'text-white border-transparent shadow-md scale-[1.03]'
                              : 'bg-slate-50 dark:bg-gray-800 hover:bg-amber-50/70 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-200/80 dark:border-gray-700'
                          }`}
                          style={isPlaying ? { background: 'var(--theme-gradient)' } : undefined}
                        >
                          {isPlaying ? (
                            <SoundBars active={true} />
                          ) : (
                            <Play className="w-3 h-3 fill-current text-[var(--theme-primary)]" />
                          )}
                          <span>{item.customerName || `Story 0${idx + 1}`}</span>
                        </button>
                      );
                    })}
                  </div>

                  <a
                    href="#plan-tour"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-extrabold text-white shadow-sm hover:opacity-95 transition-opacity ml-auto"
                    style={{ background: 'var(--theme-gradient)' }}
                  >
                    <span>Plan Your Trip</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            )}
          </div>

          {/* ━━━ Right / Unique First-Scroll Stacked-to-Spread Reel Showcase ━━━ */}
          {videoTestimonials.length > 0 && (
            <div
              className={
                isFewVideos
                  ? 'lg:col-span-7 flex flex-col sm:flex-row justify-center lg:justify-end items-center gap-7 sm:gap-7 lg:gap-8 py-4 lg:py-8'
                  : 'flex flex-wrap justify-center items-center gap-7 sm:gap-8 py-4'
              }
            >
              {videoTestimonials.map((item, index) => {
                const isUnmuted = activeId === item.id;
                const hasOtherPlaying = activeId !== null && !isUnmuted;

                // Unique first-scroll entrance: starts tightly stacked & tilted like travel cards, springs apart cleanly on scroll!
                const initialOffset = isFewVideos
                  ? index % 2 === 0
                    ? { opacity: 0, x: 45, y: 65, scale: 0.84, rotate: -9 }
                    : { opacity: 0, x: -45, y: 85, scale: 0.84, rotate: 9 }
                  : { opacity: 0, y: 60, scale: 0.88, rotate: index % 2 === 0 ? -5 : 5 };

                const targetRestingPose = isUnmuted
                  ? { opacity: 1, x: 0, y: -8, scale: 1.04, rotate: 0 }
                  : hasOtherPlaying
                    ? {
                        opacity: 0.82,
                        x: 0,
                        y: index % 2 === 0 ? -4 : 16,
                        scale: 0.96,
                        rotate: index % 2 === 0 ? -1.5 : 1.5,
                      }
                    : {
                        opacity: 1,
                        x: 0,
                        y: isFewVideos ? (index % 2 === 0 ? -12 : 16) : index % 2 === 0 ? -6 : 10,
                        scale: 1,
                        rotate: isFewVideos ? (index % 2 === 0 ? -2 : 2) : 0,
                      };

                return (
                  <motion.div
                    key={item.id}
                    initial={initialOffset}
                    whileInView={targetRestingPose}
                    whileHover={{
                      y: -14,
                      rotate: 0,
                      scale: isUnmuted ? 1.04 : 1.02,
                      opacity: 1,
                    }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      type: 'spring',
                      stiffness: 115,
                      damping: 16,
                      delay: index * 0.14,
                    }}
                    className={`group relative ${isUnmuted ? 'z-20' : 'z-10'}`}
                  >
                    {/* Theme Soft Ambient Glow Behind Card */}
                    <div
                      className={`absolute -inset-3 rounded-[38px] blur-2xl transition-opacity duration-500 pointer-events-none ${
                        isUnmuted ? 'opacity-45' : 'opacity-0 group-hover:opacity-30'
                      }`}
                      style={{ background: 'var(--theme-gradient)' }}
                    />

                    {/* Crisp Light / Theme Gradient Frame */}
                    <div
                      ref={(el) => {
                        cardRefs.current[item.id] = el;
                      }}
                      className={`relative rounded-[32px] p-[3px] transition-all duration-300 shadow-[0_24px_55px_-16px_rgba(15,23,42,0.22)] group-hover:shadow-[0_32px_70px_-16px_rgba(15,23,42,0.3)] ${
                        isUnmuted
                          ? 'ring-2 ring-[var(--theme-primary)]/40'
                          : 'bg-gradient-to-br from-amber-200/80 via-white to-gray-200/90 dark:from-gray-700 dark:via-gray-800 dark:to-gray-700'
                      }`}
                      style={isUnmuted ? { background: 'var(--theme-gradient)' } : undefined}
                    >
                      <div
                        onClick={() => toggleAudio(item.id)}
                        className={`relative cursor-pointer aspect-[9/16] rounded-[29px] overflow-hidden bg-slate-900 ${
                          isFewVideos
                            ? 'w-[255px] sm:w-[270px] xl:w-[295px]'
                            : 'w-56 sm:w-64 md:w-72'
                        }`}
                      >
                        {/* Media Layer (Poster first to avoid downloading heavy MP4s until clicked) */}
                        {item.isYouTube ? (
                          <iframe
                            ref={(el) => {
                              iframeRefs.current[item.id] = el;
                            }}
                            src={item.embedUrl}
                            title={`${item.customerName || 'Traveler'} testimonial`}
                            loading="lazy"
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            allow="autoplay; encrypted-media"
                          />
                        ) : startedIds[item.id] ? (
                          <video
                            ref={(el) => {
                              videoRefs.current[item.id] = el;
                            }}
                            src={item.videoUrl}
                            poster={item.posterUrl}
                            autoPlay
                            muted={activeId !== item.id}
                            loop
                            playsInline
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        ) : item.posterUrl ? (
                          <img
                            src={item.posterUrl}
                            alt={`${item.customerName || 'Traveler'} video testimonial`}
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <video
                            src={item.videoUrl}
                            preload="none"
                            muted
                            playsInline
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}

                        {/* Subtle Top & Bottom Legibility Vignette */}
                        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/80 pointer-events-none" />

                        {/* Top Bar: Numbered Verified Pill + Audio Button */}
                        <div className="absolute top-3.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold tracking-wide shadow-sm">
                            <span className="text-amber-300 font-black">0{index + 1}</span>
                            <span className="w-1 h-1 rounded-full bg-white/40" />
                            <BadgeCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                            <span>Verified Traveler</span>
                          </div>

                          <div className="relative flex-shrink-0">
                            {!isUnmuted && (
                              <span className="absolute inset-0 rounded-full bg-white/45 animate-ping" />
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleAudio(item.id);
                              }}
                              className={`relative w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center text-white transition-all cursor-pointer shadow-md ${
                                isUnmuted
                                  ? 'border-white/40 scale-110'
                                  : 'bg-black/45 border-white/20 hover:bg-black/70'
                              }`}
                              style={isUnmuted ? { background: 'var(--theme-gradient)' } : undefined}
                              aria-label={isUnmuted ? 'Mute video' : 'Unmute video'}
                            >
                              {isUnmuted ? (
                                <Volume2 className="w-4 h-4" />
                              ) : (
                                <VolumeX className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Center Play / Audio Cue */}
                        {!isUnmuted && (
                          <div
                            className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-300 ${
                              !item.isYouTube && !startedIds[item.id]
                                ? 'opacity-100 scale-100'
                                : 'opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100'
                            }`}
                          >
                            <div className="px-4 py-2 rounded-full bg-black/55 backdrop-blur-md border border-white/25 flex items-center gap-2 text-white text-xs font-bold shadow-xl">
                              {!item.isYouTube && !startedIds[item.id] ? (
                                <>
                                  <Play className="w-4 h-4 text-amber-300 fill-current" />
                                  <span>Watch story</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-4 h-4 text-amber-300" />
                                  <span>Tap for sound</span>
                                </>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Bottom Frosted Story Caption Dock */}
                        <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none">
                          <div className="rounded-2xl bg-black/45 backdrop-blur-md border border-white/20 px-3.5 py-2.5 flex items-center justify-between gap-2.5 shadow-lg">
                            <div className="min-w-0">
                              <div className="flex items-center gap-0.5 text-amber-400 mb-0.5">
                                {[...Array(item.rating || 5)].map((_, i) => (
                                  <Star key={i} className="w-2.5 h-2.5 fill-current" />
                                ))}
                              </div>
                              {item.customerName ? (
                                <>
                                  <p className="text-white text-xs sm:text-sm font-bold truncate leading-tight">
                                    {item.customerName}
                                  </p>
                                  {item.destination && (
                                    <p className="text-white/75 text-[11px] truncate flex items-center gap-1">
                                      <Compass className="w-2.5 h-2.5 flex-shrink-0" />
                                      {item.destination}
                                    </p>
                                  )}
                                </>
                              ) : (
                                <p className="text-white text-xs font-bold truncate leading-tight">
                                  Guest Story #{index + 1}
                                </p>
                              )}
                            </div>

                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap flex-shrink-0 border ${
                                isUnmuted
                                  ? 'bg-emerald-500/90 text-white border-emerald-300/40'
                                  : 'bg-white/15 text-white border-white/20'
                              }`}
                            >
                              {isUnmuted ? (
                                <>
                                  <SoundBars active={true} />
                                  <span>Playing</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3 h-3 text-amber-300" />
                                  <span>Tap for sound</span>
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Written Reviews Section */}
        {hasTextTestimonials && (
          <div
            className={
              videoTestimonials.length > 0
                ? 'pt-8 border-t border-gray-200/80 dark:border-gray-800/80'
                : ''
            }
          >
            <Testimonials embedded />
          </div>
        )}
      </div>
    </section>
  );
}
