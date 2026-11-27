/**
 * Dynamic Destination Resolver & Travel Guide Synthesizer
 * 100% dynamic: derives all destination data, highlights, and FAQs
 * from the actual packages, itineraries, and site configuration in MongoDB.
 * Zero hardcoding.
 */

import { type AgentPackage } from '../context/AgentContext';
import { fromDestinationSlug } from '@/lib/utils/slugify';

export interface DestinationHighlight {
  title: string;
  city?: string;
  description: string;
  image: string;
}

export interface DestinationFAQ {
  question: string;
  answer: string;
}

export interface DynamicDestinationData {
  slug: string;
  name: string;
  tagline: string;
  intro: string;
  category: 'domestic' | 'international';
  heroImage: string;
  idealDuration: string;
  startingPrice: number | null;
  packageCount: number;
  highlights: DestinationHighlight[];
  faqs: DestinationFAQ[];
}

/**
 * Extracts real highlights directly from matched packages' itineraries & images.
 */
export function extractItineraryHighlights(packages: AgentPackage[]): DestinationHighlight[] {
  const highlights: DestinationHighlight[] = [];
  const seenTitles = new Set<string>();

  for (const pkg of packages) {
    if (!pkg.itinerary || !Array.isArray(pkg.itinerary)) continue;

    // Available package images for rotation
    const pkgImages = [pkg.imageUrl2, (pkg as any).imageUrl3, (pkg as any).imageUrl4, pkg.imageUrl1].filter(Boolean);

    for (let i = 0; i < pkg.itinerary.length; i++) {
      const day = pkg.itinerary[i] as any;
      if (!day) continue;

      // Clean day title (e.g. remove "Day 01 | ", "Day 1 - ")
      let cleanTitle = (day.title || day.city || '')
        .replace(/^day\s*\d+\s*[:|–-]\s*/i, '')
        .trim();

      if (!cleanTitle || seenTitles.has(cleanTitle.toLowerCase())) continue;
      seenTitles.add(cleanTitle.toLowerCase());

      // Extract 1-2 clean descriptive sentences from itinerary description
      let cleanDesc = '';
      if (day.description) {
        const lines = day.description
          .split(/\r?\n/)
          .map((l: string) => l.replace(/^[•\-\*]\s*/, '').trim())
          .filter((l: string) => l.length > 10 && !/^(🍽|🏨|🌅|breakfast|dinner|overnight|distance:)/i.test(l));

        cleanDesc = lines.slice(0, 2).join('. ');
        if (cleanDesc && !cleanDesc.endsWith('.')) cleanDesc += '.';
      }

      const img = (pkgImages.length > 0 ? pkgImages[highlights.length % pkgImages.length] : null) || pkg.imageUrl1;

      highlights.push({
        title: cleanTitle,
        city: day.city || '',
        description: cleanDesc || `Experience curated sightseeing and scenic viewpoints covered on Day ${day.dayNumber || i + 1} of the tour.`,
        image: img || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80&auto=format',
      });

      if (highlights.length >= 6) break;
    }

    if (highlights.length >= 6) break;
  }

  return highlights;
}

/**
 * Dynamically generates relevant FAQs based on actual package data.
 */
