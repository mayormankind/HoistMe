export type ServiceItem = {
  title: string;
  description: string;
};

export type SampleItem = {
  title: string;
  imageUrl: string;
  link: string;
};

export type PortfolioContent = {
  services: ServiceItem[];
  samples: SampleItem[];
};

export type Template = {
  id: string;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
};

export type Portfolio = {
  id: string;
  owner_id: string;
  template_id: string;
  business_name: string;
  slug: string;
  tagline: string;
  about: string | null;
  contact_email: string | null;
  phone: string | null;
  hero_image_url: string | null;
  logo_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  content: PortfolioContent;
  templates?: { name: string; slug: string } | null;
};

export function emptyContent(): PortfolioContent {
  return { services: [], samples: [] };
}

export function normaliseContent(value: unknown): PortfolioContent {
  if (!value || typeof value !== "object") return emptyContent();
  const raw = value as { services?: unknown; samples?: unknown };
  const services = Array.isArray(raw.services)
    ? raw.services
        .filter((s): s is ServiceItem => !!s && typeof s === "object")
        .map((s) => ({
          title: String((s as ServiceItem).title ?? ""),
          description: String((s as ServiceItem).description ?? ""),
        }))
    : [];
  const samples = Array.isArray(raw.samples)
    ? raw.samples
        .filter((s): s is SampleItem => !!s && typeof s === "object")
        .map((s) => ({
          title: String((s as SampleItem).title ?? ""),
          imageUrl: String((s as SampleItem).imageUrl ?? ""),
          link: String((s as SampleItem).link ?? ""),
        }))
    : [];
  return { services, samples };
}
