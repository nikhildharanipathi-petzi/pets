import { Navbar } from "@/components/navbar";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Story } from "@/components/story/story";
import { Problem, Safety, Services, Audience, About } from "@/components/sections";
import { EarlyAccess } from "@/components/early-access";
import { Footer } from "@/components/footer";
import { site } from "@/lib/site";

// Structured data: tells Google the brand name, logo and site for search results
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      url: `${site.url}/`,
      logo: `${site.url}/logo.png`,
      email: site.email,
      description: site.description,
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: site.name,
      alternateName: ["Petzi pet walking", "petzi.info"],
      url: `${site.url}/`,
      publisher: { "@id": `${site.url}/#organization` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SmoothScroll />
      <Navbar />
      <main className="flex-1">
        <Story />
        {/* the rest of the page slides over the pinned story like a sheet */}
        <div className="relative z-10 -mt-10 rounded-t-[2.5rem] bg-cream">
          <Problem />
          <Safety />
          <Services />
          <Audience />
          <About />
          <EarlyAccess />
        </div>
      </main>
      <Footer />
    </>
  );
}