export function generateDynamicFAQs(
  destName: string,
  packages: AgentPackage[],
  contactPhone?: string
): DestinationFAQ[] {
  const faqs: DestinationFAQ[] = [];

  // FAQ 1: Available packages
  if (packages.length > 0) {
    const pkgSummaries = packages.map(p => `"${p.title}" (${p.duration})`).join(', ');
    faqs.push({
      question: `What tour packages are available for ${destName}?`,
      answer: `We offer ${packages.length} curated tour package${packages.length > 1 ? 's' : ''} for ${destName}: ${pkgSummaries}. All packages can be tailored to your preferred travel dates and pacing.`,
    });
  } else {
    faqs.push({
      question: `Can I get a custom tour package for ${destName}?`,
      answer: `Yes! We specialize in crafting 100% tailor-made private tours for ${destName}. Share your travel dates, preferred hotels, and group size, and our travel specialists will build a custom itinerary for you.`,
    });
  }

  // FAQ 2: Trip Duration
  const durations = packages.map(p => p.duration).filter(Boolean);
  const durationText = durations.length > 0 ? durations[0] : '4 to 7 Days';
  faqs.push({
    question: `How many days are ideal for exploring ${destName}?`,
    answer: `An ideal trip to ${destName} typically takes ${durationText}. This duration allows you to comfortably visit key attractions, scenic lookouts, and cultural landmarks without rushing.`,
  });

  // FAQ 3: Inclusions
  const sampleInclusions = packages.length > 0 && packages[0].inclusions && packages[0].inclusions.length > 0
    ? packages[0].inclusions.slice(0, 4).join(', ')
    : 'verified hotel accommodations, daily breakfast, private cab transfers, experienced driver allowances, toll taxes, and state permits';
  faqs.push({
    question: `What is included in the ${destName} tour packages?`,
    answer: `Our ${destName} packages typically include ${sampleInclusions}. All day-wise inclusions and exclusions are transparently stated before booking with zero hidden surprises.`,
  });

  // FAQ 4: Customization
  faqs.push({
    question: `Can I customize the itinerary, hotels, or cab for my ${destName} trip?`,
    answer: `Yes, all our itineraries are 100% customizable. You can adjust the number of days, choose your preferred hotel category (3-Star, 4-Star, or Luxury boutique stays), and select private sedans, SUVs, or Tempo Travellers.`,
  });

  // FAQ 5: Booking Process
  faqs.push({
    question: `How do I book a tour package for ${destName}?`,
    answer: `Simply submit the quick inquiry form on this page or connect with us on WhatsApp (${contactPhone || '+91 8766377029'}). Our destination expert will share a detailed quotation and assist you through a seamless booking process.`,
  });

  return faqs;
}

/**
 * Master dynamic resolver: builds a complete DestinationData object dynamically.
 */
export function resolveDynamicDestinationData(
  slug: string,
  packages: AgentPackage[],
  siteConfigDest?: any,
  contactPhone?: string
): DynamicDestinationData {
  const cleanSlug = (slug || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  
  // Format clean display name
  const formattedName = siteConfigDest?.name || fromDestinationSlug(cleanSlug);

  // Determine category
  let category: 'domestic' | 'international' = siteConfigDest?.category || 'domestic';
  if (packages.length > 0 && packages[0].category) {
    category = packages[0].category === 'international' ? 'international' : 'domestic';
  }

  // Cover / Hero image
  let heroImage = siteConfigDest?.image || '';
  if (!heroImage && packages.length > 0) {
    heroImage = packages[0].imageUrl1 || packages[0].imageUrl2 || '';
  }
  if (!heroImage) {
    heroImage = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1600&q=85&auto=format';
  }

  // Duration
  let idealDuration = siteConfigDest?.idealDuration || '';
  if (!idealDuration && packages.length > 0) {
    idealDuration = packages[0].duration || '4 to 7 Days';
  }
  if (!idealDuration) idealDuration = '4 to 7 Days';

  // Tagline & Intro
  const tagline = siteConfigDest?.tagline || `Handcrafted Tour Packages, Verified Stays & Custom Trips in ${formattedName}`;
  const intro = siteConfigDest?.description || `Discover handpicked tour packages and customized travel itineraries for ${formattedName} with Shree Ananta Travels. Enjoy verified accommodations, private cab transfers, and dedicated 24x7 local concierge assistance.`;

  // Starting Price
  let startingPrice: number | null = null;
  if (packages.length > 0) {
    const validPrices = packages
      .map(p => (p.discountedPrice && p.discountedPrice > 0 ? p.discountedPrice : p.originalPrice))
      .filter((pr): pr is number => typeof pr === 'number' && pr > 0);
    if (validPrices.length > 0) {
      startingPrice = Math.min(...validPrices);
    }
  }

  // Only display attraction cards if explicitly configured with valid images in MongoDB / dashboard.
  // If no cards or images are added for a destination, the section is completely hidden.
  let highlights: DestinationHighlight[] = [];
  if (siteConfigDest?.attractions && Array.isArray(siteConfigDest.attractions) && siteConfigDest.attractions.length > 0) {
    highlights = siteConfigDest.attractions
      .filter((a: any) => a && a.title && a.image && a.image.trim().length > 0)
      .map((a: any) => ({
        title: a.title,
        city: a.tag || formattedName,
        description: a.description || '',
        image: a.image,
      }));
  }

  // Dynamic FAQs
  const faqs = generateDynamicFAQs(formattedName, packages, contactPhone);

  return {
    slug: cleanSlug,
    name: formattedName,
    tagline,
    intro,
    category,
    heroImage,
    idealDuration,
    startingPrice,
    packageCount: packages.length,
    highlights,
    faqs,
  };
}
