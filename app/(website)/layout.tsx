import { AgentProvider } from "@website/app/context/AgentContext";
import { ThemeProvider } from "@website/app/context/ThemeContext";
import AgentThemeSync from "@website/app/components/AgentThemeSync";
import ScrollRestorationManager from "@website/app/components/ScrollRestorationManager";
import NavigationProgressBar from "@website/app/components/NavigationProgressBar";
import connectDB from "@/lib/db/connect";
import Package from "@/lib/db/models/Package";
import SiteConfig from "@/lib/db/models/SiteConfig";
import AdminUser from "@/lib/db/models/AdminUser";
import { getDisplayPhone, getWhatsAppUrl, DEFAULT_CONTACT_PHONE } from "@/lib/utils/contactConfig";

export const dynamic = 'force-dynamic';

function getSiteGraphSchema(phone: string) {
  const displayPhone = getDisplayPhone(phone);
  const waUrl = getWhatsAppUrl(phone);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.shreeanantatravels.com/#website",
        url: "https://www.shreeanantatravels.com",
        name: "Shree Ananta Travels",
        alternateName: [
          "kailash and Adi Kailash Yatra Agency in India",
          "Shree Ananta Travels Delhi",
        ],
        description:
          "kailash and Adi Kailash Yatra Agency in India. Leading pilgrimage and travel agency for Kailash Mansarovar, Adi Kailash, Char Dham, domestic holidays and international tour packages.",
        publisher: {
          "@id": "https://www.shreeanantatravels.com/#organization",
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate:
              "https://www.shreeanantatravels.com/packages?search={search_term_string}",
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "TravelAgency",
        "@id": "https://www.shreeanantatravels.com/#organization",
        name: "Shree Ananta Travels",
        alternateName: "Kailash and Adi Kailash Yatra Agency in India",
        url: "https://www.shreeanantatravels.com",
        logo: "https://www.shreeanantatravels.com/uploads/shree-ananta-logo.webp",
        ...(displayPhone ? { telephone: displayPhone } : {}),
        email: "shreeanantatravels@gmail.com",
        priceRange: "₹₹",
        sameAs: [
          "https://www.facebook.com/shreeanantatravels",
          "https://www.instagram.com/shreeanantatravels",
          ...(waUrl && waUrl !== "#" ? [waUrl] : []),
        ],
      description:
        "Kailash and Adi Kailash Yatra Agency in India. Providing complete Tibet permits, certified Sherpas, pure veg meals, and customized domestic & international tour packages.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "East of Kailash",
        addressLocality: "Delhi",
        postalCode: "110065",
        addressCountry: "IN",
      },
      areaServed: {
        "@type": "Country",
        name: "India",
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Pilgrimage and Holiday Tour Packages",
        itemListElement: [
          {
            "@type": "OfferCatalog",
            name: "Kailash Mansarovar Yatra Packages",
          },
          {
            "@type": "OfferCatalog",
            name: "Adi Kailash & Om Parvat Yatra Packages",
          },
          {
            "@type": "OfferCatalog",
            name: "Char Dham Yatra Packages",
          },
          {
            "@type": "OfferCatalog",
            name: "Domestic Holiday Tour Packages",
          },
          {
            "@type": "OfferCatalog",
            name: "International Holiday Packages",
          },
        ],
      },
    },
    {
      "@type": "SiteNavigationElement",
      name: "Kailash Mansarovar",
      url: "https://www.shreeanantatravels.com/kailash-mansarovar",
      description:
        "Sacred Mount Kailash & Lake Mansarovar Yatra by Helicopter and Overland routes with complete Tibet permits and Sherpa support.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "Adi Kailash & Spiritual",
      url: "https://www.shreeanantatravels.com/spiritual",
      description:
        "Divine Adi Kailash, Om Parvat and Himalayan spiritual yatras with dedicated local guides and permits.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "Char Dham",
      url: "https://www.shreeanantatravels.com/spiritual",
      description:
        "Book Char Dham Yatra 2026 packages with family, group, and helicopter options across Yamunotri, Gangotri, Kedarnath & Badrinath.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "Domestic",
      url: "https://www.shreeanantatravels.com/domestic",
      description:
        "Curated domestic tour packages across Kashmir, Kerala, Rajasthan, Himachal Pradesh, Ladakh and Andaman.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "International",
      url: "https://www.shreeanantatravels.com/international",
      description:
        "Explore international tour packages for Dubai, Vietnam, Thailand, Bali, Europe, Singapore and Nepal.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "All Packages",
      url: "https://www.shreeanantatravels.com/packages",
      description:
        "Browse all pilgrimage and holiday tour packages with transparent pricing and customized itineraries.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "Destinations",
      url: "https://www.shreeanantatravels.com/destinations",
      description:
        "Discover popular travel and pilgrimage destinations across India and worldwide.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "About Us",
      url: "https://www.shreeanantatravels.com/about",
      description:
        "Learn about Shree Ananta Travels, India trusted travel and spiritual pilgrimage agency.",
    },
    {
      "@type": "SiteNavigationElement",
      name: "Contact",
      url: "https://www.shreeanantatravels.com/contact",
      description:
        "Contact our travel concierge desk for customized quotes, route guidance, and 24/7 assistance.",
    },
  ],
  };
}

export default async function WebsiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let initialPackages: any[] = [];
  let initialSiteConfig: any = null;
  let initialAgent: any = null;
  let dynamicPhone = DEFAULT_CONTACT_PHONE;

  try {
    await connectDB();
    const [pkgs, cfg, adminUser] = await Promise.all([
      Package.find({ isActive: true })
        .select('title slug description location duration category packageType originalPrice discountedPrice imageUrl1 imageUrl2 isActive isTrending hasOffer badges tags destinations departure tourStyle inclusions exclusions createdAt')
        .sort({ createdAt: -1 })
        .lean(),
      SiteConfig.findOne({ _singleton: true }).lean(),
      AdminUser.findOne().select('name businessName email whatsapp logo tagline theme').lean(),
    ]);
    initialPackages = JSON.parse(JSON.stringify(pkgs || []));
    initialSiteConfig = JSON.parse(JSON.stringify(cfg || null));
    initialAgent = JSON.parse(JSON.stringify(adminUser || null));
    dynamicPhone = (initialAgent?.whatsapp?.trim()) || (initialSiteConfig?.contactPhone?.trim()) || DEFAULT_CONTACT_PHONE;
    if (initialSiteConfig) {
      initialSiteConfig.contactPhone = dynamicPhone;
    }
    if (initialAgent) {
      initialAgent.whatsapp = dynamicPhone;
      initialAgent.phone = dynamicPhone;
    }
  } catch (error) {
    console.error("Failed to pre-fetch website data during SSR:", error);
  }

  return (
    <AgentProvider
      initialPackages={initialPackages}
      initialSiteConfig={initialSiteConfig}
      initialAgent={initialAgent}
    >
      <ThemeProvider>
        <NavigationProgressBar />
        <AgentThemeSync />
        <ScrollRestorationManager />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(getSiteGraphSchema(dynamicPhone)) }}
        />
        {children}
      </ThemeProvider>
    </AgentProvider>
  );
}
