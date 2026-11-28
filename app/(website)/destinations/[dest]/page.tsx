import type { Metadata } from 'next';
import DestinationLandingPage from '@website/app/pages/DestinationLandingPage';
import { fromDestinationSlug, toDestinationSlug } from '@/lib/utils/slugify';
import connectDB from '@/lib/db/connect';
import SiteConfig from '@/lib/db/models/SiteConfig';
import Package from '@/lib/db/models/Package';

export const dynamic = 'force-dynamic';

async function getDestinationServerData(destSlug: string) {
  const cleanSlug = destSlug.toLowerCase().trim();
  const destinationName = fromDestinationSlug(cleanSlug);
  let heroImage = '';
  let serverAttractions: any[] = [];
  let category: 'domestic' | 'international' = 'domestic';
  let description = `Discover hand-crafted ${destinationName} tour packages with Shree Ananta Travels. Enjoy verified hotel accommodations, private cab transfers, customized itineraries, and 24x7 local support.`;

  try {
    await connectDB();
    const config = await SiteConfig.findOne({ _singleton: true }, 'destinations').lean();
    if (config?.destinations && Array.isArray(config.destinations)) {
      const match = config.destinations.find((d: any) => {
        const cleanName = (d.name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanTarget = cleanSlug.replace(/[^a-z0-9]/g, '');
        const dSlug = toDestinationSlug(d.name || '');
        return cleanName === cleanTarget || cleanSlug === dSlug;
      });
      if (match) {
        if (match.image) heroImage = match.image;
        if (match.category) category = match.category;
        if (match.description) description = match.description;
        if (match.attractions && Array.isArray(match.attractions)) {
          serverAttractions = JSON.parse(JSON.stringify(match.attractions));
        }
      }
    }

    if (!heroImage) {
      const pkg = await Package.findOne(
        {
          isActive: { $ne: false },
          $or: [
            { location: new RegExp(destinationName, 'i') },
            { title: new RegExp(destinationName, 'i') },
            { tags: new RegExp(destinationName, 'i') },
          ],
        },
        'imageUrl1 category description'
      ).lean();

      if (pkg) {
        if (pkg.imageUrl1) heroImage = pkg.imageUrl1;
        if (pkg.category) category = pkg.category === 'international' ? 'international' : 'domestic';
        if (pkg.description && !description) description = pkg.description;
      }
    }
  } catch (err) {
    console.warn('Error loading destination server data:', err);
  }

  if (!heroImage) {
    heroImage = 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&q=80&auto=format';
  }

  return { destinationName, heroImage, category, description, serverAttractions };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ dest: string }>;
}): Promise<Metadata> {
  const { dest } = await params;
  const { destinationName, heroImage, description } = await getDestinationServerData(dest);

  let title = `${destinationName} Tour Packages: Best Deals & Custom Itineraries | Shree Ananta Travels`;
  if (title.length > 65) {
    title = `${destinationName} Tour Packages & Trips | Shree Ananta Travels`;
  }

  const canonicalUrl = `/destinations/${dest.toLowerCase()}`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      type: 'website',
      images: [
        {
          url: heroImage,
          width: 1200,
          height: 630,
          alt: `${destinationName} Tour Packages - Shree Ananta Travels`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [heroImage],
    },
  };
}

export default async function DestinationRoutePage({
  params,
}: {
  params: Promise<{ dest: string }>;
}) {
  const { dest } = await params;
  const { destinationName, heroImage, category, description, serverAttractions } = await getDestinationServerData(dest);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.shreeanantatravels.com';

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Destinations',
        item: `${baseUrl}/destinations`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${destinationName} Tour Packages`,
        item: `${baseUrl}/destinations/${dest}`,
      },
    ],
  };

  const touristDestinationLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: destinationName,
    description,
    image: heroImage,
    touristType: ['Family', 'Couples', 'Cultural Heritage', 'Adventure'],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(touristDestinationLd) }}
      />
      <DestinationLandingPage
        destinationSlug={dest}
        category={category}
        initialAttractions={serverAttractions}
      />
    </>
  );
}
