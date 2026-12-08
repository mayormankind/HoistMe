export type SamplePortfolio = {
  slug: string;
  businessName: string;
  tagline: string;
  about: string;
  template: string;
  services: string[];
};

// Showcase samples for the landing page. These are the three sample
// portfolios seeded by supabase/seed.sql once a demo account exists.
// They link to real public pages at /p/[slug]. Run the seed file
// after creating the demo user and the pages will load from the database.
export const SAMPLE_PORTFOLIOS: SamplePortfolio[] = [
  {
    slug: "asoge-tailoring",
    businessName: "Asoge Tailoring",
    tagline: "Sharp fits, sewn to measure in Ibadan",
    about:
      "Asoge Tailoring makes made-to-measure suits, agbada and everyday wear. Book a fitting, pick your fabric and get a fit that is made for you.",
    template: "Template 1",
    services: ["Made-to-measure suits", "Agbada and native wear", "Alterations and repairs"],
  },
  {
    slug: "fola-the-tailor",
    businessName: "Fola the Tailor",
    tagline: "Clean cuts for work and weddings",
    about:
      "Fola the Tailor sews workwear and wedding outfits with a clean finish. Send your measurements, choose a style and get a fitting date.",
    template: "Template 1",
    services: ["Wedding outfits", "Workwear", "Ankara styles"],
  },
  {
    slug: "weavetheweevil",
    businessName: "WeaveTheWeevil",
    tagline: "Handwoven fabrics and home pieces",
    about:
      "WeaveTheWeevil weaves fabrics and home pieces by hand. Browse the latest weaves, order a piece and have it delivered to your door.",
    template: "Template 2",
    services: ["Handwoven fabrics", "Home pieces", "Custom orders"],
  },
];
