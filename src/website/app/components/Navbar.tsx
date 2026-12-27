"use client";
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Menu, X, ChevronDown, ArrowRight, MapPin, BookOpen } from 'lucide-react';
import { useAgent, type AgentPackage } from '../context/AgentContext';
import { PlanTourModal } from './PlanTourModal';
import logoAsset from "../../assets/tgt-logo.png";
import { toDestinationSlug } from '@/lib/utils/slugify';
import { optimizeImageUrl } from '../utils/cloudinary';

function formatLogoUrl(url: any): string {
  if (!url) return '';
  if (typeof url === 'object' && url.src) return url.src;
  if (typeof url === 'string') {
    if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/')) return url;
    return `/uploads/${url}`;
  }
  return '';
}


const DEFAULT_NAV_LINKS = [
  { id: 'kailash', label: 'Kailash Mansarovar', url: '/kailash-mansarovar', isActive: true, canDelete: false, order: 1 },
  { id: 'domestic', label: 'Domestic', url: '/domestic', isDropdown: true, category: 'domestic', isActive: true, canDelete: false, order: 2 },
  { id: 'international', label: 'International', url: '/international', isDropdown: true, category: 'international', isActive: true, canDelete: false, order: 3 },
  { id: 'groups', label: 'Group Tours', url: '/group-tours', isActive: true, canDelete: false, order: 4 },
  { id: 'spiritual', label: 'Spiritual', url: '/spiritual', isActive: true, canDelete: false, order: 5 },
  { id: 'services', label: 'Services', url: '/services', isActive: true, canDelete: false, order: 6 },
  { id: 'trending', label: 'Trending', url: '/trending', isActive: true, canDelete: false, order: 7 },
  { id: 'blogs', label: 'Blogs', url: '/blogs', isActive: true, canDelete: false, order: 8 },
  { id: 'contact', label: 'Contact', url: '/contact', isActive: true, canDelete: false, order: 9 },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showPlanTourModal, setShowPlanTourModal] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [blogCategories, setBlogCategories] = useState<{ name: string; slug: string }[]>([]);

  const { agent, packages, siteConfig } = useAgent();

  useEffect(() => {
    fetch('/api/blogs/categories?navbar=true')
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.data) && data.data.length > 0) {
          setBlogCategories(data.data.map((c: any) => ({ name: c.name, slug: c.slug })));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 15) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const displayName = siteConfig?.companyName || (siteConfig as any)?.businessName || (agent ? (agent.businessName || agent.name) : 'Shree Ananta Travels');
  const rawLogo = siteConfig?.logoUrl || agent?.logo || '/uploads/shree-ananta-logo.webp';
  const logoUrl = optimizeImageUrl(formatLogoUrl(rawLogo) || formatLogoUrl(logoAsset), 200);

  const rawNavLinks = (siteConfig?.navLinks && siteConfig.navLinks.length > 0)
    ? siteConfig.navLinks
    : DEFAULT_NAV_LINKS;

  const seenNavKeys = new Set<string>();
  const displayNavLinks = rawNavLinks
    .filter((link: any) => link.isActive !== false)
    .map((link: any) => {
      if (link.id === 'kailash') {
        return { ...link, url: '/kailash-mansarovar' };
      }
      if (link.id === 'trending' || link.url === '/packages?category=trending') {
        return { ...link, url: '/trending' };
      }
      if (link.id === 'groups' || link.url === '/packages?category=groups' || link.url === '/group-tours') {
        return { ...link, label: link.label || 'Group Tours', url: '/group-tours' };
      }
      if (link.id === 'spiritual' || link.url === '/packages?category=spiritual') {
        return { ...link, url: '/spiritual' };
      }
      return link;
    })
    .filter((link: any) => {
      const key = `${(link.label || '').toLowerCase().trim()}|${(link.url || '').toLowerCase().trim()}`;
      if (seenNavKeys.has(key)) return false;
      seenNavKeys.add(key);
      return true;
    })
    .sort((a: any, b: any) => (a.order || 0) - (b.order || 0));

  /* ── Dynamically compute active domestic and international destinations ── */
  const { domesticDestinations, internationalDestinations } = useMemo(() => {
    // 1. If destinations are set in dashboard (siteConfig), use ONLY those (no duplicates, exclude Kailash)
    if (siteConfig?.destinations && siteConfig.destinations.length > 0) {
      const dom = siteConfig.destinations
        .filter((d: any) => d.active !== false && d.showInNavbar !== false && d.category !== 'international' && !d.name?.toLowerCase().includes('kailash'))
        .map((d: any) => ({ name: d.name }));

      const intl = siteConfig.destinations
        .filter((d: any) => d.active !== false && d.showInNavbar !== false && d.category === 'international' && !d.name?.toLowerCase().includes('kailash'))
        .map((d: any) => ({ name: d.name }));

      return {
        domesticDestinations: dom,
        internationalDestinations: intl,
      };
    }
    

    // 2. Fallback only if no destinations configured yet
    const domSet = new Set<string>();
    const intlSet = new Set<string>();

    (packages || []).forEach((pkg: AgentPackage) => {
      if (!pkg.location) return;
      if (pkg.location.toLowerCase().includes('kailash') || (pkg.title || '').toLowerCase().includes('kailash')) return;
      const clean = pkg.location.split(',')[0].split('&')[0].trim();
      if (!clean) return;
      if (pkg.category === 'international') {
        intlSet.add(clean);
      } else {
        domSet.add(clean);
      }
    });

    return {
      domesticDestinations: Array.from(domSet).slice(0, 9).map(name => ({ name })),
      internationalDestinations: Array.from(intlSet).slice(0, 9).map(name => ({ name })),
    };
  }, [packages, siteConfig]);

  return (
    <header className={`sticky top-0 z-50 w-full transition-all duration-300 ease-in-out ${
      isScrolled 
        ? 'pt-2 sm:pt-4 px-3 sm:px-6' 
        : 'pt-0 px-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-200/60 dark:border-gray-800'
    }`}>
      <nav aria-label="Main Navigation" className={`mx-auto transition-all duration-300 ${
        isScrolled 
          ? `max-w-[1600px] bg-white/95 dark:bg-gray-900/95 backdrop-blur-2xl shadow-xl border border-gray-200/50 dark:border-gray-800/50 px-3 lg:px-4 xl:px-6 py-2.5 sm:py-3 ${
              isOpen ? 'rounded-2xl sm:rounded-3xl' : 'rounded-full'
            }` 
            
          : 'max-w-[1600px] w-full px-3 sm:px-4 lg:px-5 xl:px-7 py-3 sm:py-3.5'
      }`}>
        <div className="flex items-center justify-between gap-2 xl:gap-3">
          
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-2 xl:gap-2.5 group flex-shrink-0">
            <div className="w-9 h-9 lg:w-9 lg:h-9 xl:w-11 xl:h-11 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-105 overflow-hidden bg-white flex-shrink-0" style={{ border: '2.5px solid var(--theme-primary)', boxShadow: '0 0 0 4px color-mix(in srgb, var(--theme-primary) 15%, transparent)' }}>
              <img 
                src={logoUrl} 
                alt={displayName} 
                width={48} 
                height={48} 
                decoding="async"
                fetchPriority="high"
                className="w-full h-full object-contain" 
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-extrabold text-gray-900 dark:text-white text-sm lg:text-[14px] xl:text-[17px] 2xl:text-xl tracking-tight leading-tight group-hover:text-[var(--theme-primary)] transition-colors whitespace-nowrap">
                {displayName}
              </span>
              <span className="text-[8.5px] xl:text-[9.5px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest hidden sm:block whitespace-nowrap">
                Journeys That Connect
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-0.5 2xl:gap-1 bg-gray-100/60 dark:bg-gray-800/60 p-1 rounded-full border border-gray-200/40 dark:border-gray-700/40 backdrop-blur-sm flex-nowrap relative flex-shrink min-w-0">
            {displayNavLinks.map((link: any) => {
              const isDom = link.id === 'domestic' || link.category === 'domestic' || link.label?.toLowerCase() === 'domestic';
              const isIntl = link.id === 'international' || link.category === 'international' || link.label?.toLowerCase() === 'international';
              const isBlogs = link.id === 'blogs' || link.url === '/blogs' || (link.label || '').toLowerCase().trim() === 'blogs';
              const isDropdown = link.isDropdown || isDom || isIntl || isBlogs;

              if (isDropdown) {
                const dropCategory = (isIntl || link.category === 'international') ? 'international' : 'domestic';
                const dropDestinations = dropCategory === 'domestic' ? domesticDestinations : internationalDestinations;
                const pageUrl = link.url || (dropCategory === 'domestic' ? '/domestic' : '/international');

                const halfDest = Math.ceil(dropDestinations.length / 2);
                const destCol1 = dropDestinations.slice(0, halfDest);
                const destCol2 = dropDestinations.slice(halfDest);

                const halfBlog = Math.ceil(blogCategories.length / 2);
                const blogCol1 = blogCategories.slice(0, halfBlog);
                const blogCol2 = blogCategories.slice(halfBlog);

                return (
                  <div 
                    key={link.id} 
                    className="relative group py-1"
                    onMouseEnter={() => setActiveDropdown(link.id)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <Link
                      href={pageUrl}
                      onClick={() => setActiveDropdown(null)}
                      className="flex items-center gap-0.5 xl:gap-1 px-2 xl:px-2.5 2xl:px-3.5 py-1.5 xl:py-2 text-gray-700 dark:text-gray-200 hover:text-[var(--theme-primary)] hover:bg-gray-100/70 dark:hover:bg-gray-800/70 rounded-full transition-all font-medium text-[11.5px] xl:text-[12.5px] 2xl:text-[14.5px] whitespace-nowrap"
                    >
                      {link.label}
                      <ChevronDown className="w-3 h-3 xl:w-3.5 xl:h-3.5 transition-transform group-hover:rotate-180" />
                    </Link>
                    
                    {/* Mega Dropdown Menu (Clean TravelGrow Style) */}
                    {activeDropdown === link.id && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 pt-2 w-[430px] z-50">
                        <div className="bg-white dark:bg-gray-900 border border-black/[0.08] dark:border-gray-800 rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_32px_-4px_rgba(0,0,0,0.12)] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                          {isBlogs ? (
                            <>
                              {/* Blogs Dropdown Header */}
                              <div className="px-5 pt-5 pb-3.5 border-b border-slate-100 dark:border-gray-800">
                                <p className="text-[15px] font-semibold text-slate-900 dark:text-white tracking-tight leading-snug">
                                  Blog Categories &amp; Yatra Guides
                                </p>
                                <p className="text-[10.5px] font-normal text-gray-500 dark:text-gray-400 uppercase tracking-[0.08em] mt-0.5">
                                  Travel Literature &amp; Stories
                                </p>
                              </div>

                              {/* Blog Categories Grid (2 Columns with Vertical Divider Line) */}
                              <div className="grid grid-cols-2 px-3 py-3 max-h-[360px] overflow-y-auto custom-scrollbar">
                                <ul className="px-1.5 space-y-0.5">
                                  {blogCol1.map((cat) => (
                                    <li key={cat.slug}>
                                      <Link 
                                        href={`/blogs/${cat.slug}`}
                                        onClick={() => setActiveDropdown(null)}
                                        className="block px-3 py-[7px] text-[13.5px] text-slate-800 dark:text-gray-200 rounded-lg cursor-pointer hover:bg-amber-50 hover:text-[var(--theme-primary)] dark:hover:bg-gray-800 transition-colors truncate leading-snug font-normal"
                                      >
                                        {cat.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>

                                <ul className="px-1.5 border-l border-gray-100 dark:border-gray-800 space-y-0.5">
                                  {blogCol2.map((cat) => (
                                    <li key={cat.slug}>
                                      <Link 
                                        href={`/blogs/${cat.slug}`}
                                        onClick={() => setActiveDropdown(null)}
                                        className="block px-3 py-[7px] text-[13.5px] text-slate-800 dark:text-gray-200 rounded-lg cursor-pointer hover:bg-amber-50 hover:text-[var(--theme-primary)] dark:hover:bg-gray-800 transition-colors truncate leading-snug font-normal"
                                      >
                                        {cat.name}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Blogs Dropdown Footer */}
                              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between bg-slate-50/60 dark:bg-gray-800/40">
                                <span className="text-[11px] text-gray-500 dark:text-gray-400 font-normal">
                                  Explore all travel blogs &amp; articles
                                </span>
                                <Link
                                  href="/blogs"
                                  onClick={() => setActiveDropdown(null)}
                                  className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-900 dark:text-amber-400 hover:text-[var(--theme-primary)] transition-colors group"
                                >
                                  View All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              </div>
                            </>
                          ) : (
                            <>
                              {/* Dropdown Header */}
                              <div className="px-5 pt-5 pb-3.5 border-b border-slate-100 dark:border-gray-800">
                                <p className="text-[15px] font-semibold text-slate-900 dark:text-white tracking-tight leading-snug">
                                  {dropCategory === 'domestic' ? 'Domestic Destinations' : 'International Destinations'}
                                </p>
                                <p className="text-[10.5px] font-normal text-gray-500 dark:text-gray-400 uppercase tracking-[0.08em] mt-0.5">
                                  Tour Packages
                                </p>
                              </div>

                              {dropDestinations.length === 0 ? (
                                <div className="py-8 px-5 text-center">
                                  <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                                    No {dropCategory === 'domestic' ? 'domestic' : 'international'} destinations added yet.
                                  </p>
                                </div>
                              ) : (
                                <div className="grid grid-cols-2 px-3 py-3 max-h-[380px] overflow-y-auto custom-scrollbar">
                                  {/* Column 1 */}
                                  <ul className="px-1.5 space-y-0.5">
                                    {destCol1.map((dest: any) => {
                                      const isKailash = (dest.name || '').toLowerCase().includes('kailash');
                                      const destSlug = toDestinationSlug(dest.name);
                                      const destUrl = isKailash ? '/kailash-mansarovar' : `/${dropCategory}/${destSlug}`;
                                      return (
                                        <li key={dest.name}>
                                          <Link 
                                            href={destUrl}
                                            onClick={() => {
                                              setActiveDropdown(null);
                                              if (typeof window !== 'undefined') {
                                                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                                              }
                                            }}
                                            className="block px-3 py-[7px] text-[13.5px] text-slate-800 dark:text-gray-200 rounded-lg cursor-pointer hover:bg-amber-50 hover:text-[var(--theme-primary)] dark:hover:bg-gray-800/80 dark:hover:text-amber-400 transition-colors truncate leading-snug font-normal"
                                          >
                                            {dest.name}
                                          </Link>
                                        </li>
                                      );
                                    })}
                                  </ul>

                                  {/* Column 2 with Vertical Line! */}
                                  <ul className="px-1.5 border-l border-gray-100 dark:border-gray-800 space-y-0.5">
                                    {destCol2.map((dest: any) => {
                                      const isKailash = (dest.name || '').toLowerCase().includes('kailash');
                                      const destSlug = toDestinationSlug(dest.name);
                                      const destUrl = isKailash ? '/kailash-mansarovar' : `/${dropCategory}/${destSlug}`;
                                      return (
                                        <li key={dest.name}>
                                          <Link 
                                            href={destUrl}
                                            onClick={() => {
                                              setActiveDropdown(null);
                                              if (typeof window !== 'undefined') {
                                                window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                                              }
                                            }}
                                            className="block px-3 py-[7px] text-[13.5px] text-slate-800 dark:text-gray-200 rounded-lg cursor-pointer hover:bg-amber-50 hover:text-[var(--theme-primary)] dark:hover:bg-gray-800/80 dark:hover:text-amber-400 transition-colors truncate leading-snug font-normal"
                                          >
                                            {dest.name}
                                          </Link>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              )}

                              {/* Dropdown Footer */}
                              <div className="px-5 py-3.5 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between bg-slate-50/60 dark:bg-gray-800/40">
                                <span className="text-[11px] text-gray-500 dark:text-gray-400 font-normal">
                                  Explore all {dropCategory === 'domestic' ? 'Indian' : 'Global'} Destinations
                                </span>
                                <Link
                                  href={pageUrl}
                                  onClick={() => setActiveDropdown(null)}
                                  className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-900 dark:text-amber-400 hover:text-[var(--theme-primary)] transition-colors group"
                                >
                                  View All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.id || link.label}
                  href={link.url}
                  className="px-2 xl:px-2.5 2xl:px-3.5 py-1.5 xl:py-2 text-gray-700 dark:text-gray-200 hover:text-[var(--theme-primary)] hover:bg-gray-100/70 dark:hover:bg-gray-800/70 rounded-full transition-all font-medium text-[11.5px] xl:text-[12.5px] 2xl:text-[14.5px] whitespace-nowrap"
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-2 flex-shrink-0 relative z-10">
            <button
              onClick={() => setShowPlanTourModal(true)}
              className="bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] text-white font-bold px-3 xl:px-4 2xl:px-5 py-2 xl:py-2.5 rounded-full text-[11.5px] xl:text-[13px] 2xl:text-sm shadow-md hover:shadow-xl transition-all duration-300 hover:scale-[1.03] active:scale-95 whitespace-nowrap"
            >
              Plan Your Tour
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              className="p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              <span className="sr-only">{isOpen ? "Close menu" : "Open menu"}</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {isOpen && (
          <div className={`lg:hidden border-t border-gray-100 dark:border-gray-800 py-3 space-y-3 max-h-[75vh] overflow-y-auto custom-scrollbar ${
            isScrolled ? 'px-2' : 'px-4'
          }`}>
            {displayNavLinks.map((link: any) => {
              const isDom = link.id === 'domestic' || link.category === 'domestic' || link.label?.toLowerCase() === 'domestic';
              const isIntl = link.id === 'international' || link.category === 'international' || link.label?.toLowerCase() === 'international';
              const isBlogs = link.id === 'blogs' || link.url === '/blogs' || (link.label || '').toLowerCase().trim() === 'blogs';
              const isDropdown = link.isDropdown || isDom || isIntl || isBlogs;

              if (isDropdown) {
                const dropCategory = (isIntl || link.category === 'international') ? 'international' : 'domestic';
                const dropDestinations = dropCategory === 'domestic' ? domesticDestinations : internationalDestinations;
                const pageUrl = link.url || (dropCategory === 'domestic' ? '/domestic' : '/international');

                return (
                  <div key={link.id} className="space-y-1">
                    <div className="flex items-center justify-between px-3 py-2 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
                      <Link 
                        href={pageUrl} 
                        onClick={() => setIsOpen(false)}
                        className="font-bold text-gray-900 dark:text-white"
                      >
                        {link.label}
                      </Link>
                      <button 
                        onClick={() => setActiveDropdown(activeDropdown === link.id ? null : link.id)}
                        className="p-1 text-gray-500 hover:text-gray-800"
                      >
                        <ChevronDown className={`w-4 h-4 transition-transform ${activeDropdown === link.id ? 'rotate-180' : ''}`} />
                      </button>
                    </div>

                    {activeDropdown === link.id && (
                      <div className="pl-4 pr-2 py-2 space-y-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
                        {isBlogs ? (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              {blogCategories.map((cat) => (
                                <Link 
                                  key={cat.slug} 
                                  href={`/blogs/${cat.slug}`}
                                  onClick={() => setIsOpen(false)}
                                  className="block px-2 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-[var(--theme-primary)] rounded-lg transition-colors truncate"
                                >
                                  {cat.name}
                                </Link>
                              ))}
                            </div>
                            <div className="pt-2 border-t border-gray-200 dark:border-gray-700 text-right">
                              <Link 
                                href="/blogs"
                                onClick={() => setIsOpen(false)}
                                className="text-xs font-bold text-[var(--theme-primary)] dark:text-amber-400 inline-flex items-center gap-1"
                              >
                                View All Blogs →
                              </Link>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="grid grid-cols-2 gap-2">
                              {dropDestinations.map((dest: any) => {
                                const isKailash = (dest.name || '').toLowerCase().includes('kailash');
                                const destSlug = toDestinationSlug(dest.name);
                                const destUrl = isKailash ? '/kailash-mansarovar' : `/${dropCategory}/${destSlug}`;
                                return (
                                  <Link 
                                    key={dest.name} 
                                    href={destUrl}
                                    onClick={() => {
                                      setIsOpen(false);
                                      if (typeof window !== 'undefined') {
                                        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                                      }
                                    }}
                                    className="block px-2 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-[var(--theme-primary)] rounded-lg transition-colors truncate"
                                  >
                                    {dest.name}
                                  </Link>
                                );
                              })}
                            </div>
                            <div className="pt-2 border-t border-gray-200 dark:border-gray-700 text-right">
                              <Link 
                                href={pageUrl}
                                onClick={() => setIsOpen(false)}
                                className="text-xs font-bold text-[var(--theme-primary)] dark:text-amber-400 inline-flex items-center gap-1"
                              >
                                View All {dropCategory === 'domestic' ? 'Domestic' : 'International'} →
                              </Link>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={link.id || link.label}
                  href={link.url}
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2">
              <button
                onClick={() => { setShowPlanTourModal(true); setIsOpen(false); }}
                className="w-full bg-gradient-to-r from-[var(--theme-primary)] to-[var(--theme-secondary)] text-white font-bold py-3 rounded-full shadow-md text-sm hover:shadow-lg transition-all"
              >
                Plan Your Tour
              </button>
            </div>
          </div>
        )}
      </nav>

      <PlanTourModal
        isOpen={showPlanTourModal}
        onClose={() => setShowPlanTourModal(false)}
      />
    </header>
  );
}
