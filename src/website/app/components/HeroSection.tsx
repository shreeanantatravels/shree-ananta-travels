"use client";
import React, { useState, useEffect, useMemo, useRef, memo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAgent } from '../context/AgentContext';
import { toDestinationSlug } from '@/lib/utils/slugify';

/* ── Cloudinary Image Optimization Helpers ────────────────────────── */
const getOptimizedCloudinaryUrl = (url: string, width = 1920) => {
  if (!url || typeof url !== 'string') return url;
  if (url.includes('res.cloudinary.com') && url.includes('/image/upload/')) {
    if (!url.includes('/image/upload/f_auto') && !url.includes('/image/upload/w_')) {
      return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width}/`);
    }
  }
  return url;
};

const getCloudinarySrcSet = (url: string) => {
  if (!url || typeof url !== 'string' || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return undefined;
  }
  return `${getOptimizedCloudinaryUrl(url, 640)} 640w, ${getOptimizedCloudinaryUrl(url, 1080)} 1080w, ${getOptimizedCloudinaryUrl(url, 1920)} 1920w`;
};

/* ── Isolated Typewriter Search Input (Prevents HeroSection Re-renders) ── */
const DEFAULT_SEARCH_PHRASES = [
  "Search 'Kashmir Packages'...",
  "Search 'Maldives Water Villas'...",
  "Search 'Dubai Luxury Tour'...",
  "Search 'Kailash Mansarovar Yatra'...",
  "Search 'Goa Beach Resort'...",
  "Search 'Kerala Backwaters'...",
  "Search 'Switzerland Alps'...",
  "Search destinations, holiday packages..."
];

interface AnimatedSearchInputProps {
  value: string;
  onChange: (val: string) => void;
  onFocus: () => void;
  className: string;
  fallbackPlaceholder?: string;
  phrases?: string[];
}

const AnimatedSearchInput = memo(function AnimatedSearchInput({
  value,
  onChange,
  onFocus,
  className,
  fallbackPlaceholder = "Search destinations, packages...",
  phrases = DEFAULT_SEARCH_PHRASES,
}: AnimatedSearchInputProps) {
  const [animatedPlaceholder, setAnimatedPlaceholder] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = phrases[phraseIndex] || fallbackPlaceholder;
    let speed = isDeleting ? 35 : 70;

    if (!isDeleting && animatedPlaceholder === currentPhrase) {
      speed = 2200;
    } else if (isDeleting && animatedPlaceholder === '') {
      speed = 300;
    }

    const timer = setTimeout(() => {
      if (isDeleting && animatedPlaceholder === '') {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % phrases.length);
      } else if (!isDeleting && animatedPlaceholder !== currentPhrase) {
        setAnimatedPlaceholder(currentPhrase.slice(0, animatedPlaceholder.length + 1));
      } else if (isDeleting && animatedPlaceholder !== '') {
        setAnimatedPlaceholder(currentPhrase.slice(0, animatedPlaceholder.length - 1));
      } else if (!isDeleting && animatedPlaceholder === currentPhrase) {
        setIsDeleting(true);
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [animatedPlaceholder, isDeleting, phraseIndex, phrases, fallbackPlaceholder]);

  return (
    <input
      type="text"
      value={value}
      onFocus={onFocus}
      onChange={(e) => onChange(e.target.value)}
      placeholder={animatedPlaceholder || fallbackPlaceholder}
      className={className}
    />
  );
});

export function HeroSection() {
  const router = useRouter();
  const { themeConfig, layoutVariant } = useTheme();
  const { packages, siteConfig, isLoading } = useAgent();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Dynamic Title & Subtitle with fallbacks
  const heroHeading = siteConfig?.heroTitle?.trim() || 'Shree Ananta Travels — Kailash Yatra & Curated Holiday Tour Packages';
  const heroSubtitle = siteConfig?.heroSubtitle?.trim() || 'Customized tour packages across domestic and international destinations, plus Kailash Mansarovar and other yatras. Share your plan and get a quote within 2 hours.';

  const images = useMemo(() => {
    let list: string[] = [];
    if (siteConfig?.heroImages && siteConfig.heroImages.length > 0) {
      list = siteConfig.heroImages;
    } else if (isLoading) {
      list = ['/uploads/banners/isloarding.webp'];
    } else if (themeConfig?.heroImages?.length) {
      list = themeConfig.heroImages;
    } else {
      list = ['/uploads/banners/isloarding.webp'];
    }
    return list.map(img => img === '/uploads/banners/isloarding.png' ? '/uploads/banners/isloarding.webp' : img);
  }, [siteConfig?.heroImages, isLoading, themeConfig?.heroImages]);

  useEffect(() => {
    if (!images || images.length === 0) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);



  /* ── Compute Autocomplete Suggestions ────────────────────────────── */
  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: { type: 'destination' | 'package'; title: string; subtitle?: string; url: string; image?: string }[] = [];
    const seenLocations = new Set<string>();

    // 1. Matching package locations
    (packages || []).forEach(pkg => {
      if (!pkg.location) return;
      const loc = pkg.location.trim();
      const locLower = loc.toLowerCase();
      if (locLower.includes(q) && !seenLocations.has(locLower)) {
        seenLocations.add(locLower);
        const isKailash = locLower.includes('kailash');
        const cat = pkg.category === 'international' ? 'international' : 'domestic';
        const destSlug = toDestinationSlug(loc);
        const targetUrl = isKailash ? '/kailash-mansarovar' : `/${cat}/${destSlug}`;
        results.push({
          type: 'destination',
          title: loc,
          subtitle: `${pkg.category || 'Tour'} Destination`,
          url: targetUrl,
          image: pkg.imageUrl1,
        });
      }
    });

    // 2. Matching siteConfig destinations
    (siteConfig?.destinations || []).forEach(d => {
      if (!d.active) return;
      const loc = d.name.trim();
      const locLower = loc.toLowerCase();
      if (locLower.includes(q) && !seenLocations.has(locLower)) {
        seenLocations.add(locLower);
        const isKailash = locLower.includes('kailash');
        const cat = d.category === 'international' ? 'international' : 'domestic';
        const destSlug = toDestinationSlug(loc);
        const targetUrl = isKailash ? '/kailash-mansarovar' : `/${cat}/${destSlug}`;
        results.push({
          type: 'destination',
          title: loc,
          subtitle: `${d.category || 'Featured'} Destination`,
          url: targetUrl,
          image: d.image,
        });
      }
    });

    // 3. Matching package titles
    (packages || []).forEach(pkg => {
      if (!pkg.title) return;
      if (pkg.title.toLowerCase().includes(q) && results.length < 8) {
        results.push({
          type: 'package',
          title: pkg.title,
          subtitle: `${pkg.location} • ${pkg.duration}`,
          url: `/packages/${pkg.slug || pkg._id}`,
          image: pkg.imageUrl1,
        });
      }
    });

    return results.slice(0, 8);
  }, [searchQuery, packages, siteConfig]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) {
      router.push(`/packages?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/packages');
    }
  };

  /* ── Suggestions Dropdown JSX ────────────────────────────────────── */
  const renderSuggestionsDropdown = () => {
    if (!showSuggestions || suggestions.length === 0) return null;
    return (
      <div className="absolute top-full left-0 right-0 mt-3 bg-white dark:bg-gray-900 rounded-2xl shadow-[0_25px_60px_rgba(0,0,0,0.6)] border border-gray-200 dark:border-gray-800 overflow-hidden z-[999] divide-y divide-gray-100 dark:divide-gray-800 text-left">
        <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800/50 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest flex items-center justify-between">
          <span>Search Suggestions</span>
          <span>{suggestions.length} results</span>
        </div>
        <div className="max-h-72 overflow-y-auto">
          {suggestions.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                setShowSuggestions(false);
                setSearchQuery(item.title);
                router.push(item.url);
              }}
              className="flex items-center gap-3.5 px-4 py-3 hover:bg-blue-50/50 dark:hover:bg-gray-800/80 cursor-pointer transition-colors"
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 flex-shrink-0 flex items-center justify-center border border-gray-100 dark:border-gray-700">
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.title || "Travel Destination"} 
                    loading="lazy"
                    decoding="async"
                    width={40}
                    height={40}
                    className="w-full h-full object-cover" 
                  />
                ) : (
                  <span className="text-sm">{item.type === 'destination' ? '📍' : '✈️'}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-gray-900 dark:text-white truncate flex items-center gap-2">
                  <span>{item.title}</span>
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    item.type === 'destination' 
                      ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300' 
                      : 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                  }`}>
                    {item.type}
                  </span>
                </div>
                {item.subtitle && (
                  <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                    {item.subtitle}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const popularPlaces = [
    { label: 'Kashmir', href: '/domestic/kashmir' },
    { label: 'Maldives', href: '/international/maldives' },
    { label: 'Dubai', href: '/international/dubai' },
    { label: 'Goa', href: '/domestic/goa' },
    { label: 'Switzerland', href: '/international/switzerland' },
    { label: 'Kerala', href: '/domestic/kerala' },
  ];

  const renderPopularPlaces = (isDark = false) => (
    <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2 px-1">
      <span className={`text-[11px] font-semibold ${isDark ? 'text-[#f3d375]/90' : 'text-gray-500 dark:text-gray-400'}`}>
        Popular Places:
      </span>
      {popularPlaces.map((place) => (
        <Link
          key={place.label}
          href={place.href}
          onClick={() => setShowSuggestions(false)}
          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full transition-all border ${
            isDark
              ? 'bg-[#d4af37]/15 hover:bg-[#d4af37]/35 border-[#d4af37]/40 text-white'
              : 'bg-gray-100/90 dark:bg-gray-800/90 hover:bg-[var(--theme-primary)] hover:text-white border-gray-200/80 dark:border-gray-700 text-gray-700 dark:text-gray-200 shadow-2xs'
          }`}
        >
          {place.label}
        </Link>
      ))}
    </div>
  );


  const renderBannerImages = () => (
    <div className="relative w-full h-[180px] sm:h-[240px] md:h-[380px] lg:h-[400px] overflow-hidden">
      {images.map((image, index) => {
        const isLcp = index === 0;
        return (
          <img
            key={index}
            src={getOptimizedCloudinaryUrl(image, 1920)}
            srcSet={getCloudinarySrcSet(image)}
            sizes="100vw"
            alt={`Hero Banner ${index + 1}`}
            loading={isLcp ? "eager" : "lazy"}
            fetchPriority={isLcp ? "high" : "low"}
            decoding="async"
            width={1920}
            height={400}
            className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ${
              index === currentImageIndex
                ? 'opacity-100 z-10'
                : 'opacity-0 z-0 pointer-events-none'
            }`}
          />
        );
      })}
      {/* Semantic H1 for Google Search & Screen Readers */}
      <h1 className="sr-only">
        {heroHeading || 'Shree Ananta Travels - Kailash and Adi Kailash Yatra Agency in India'}
      </h1>
    </div>
  );

  if (layoutVariant === 'centered') {
    return (
      <div className="relative z-30 w-full bg-gray-50 dark:bg-gray-900 pb-2">
        {/* Banner Image Container */}
        <section className="relative w-full h-[180px] sm:h-[240px] md:h-[380px] lg:h-[400px] overflow-hidden">
          {renderBannerImages()}
        </section>

        {/* Search Bar - Compact Theme Glassmorphism */}
        <div className="relative z-40 max-w-2xl md:max-w-3xl mx-auto px-3 sm:px-4 -mt-4 sm:-mt-6 md:-mt-8">
          <div ref={searchRef} className="relative">
            <form onSubmit={handleSearchSubmit} className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-[0_15px_35px_rgba(0,0,0,0.15)] rounded-xl sm:rounded-2xl md:rounded-3xl border border-gray-100 dark:border-gray-800 p-1.5 sm:p-2.5">
              <div className="flex flex-row items-center gap-1.5 sm:gap-2">
                <div className="flex-1 flex items-center bg-gray-50 dark:bg-gray-800/80 rounded-lg sm:rounded-xl md:rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 w-full border border-gray-200 dark:border-gray-700 focus-within:border-[var(--theme-primary)] transition-all">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-gray-400 mr-2 flex-shrink-0" />
                  <AnimatedSearchInput
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(val) => {
                      setSearchQuery(val);
                      setShowSuggestions(true);
                    }}
                    fallbackPlaceholder="Search destinations, packages..."
                    className="w-full bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 text-xs md:text-sm font-medium"
                  />
                </div>
                <button type="submit" className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] text-white font-extrabold px-3.5 py-1.5 sm:px-6 sm:py-2.5 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-all text-[11px] sm:text-xs uppercase tracking-wider flex-shrink-0">
                  Search
                </button>
              </div>
              {renderPopularPlaces()}
            </form>
            {renderSuggestionsDropdown()}
          </div>
        </div>

      </div>
    );
  }

  if (layoutVariant === 'left-aligned') {
    return (
      <div className="relative z-30 w-full bg-gray-50 dark:bg-gray-900 pb-2">
        {/* Banner Image Container */}
        <section className="relative w-full h-[180px] sm:h-[240px] md:h-[380px] lg:h-[400px] overflow-hidden">
          {renderBannerImages()}
        </section>

        {/* Search Bar - Compact Theme Glassmorphism */}
        <div className="relative z-40 max-w-2xl md:max-w-3xl mx-auto px-3 sm:px-4 -mt-4 sm:-mt-6 md:-mt-8">
          <div ref={searchRef} className="relative">
            <form onSubmit={handleSearchSubmit} className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-[0_15px_35px_rgba(0,0,0,0.15)] rounded-xl sm:rounded-2xl md:rounded-3xl border border-gray-100 dark:border-gray-800 p-1.5 sm:p-2.5">
              <div className="flex flex-row items-center gap-1.5 sm:gap-2">
                <div className="flex-1 flex items-center bg-gray-50 dark:bg-gray-800/80 rounded-lg sm:rounded-xl md:rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 w-full border border-gray-200 dark:border-gray-700 focus-within:border-[var(--theme-primary)] transition-all">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-gray-400 mr-2 flex-shrink-0" />
                  <AnimatedSearchInput
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(val) => {
                      setSearchQuery(val);
                      setShowSuggestions(true);
                    }}
                    fallbackPlaceholder="Search destinations, packages..."
                    className="w-full bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 text-xs md:text-sm font-medium"
                  />
                </div>
                <button type="submit" className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] text-white font-extrabold px-3.5 py-1.5 sm:px-6 sm:py-2.5 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-all text-[11px] sm:text-xs uppercase tracking-wider flex-shrink-0">
                  Search
                </button>
              </div>
              {renderPopularPlaces()}
            </form>
            {renderSuggestionsDropdown()}
          </div>
        </div>

      </div>
    );
  }

  if (layoutVariant === 'royal-gold') {
    return (
      <div className="relative z-30 w-full bg-gray-50 dark:bg-gray-900 pb-2">
        {/* Banner Image Container */}
        <section className="relative w-full h-[180px] sm:h-[240px] md:h-[380px] lg:h-[400px] overflow-hidden bg-[#0a1c3d]">
          {renderBannerImages()}
        </section>

        {/* Search Bar - Compact Royal Gold Theme */}
        <div className="relative z-40 max-w-2xl md:max-w-3xl mx-auto px-3 sm:px-4 -mt-4 sm:-mt-6 md:-mt-8">
          <div ref={searchRef} className="relative">
            <form onSubmit={handleSearchSubmit} className="bg-[#0a1c3d]/95 dark:bg-black/90 backdrop-blur-2xl p-1.5 sm:p-3 rounded-xl sm:rounded-2xl md:rounded-3xl border-2 border-[#d4af37]/50 shadow-xl shadow-[#0a1c3d]/80">
              <div className="flex flex-row items-center gap-1.5 sm:gap-2">
                <div className="flex-1 flex items-center bg-white/10 dark:bg-white/5 rounded-lg sm:rounded-xl md:rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 w-full border border-[#d4af37]/30 focus-within:border-[#d4af37] transition-all">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-[#f3d375] mr-2 flex-shrink-0" />
                  <AnimatedSearchInput
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(val) => {
                      setSearchQuery(val);
                      setShowSuggestions(true);
                    }}
                    fallbackPlaceholder="Search luxury holiday packages..."
                    className="w-full bg-transparent outline-none text-white placeholder-[#f3d375]/70 text-xs md:text-sm font-medium"
                  />
                </div>
                <button type="submit" className="bg-gradient-to-r from-[#d4af37] via-[#e5c158] to-[#c59b27] text-[#0a1c3d] font-extrabold px-3.5 py-1.5 sm:px-6 sm:py-2.5 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md hover:shadow-[#d4af37]/40 hover:scale-[1.03] transition-all text-[11px] sm:text-xs uppercase tracking-wider flex-shrink-0">
                  Explore
                </button>
              </div>
              {renderPopularPlaces(true)}
            </form>
            {renderSuggestionsDropdown()}
          </div>
        </div>

      </div>
    );
  }

  return (
    <div className="relative z-30 w-full bg-gray-50 dark:bg-gray-900 pb-2">
      {/* Banner Image Container */}
      <section className="relative w-full h-[180px] sm:h-[240px] md:h-[380px] lg:h-[400px] overflow-hidden">
        {renderBannerImages()}
      </section>

      {/* Search Bar - Compact Theme Glassmorphism */}
      <div className="relative z-40 max-w-2xl md:max-w-3xl mx-auto px-3 sm:px-4 -mt-4 sm:-mt-6 md:-mt-8">
        <div ref={searchRef} className="relative">
          <form onSubmit={handleSearchSubmit} className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-[0_15px_35px_rgba(0,0,0,0.15)] rounded-xl sm:rounded-2xl md:rounded-3xl border border-gray-100 dark:border-gray-800 p-1.5 sm:p-2.5">
            <div className="flex flex-row items-center gap-1.5 sm:gap-2">
              <div className="flex-1 flex items-center bg-gray-50 dark:bg-gray-800/80 rounded-lg sm:rounded-xl md:rounded-2xl px-2.5 py-1.5 sm:px-3.5 sm:py-2.5 w-full border border-gray-200 dark:border-gray-700 focus-within:border-[var(--theme-primary)] transition-all">
                <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 text-gray-400 mr-2 flex-shrink-0" />
                <AnimatedSearchInput
                  value={searchQuery}
                  onFocus={() => setShowSuggestions(true)}
                  onChange={(val) => {
                    setSearchQuery(val);
                    setShowSuggestions(true);
                  }}
                  fallbackPlaceholder="Search destinations, packages..."
                  className="w-full bg-transparent outline-none text-gray-900 dark:text-white placeholder-gray-400 text-xs md:text-sm font-medium"
                />
              </div>
              <button type="submit" className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] text-white font-extrabold px-3.5 py-1.5 sm:px-6 sm:py-2.5 rounded-lg sm:rounded-xl md:rounded-2xl shadow-md hover:shadow-lg hover:scale-[1.02] transition-all text-[11px] sm:text-xs uppercase tracking-wider flex-shrink-0">
                Search
              </button>
            </div>
            {renderPopularPlaces()}
          </form>
          {renderSuggestionsDropdown()}
        </div>
      </div>

    </div>
  );
}
