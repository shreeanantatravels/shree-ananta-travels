"use client";
import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useAgent, type AgentPackage } from '../context/AgentContext';
import { Topbar } from '../components/Topbar';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ChatbotButton } from '../components/ChatbotButton';
import { PlanTourModal } from '../components/PlanTourModal';
import {
  resolveDynamicDestinationData,
  type DynamicDestinationData
} from '../data/destinationData';
import { toDestinationSlug } from '@/lib/utils/slugify';
import { getCleanPhoneDigits } from '@/lib/utils/contactConfig';
import { toast } from 'sonner';
import {
  MapPin,
  Calendar,
  Users,
  Phone,
  User,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Compass,
  Clock,
  Star,
  Sparkles,
  MessageSquare,
  Hotel,
  Car,
  Utensils,
  Camera,
  Send,
  Loader2,
  Tag
} from 'lucide-react';

interface DestinationLandingPageProps {
  destinationSlug: string;
  category?: 'domestic' | 'international';
  initialAttractions?: {
    title: string;
    tag?: string;
    image: string;
    description: string;
  }[];
}

export default function DestinationLandingPage({
  destinationSlug,
  category = 'domestic',
  initialAttractions = [],
}: DestinationLandingPageProps) {
  const { agent, packages, siteConfig } = useAgent();

  const displayName = siteConfig?.companyName || agent?.businessName || 'Shree Ananta Travels';
  const contactPhone = siteConfig?.contactPhone || '+91 8766377029';
  const cleanPhone = getCleanPhoneDigits(contactPhone) || '918766377029';

  // 1. Find siteConfig destination override if configured in dashboard
  const siteConfigDest = useMemo(() => {
    if (!siteConfig?.destinations) return null;
    const clean = destinationSlug.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Exact name match or exact slug match
    return siteConfig.destinations.find(d => {
      const dClean = d.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      const dSlug = toDestinationSlug(d.name);
      return dClean === clean || destinationSlug === dSlug;
    });
  }, [siteConfig?.destinations, destinationSlug]);

  // 2. Filter Packages for this Destination Dynamically via Canonical Architecture
  const matchedPackages = useMemo(() => {
    if (!packages || packages.length === 0) return [];

    const pageCategory = category || 'domestic';

    // Master canonical destinations catalog derived dynamically from siteConfig + all packages
    const allKnownDestinations = new Set<string>();
    if (siteConfig?.destinations) {
      siteConfig.destinations.forEach(d => allKnownDestinations.add(toDestinationSlug(d.name)));
    }
    packages.forEach(p => {
      (p.destinations || []).forEach(d => allKnownDestinations.add(d));
    });

    const targetSlugs = new Set<string>();
    const cleanSlug = destinationSlug.toLowerCase().trim();

    if (siteConfigDest) {
      targetSlugs.add(toDestinationSlug(siteConfigDest.name));
    }
    if (allKnownDestinations.has(cleanSlug)) {
      targetSlugs.add(cleanSlug);
    }

    // Match known destination entities contained in a composite slug (e.g. "shimla-and-manali" -> "shimla", "manali")
    const sortedKnown = Array.from(allKnownDestinations).sort((a, b) => b.length - a.length);
    for (const known of sortedKnown) {
      const regex = new RegExp(`(^|-)${known}(-|$)`, 'i');
      if (regex.test(cleanSlug)) {
        targetSlugs.add(known);
      }
    }

    if (targetSlugs.size === 0) {
      targetSlugs.add(cleanSlug);
    }

    return packages.filter((pkg: AgentPackage) => {
      // 1. Strict category enforcement
      if (pageCategory && pkg.category && pkg.category !== pageCategory) {
        return false;
      }

      // 2. Canonical exact array lookup: O(1)
      const pkgDests = pkg.destinations || [];
      if (pkgDests.some(d => targetSlugs.has(d))) {
        return true;
      }

      // 3. Fallback for un-migrated packages: check location or title
      const loc = (pkg.location || '').toLowerCase();
      const title = (pkg.title || '').toLowerCase();
      return Array.from(targetSlugs).some(s => {
        const word = s.replace(/-/g, ' ');
        return loc.includes(word) || title.includes(word);
      });
    });
  }, [packages, destinationSlug, siteConfigDest, category, siteConfig?.destinations]);

  // Always reset scroll to the very top when navigating between destinations
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      });
    }
  }, [destinationSlug]);

  // 3. Effective attractions: prioritize initialAttractions passed from server component, fallback to siteConfigDest.attractions
  const effectiveAttractions = useMemo(() => {
    if (initialAttractions && initialAttractions.length > 0) {
      return initialAttractions;
    }
    return siteConfigDest?.attractions || [];
  }, [initialAttractions, siteConfigDest?.attractions]);

  // 4. 100% Dynamic Destination Data (derived from matched packages & DB)
  const destData: DynamicDestinationData = useMemo(() => {
    const mergedConfig = siteConfigDest
      ? { ...siteConfigDest, attractions: effectiveAttractions }
      : { attractions: effectiveAttractions };
    return resolveDynamicDestinationData(destinationSlug, matchedPackages, mergedConfig, contactPhone);
  }, [destinationSlug, matchedPackages, siteConfigDest, effectiveAttractions, contactPhone]);

  // 4. Dynamic Hero Image State with fail-safe fallback
  const initialHero = destData.heroImage || matchedPackages[0]?.imageUrl1 || matchedPackages[0]?.imageUrl2 || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85&auto=format';
  const [heroImgSrc, setHeroImgSrc] = useState(initialHero);

  useEffect(() => {
    const candidate = destData.heroImage || matchedPackages[0]?.imageUrl1 || matchedPackages[0]?.imageUrl2 || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85&auto=format';
    setHeroImgSrc(candidate);
  }, [destData.heroImage, matchedPackages]);

  // 5. Lead Form State
  const [showPlanTourModal, setShowPlanTourModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    travelMonth: '',
    adults: '2',
    children: '0',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Month options for travel planning
  const monthOptions = useMemo(() => {
    const list = [];
    const now = new Date();
    for (let i = 0; i < 8; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const label = d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      list.push(label);
    }
    return list;
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Please enter your full name.');
      return;
    }
    const cleanPhoneInput = formData.phone.replace(/\D/g, '');
    if (!cleanPhoneInput || cleanPhoneInput.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        destination: destData.name,
        toLocation: destData.name,
        adults: parseInt(formData.adults, 10) || 2,
        children: parseInt(formData.children, 10) || 0,
        specialRequests: [
          formData.travelMonth ? `Preferred Travel: ${formData.travelMonth}` : '',
          formData.message ? `Requirements: ${formData.message.trim()}` : '',
        ].filter(Boolean).join(' | ') || `Enquiry for ${destData.name} tour packages`,
      };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        setIsSubmitted(true);
        toast.success(`Thank you! Your ${destData.name} enquiry has been received. Our travel expert will contact you shortly.`);
      } else {
        toast.error(data.message || 'Submission failed. Please try again or WhatsApp us directly.');
      }
    } catch (err) {
      console.error('Lead submission error:', err);
      toast.error('Network error. Please try again or reach us on WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppInquiry = (packageTitle?: string) => {
    const text = packageTitle
      ? `Hello ${displayName}, I am interested in the "${packageTitle}" package for ${destData.name}. Please share customized details and best pricing.`
      : `Hello ${displayName}, I am planning a trip to ${destData.name}. Please share customized tour itineraries and quotation.`;
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-gray-950 text-slate-800 dark:text-gray-100 flex flex-col font-sans antialiased selection:bg-amber-100 selection:text-amber-900 pb-16 md:pb-0">
      {/* ── Header ────────────────────────────────────────────────────── */}
      <Topbar />
      <Navbar />

      {/* ── HERO SECTION ──────────────────────────────────────────────── */}
      <section className="relative w-full overflow-hidden bg-slate-900">
        <div className="absolute inset-0 z-0">
          <img
            src={heroImgSrc}
            alt={`${destData.name} Tour Packages - ${displayName}`}
            fetchPriority="high"
            decoding="async"
            onError={() => {
              const fallback = matchedPackages[0]?.imageUrl1 || matchedPackages[0]?.imageUrl2 || (matchedPackages[0] as any)?.imageUrl3 || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85&auto=format';
              if (heroImgSrc !== fallback) {
                setHeroImgSrc(fallback);
              }
            }}
            className="w-full h-full object-cover object-center scale-105 animate-in fade-in duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-900/40" />
          <div className="absolute inset-0 bg-black/25 backdrop-blur-[0.5px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16 md:pt-16 md:pb-20">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-300">
              <li>
                <Link href="/" className="hover:text-amber-400 transition-colors">Home</Link>
              </li>
              <li className="text-slate-500">/</li>
              <li>
                <Link href={destData.category === 'international' ? '/international' : '/domestic'} className="hover:text-amber-400 transition-colors capitalize">
                  {destData.category} Tours
                </Link>
              </li>
              <li className="text-slate-500">/</li>
              <li className="font-semibold text-white truncate max-w-[200px]" aria-current="page">
                {destData.name}
              </li>
            </ol>
          </nav>

          {/* Destination Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs sm:text-sm font-semibold mb-4 shadow-sm">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{destData.category === 'international' ? 'International Destination' : 'Domestic Destination'}</span>
            <span className="w-1 h-1 rounded-full bg-amber-400" />
            <span className="text-amber-300 font-bold">{destData.idealDuration}</span>
          </div>

          {/* Main H1 Heading */}
          <h1
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight max-w-4xl drop-shadow-md mb-4"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            {destData.name} Tour Packages &amp; Holiday Trips
          </h1>

          {/* Tagline / Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-slate-200 font-normal leading-relaxed max-w-3xl drop-shadow-sm mb-6">
            {destData.tagline}
          </p>

          {/* Destination Intro Paragraph */}
          <p className="text-xs sm:text-sm md:text-base text-slate-300 font-light leading-relaxed max-w-3xl mb-8 line-clamp-3 sm:line-clamp-none">
            {destData.intro}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-8">
            <a
              href="#plan-trip-form"
              className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 rounded-xl font-bold text-sm sm:text-base text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-lg shadow-amber-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 active:scale-95"
            >
              <span>Get Free Travel Quote</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="#packages-grid"
              className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-white bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md hover:-translate-y-0.5 transition-all duration-200"
            >
              <span>Explore {matchedPackages.length > 0 ? `${matchedPackages.length} Packages` : 'Packages'}</span>
            </a>

            <button
              onClick={() => handleWhatsAppInquiry()}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-white bg-[#25D366] hover:bg-[#20BA5A] shadow-md hover:-translate-y-0.5 transition-all duration-200"
              title="Chat with destination specialist on WhatsApp"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp Expert</span>
            </button>
          </div>

          {/* Trust Indicators Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-white/15 text-white/90">
            <div className="flex items-center gap-2.5">
              <Star className="w-4 h-4 text-amber-400 shrink-0 fill-amber-400" />
              <div>
                <p className="text-xs font-black text-white">4.9 / 5 Rating</p>
                <p className="text-[11px] text-slate-400">Verified Travelers</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-black text-white">100% Customizable</p>
                <p className="text-[11px] text-slate-400">Tailored to your pace</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <p className="text-xs font-black text-white">Verified Stays &amp; Cabs</p>
                <p className="text-[11px] text-slate-400">Zero hidden charges</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-sky-400 shrink-0" />
              <div>
                <p className="text-xs font-black text-white">24/7 Trip Concierge</p>
                <p className="text-[11px] text-slate-400">Dedicated manager</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── MAIN CONTENT GRID: PACKAGES + ENQUIRY FORM ────────────────── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 w-full space-y-16">
        
        {/* SECTION 1: PACKAGES & QUICK ENQUIRY FORM */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: PACKAGES GRID (8 Cols) */}
          <div id="packages-grid" className="lg:col-span-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-gray-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Curated Itineraries</span>
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Featured {destData.name} Packages
                </h2>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-gray-400">
                Showing {matchedPackages.length} {matchedPackages.length === 1 ? 'Tour' : 'Tours'} Available
              </p>
            </div>

            {/* Packages List */}
            {matchedPackages.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {matchedPackages.map((pkg: AgentPackage) => {
                  const startingPrice = pkg.discountedPrice && pkg.discountedPrice > 0 ? pkg.discountedPrice : pkg.originalPrice;
                  const packageHref = `/packages/${pkg.slug || pkg._id}`;
                  const coverImage = pkg.imageUrl1 || pkg.imageUrl2 || destData.heroImage;

                  return (
                    <article
                      key={pkg._id}
                      className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-slate-200/90 dark:border-gray-800 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
                    >
                      {/* Package Card Image */}
                      <div className="relative w-full aspect-[16/10] overflow-hidden bg-slate-900">
                        <Link href={packageHref} className="block w-full h-full">
                          <img
                            src={coverImage}
                            alt={pkg.title}
                            loading="lazy"
                            decoding="async"
                            width={500}
                            height={312}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                          />
                        </Link>

                        {/* Duration Badge */}
                        <div className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-white text-xs font-bold shadow-md border border-white/10">
                          {pkg.duration}
                        </div>

                        {/* Location Badge */}
                        <div className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-md bg-amber-500 text-slate-950 text-[11px] font-black uppercase tracking-wider shadow-sm">
                          {pkg.location ? pkg.location.split(',')[0].trim() : destData.name}
                        </div>
                      </div>

                      {/* Package Card Body */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div>
                          <h3
                            className="text-lg font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors mb-2"
                            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                          >
                            <Link href={packageHref}>
                              {pkg.title}
                            </Link>
                          </h3>

                          {/* Inclusions Badges */}
                          <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-gray-300 flex-wrap mb-3">
                            <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                              <Hotel className="w-3 h-3 text-amber-600" /> Stays
                            </span>
                            <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                              <Car className="w-3 h-3 text-amber-600" /> Private Cab
                            </span>
                            <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                              <Utensils className="w-3 h-3 text-amber-600" /> Meals
                            </span>
                            <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                              <Camera className="w-3 h-3 text-amber-600" /> Sightseeing
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                            {pkg.description || `Handcrafted ${pkg.duration} tour of ${destData.name} with verified hotels and scenic excursions.`}
                          </p>
                        </div>

                        {/* Price & Action CTAs */}
                        <div className="pt-4 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Starting From</p>
                            <div className="flex items-baseline gap-1.5">
                              {startingPrice && startingPrice > 0 ? (
                                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                                  ₹{startingPrice.toLocaleString('en-IN')}
                                </p>
                              ) : (
                                <p className="text-base font-bold text-amber-600 dark:text-amber-400">
                                  Price on Request
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              href={packageHref}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors"
                            >
                              Details
                            </Link>
                            <button
                              onClick={() => handleWhatsAppInquiry(pkg.title)}
                              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-sm"
                            >
                              Get Quote
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              /* Empty State with Custom Tour Request */
              <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 sm:p-12 border border-slate-200 dark:border-gray-800 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  Looking for a Custom {destData.name} Tour Package?
                </h3>
                <p className="text-sm text-slate-500 dark:text-gray-400 max-w-md mx-auto leading-relaxed">
                  We specialize in crafting 100% tailor-made private tours for {destData.name}. Share your dates and preferences, and our destination expert will design an exclusive itinerary for you.
                </p>
                <div className="pt-2">
                  <a
                    href="#plan-trip-form"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-sm hover:bg-amber-400 transition-colors shadow-sm"
                  >
                    <span>Request Custom {destData.name} Itinerary</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: LEAD ENQUIRY FORM */}
          <div id="plan-trip-form" className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-gray-800 shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Instant Callback &amp; Quote</span>
              </div>

              <h2
                className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-2"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Plan Your Perfect Trip
              </h2>

              <p className="text-xs text-slate-500 dark:text-gray-400 mb-6 leading-relaxed">
                Tell us a little about your travel plans. Our travel experts will help you create an itinerary that fits your preferences and budget.
              </p>

              {/* Form Success State */}
              {isSubmitted ? (
                <div className="py-8 text-center space-y-4 animate-in fade-in duration-300">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    Enquiry Received!
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-gray-300 leading-relaxed max-w-xs mx-auto">
                    Thank you, <span className="font-semibold">{formData.name}</span>! Our {destData.name} specialist will contact you on <span className="font-semibold">{formData.phone}</span> with your customized proposal.
                  </p>
                  <div className="pt-2 flex flex-col gap-2">
                    <button
                      onClick={() => handleWhatsAppInquiry()}
                      className="w-full py-3 rounded-xl bg-[#25D366] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Chat on WhatsApp Now</span>
                    </button>
                    <button
                      onClick={() => {
                        setIsSubmitted(false);
                        setFormData({ name: '', phone: '', email: '', travelMonth: '', adults: '2', children: '0', message: '' });
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 underline pt-2"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                </div>
              ) : (
                /* Actual Lead Form */
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 uppercase tracking-wider">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 uppercase tracking-wider">
                      Mobile Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-500 border-r border-slate-300 dark:border-gray-600 pr-2">
                        +91
                      </div>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full pl-16 pr-3.5 py-2.5 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 uppercase tracking-wider">
                      Destination
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-600" />
                      <input
                        type="text"
                        readOnly
                        value={destData.name}
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-100 dark:bg-gray-800/60 border border-slate-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-slate-700 dark:text-gray-300 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 uppercase tracking-wider">
                        Travel Month
                      </label>
                      <div className="relative">
                        <select
                          value={formData.travelMonth}
                          onChange={(e) => setFormData({ ...formData, travelMonth: e.target.value })}
                          className="w-full px-3 py-2.5 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all appearance-none"
                        >
                          <option value="">Select Month</option>
                          {monthOptions.map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 uppercase tracking-wider">
                        Travellers
                      </label>
                      <div className="relative">
                        <select
                          value={formData.adults}
                          onChange={(e) => setFormData({ ...formData, adults: e.target.value })}
                          className="w-full px-3 py-2.5 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all appearance-none"
                        >
                          <option value="1">1 Person (Solo)</option>
                          <option value="2">2 People (Couple)</option>
                          <option value="3">3 - 4 (Family)</option>
                          <option value="5">5 - 8 (Group)</option>
                          <option value="9">9+ (Large Group)</option>
                        </select>
                        <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 uppercase tracking-wider">
                      Specific Requirements <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Budget preference, hotel tier, or specific places..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-slate-950 bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Request...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Get My Free Travel Quote</span>
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-slate-400 leading-tight pt-1">
                    🔒 100% Privacy. No spam. You will only receive your requested itinerary &amp; quotation.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 2: WHY TRAVEL WITH SHREE ANANTA TRAVELS */}
        <section className="bg-white dark:bg-gray-900 rounded-3xl p-8 sm:p-12 border border-slate-200 dark:border-gray-800 shadow-sm">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>The Shree Ananta Advantage</span>
            </div>
            <h2
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Why Plan Your {destData.name} Trip With Us?
            </h2>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-2">
              We eliminate the stress of travel planning with transparent pricing, verified partners, and 24x7 local support.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-xs">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Personalized Itineraries
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 leading-relaxed">
                Every tour is hand-crafted around your family’s interests, ideal travel dates, and preferred pace—never one-size-fits-all.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
                <Hotel className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Handpicked Hotels &amp; Verified Cabs
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 leading-relaxed">
                We personally inspect hotel quality, hygiene, and room comfort. Our drivers are courteous, licensed route specialists.
              </p>
            </div>

            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-xs">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Transparent Pricing, Zero Hidden Fees
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 leading-relaxed">
                Clear day-wise inclusions, toll taxes, parking fees, and driver allowances included upfront so you never face unexpected costs.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 3: TOP ATTRACTIONS & ROUTE HIGHLIGHTS (EXTRACTED FROM REAL PACKAGE ITINERARY) */}
        {destData.highlights && destData.highlights.length > 0 && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-gray-800 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
                  <Camera className="w-3.5 h-3.5" />
                  <span>Route Highlights</span>
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight"
                  style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                >
                  Key Sights &amp; Experiences in {destData.name}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400">
                Curated sights and memorable experiences for your journey
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {destData.highlights.map((h, i) => (
                <div
                  key={i}
                  className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-slate-900 shrink-0">
                    <img
                      src={h.image}
                      alt={h.title}
                      loading="lazy"
                      decoding="async"
                      width={400}
                      height={250}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                    {h.city && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-md text-white text-[11px] font-bold shadow-sm">
                        📍 {h.city}
                      </span>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3
                        className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-2 line-clamp-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors"
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      >
                        {h.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-3 leading-relaxed">
                        {h.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 4: STRONG FINAL CTA BANNER */}
        <section className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden border border-white/10 shadow-2xl text-center">
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-400 text-xs font-semibold backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Let’s Make It Happen</span>
            </div>
            <h2
              className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Your Next Journey to {destData.name} Starts Here
            </h2>
            <p className="text-sm text-slate-300 font-light leading-relaxed">
              Let us help you plan a memorable trip with an itinerary designed around your travel preferences. Get a free, transparent quotation with zero commitment.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowPlanTourModal(true)}
                className="px-8 py-3.5 rounded-xl font-bold text-sm text-slate-950 bg-amber-400 hover:bg-amber-300 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95 cursor-pointer"
              >
                Plan My Trip
              </button>
              <button
                onClick={() => handleWhatsAppInquiry()}
                className="px-6 py-3.5 rounded-xl font-semibold text-sm text-white bg-white/15 hover:bg-white/25 border border-white/20 backdrop-blur-md transition-all flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Chat on WhatsApp</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER & CHATBOT ──────────────────────────────────────────── */}
      <Footer />
      <ChatbotButton />

      {/* ── FIXED MOBILE BOTTOM CTA BAR (Only on Mobile screens) ──────── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white dark:bg-gray-900 border-t border-slate-200 dark:border-gray-800 p-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.12)] md:hidden flex items-center gap-2">
        <a
          href={`tel:${contactPhone.replace(/\s+/g, '')}`}
          className="flex-1 py-3 px-3 rounded-xl bg-slate-100 dark:bg-gray-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200 dark:border-gray-700 active:scale-95 transition-all"
        >
          <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>Call Now</span>
        </a>

        <button
          onClick={() => handleWhatsAppInquiry()}
          className="flex-1 py-3 px-3 rounded-xl bg-[#25D366] text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-sm"
        >
          <MessageSquare className="w-4 h-4" />
          <span>WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={() => setShowPlanTourModal(true)}
          className="py-3 px-3.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1 active:scale-95 transition-all shadow-sm cursor-pointer"
        >
          <span>Get Quote</span>
        </button>
      </div>

      {/* ── PLAN TOUR POPUP MODAL (Same as Navbar Plan Your Tour) ──────── */}
      <PlanTourModal
        isOpen={showPlanTourModal}
        onClose={() => setShowPlanTourModal(false)}
        preselectedPackage={{
          title: `${destData.name} Tour Package`,
          location: destData.name,
          price: destData.startingPrice || 0,
          duration: destData.idealDuration || '4-7 Days',
        }}
      />
    </div>
  );
}
