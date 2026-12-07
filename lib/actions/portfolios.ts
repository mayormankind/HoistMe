"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { portfolioFormSchema, type PortfolioFormValues } from "@/lib/validation";
import { isValidSlug } from "@/lib/slug";
import { normaliseContent, type Portfolio } from "@/lib/types";

type SectionRow = {
  section_type: string;
  title: string | null;
  body: string | null;
  content: unknown;
};

function assemblePortfolio(row: Record<string, unknown>, sections: SectionRow[]): Portfolio {
  const servicesSection = sections.find((s) => s.section_type === "services");
  const samplesSection = sections.find((s) => s.section_type === "samples");
  const content = normaliseContent({
    services: (servicesSection?.content as { services?: unknown })?.services ?? [],
    samples: (samplesSection?.content as { samples?: unknown })?.samples ?? [],
  });
  return {
    id: String(row.id),
    owner_id: String(row.owner_id),
    template_id: String(row.template_id),
    business_name: String(row.business_name),
    slug: String(row.slug),
    tagline: String(row.tagline ?? ""),
    about: (row.about as string | null) ?? null,
    contact_email: (row.contact_email as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    hero_image_url: (row.hero_image_url as string | null) ?? null,
    logo_url: (row.logo_url as string | null) ?? null,
    is_published: Boolean(row.is_published),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
    content,
    templates: (row.templates as Portfolio["templates"]) ?? null,
  };
}

async function fetchSections(supabase: Awaited<ReturnType<typeof createClient>>, portfolioId: string) {
  const { data } = await supabase
    .from("portfolio_sections")
    .select("section_type, title, body, content")
    .eq("portfolio_id", portfolioId)
    .order("sort_order", { ascending: true });
  return (data ?? []) as SectionRow[];
}

export async function getMyPortfolios(): Promise<Portfolio[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase
    .from("portfolios")
    .select("*, templates(name, slug)")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });
  const rows = (data ?? []) as Record<string, unknown>[];
  const out: Portfolio[] = [];
  for (const row of rows) {
    const sections = await fetchSections(supabase, String(row.id));
    out.push(assemblePortfolio(row, sections));
  }
  return out;
}

export async function getPortfolioById(id: string): Promise<Portfolio | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("portfolios")
    .select("*, templates(name, slug)")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();
  if (!data) return null;
  const sections = await fetchSections(supabase, id);
  return assemblePortfolio(data as Record<string, unknown>, sections);
}

export async function getPublishedPortfolioBySlug(slug: string): Promise<Portfolio | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("portfolios")
    .select("*, templates(name, slug)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();
  if (!data) return null;
  const sections = await fetchSections(supabase, String(data.id));
  return assemblePortfolio(data as Record<string, unknown>, sections);
}

export async function checkSlug(slug: string, excludeId?: string) {
  if (!isValidSlug(slug)) return { available: false, reason: "Slug can only use lowercase letters, numbers and hyphens, 3 to 50 characters." };
  const supabase = await createClient();
  let query = supabase.from("portfolios").select("id").eq("slug", slug);
  if (excludeId) query = query.neq("id", excludeId);
  const { data } = await query.maybeSingle();
  if (data) return { available: false, reason: "That slug is already taken." };
  return { available: true, reason: "" };
}

async function saveSections(
  supabase: Awaited<ReturnType<typeof createClient>>,
  portfolioId: string,
  values: PortfolioFormValues
) {
  await supabase.from("portfolio_sections").upsert(
    {
      portfolio_id: portfolioId,
      section_type: "services",
      title: "What we do",
      body: "",
      content: { services: values.services },
      sort_order: 1,
    },
    { onConflict: "portfolio_id,section_type" }
  );
  await supabase.from("portfolio_sections").upsert(
    {
      portfolio_id: portfolioId,
      section_type: "samples",
      title: "Our work",
      body: "",
      content: { samples: values.samples },
      sort_order: 2,
    },
    { onConflict: "portfolio_id,section_type" }
  );
}

export async function createPortfolio(values: PortfolioFormValues) {
  const parsed = portfolioFormSchema.safeParse(values);
  if (!parsed.success) return { error: "Check the form for errors and try again." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in first." };
  const slugCheck = await checkSlug(parsed.data.slug);
  if (!slugCheck.available) return { error: slugCheck.reason };
  const { data, error } = await supabase
    .from("portfolios")
    .insert({
      owner_id: user.id,
      template_id: parsed.data.templateId,
      business_name: parsed.data.businessName,
      slug: parsed.data.slug,
      tagline: parsed.data.tagline,
      about: parsed.data.about || null,
      contact_email: parsed.data.contactEmail || null,
      phone: parsed.data.phone || null,
      hero_image_url: parsed.data.heroImageUrl || null,
      logo_url: parsed.data.logoUrl || null,
      is_published: false,
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Could not create the portfolio. Try again." };
  await saveSections(supabase, String(data.id), parsed.data);
  revalidatePath("/dashboard");
  redirect(`/dashboard/${String(data.id)}/edit`);
}

export async function createPortfolioByTemplateSlug(
  values: PortfolioFormValues,
  templateSlug: string
) {
  const supabase = await createClient();
  const { data: template } = await supabase
    .from("templates")
    .select("id")
    .eq("slug", templateSlug)
    .eq("is_active", true)
    .single();
  if (!template) return { error: "That template does not exist. Run the database migration first." };
  return createPortfolio({ ...values, templateId: String(template.id) });
}

export async function getTemplates() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("templates")
    .select("id, name, slug, description, is_active")
    .eq("is_active", true)
    .order("name", { ascending: true });
  return (data ?? []) as { id: string; name: string; slug: string; description: string; is_active: boolean }[];
}

export async function updatePortfolio(id: string, values: PortfolioFormValues) {
  const parsed = portfolioFormSchema.safeParse(values);
  if (!parsed.success) return { error: "Check the form for errors and try again." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in first." };
  const slugCheck = await checkSlug(parsed.data.slug, id);
  if (!slugCheck.available) return { error: slugCheck.reason };
  const { error } = await supabase
    .from("portfolios")
    .update({
      template_id: parsed.data.templateId,
      business_name: parsed.data.businessName,
      slug: parsed.data.slug,
      tagline: parsed.data.tagline,
      about: parsed.data.about || null,
      contact_email: parsed.data.contactEmail || null,
      phone: parsed.data.phone || null,
      hero_image_url: parsed.data.heroImageUrl || null,
      logo_url: parsed.data.logoUrl || null,
    })
    .eq("id", id)
    .eq("owner_id", user.id);
  if (error) return { error: "Could not save the portfolio. Try again." };
  await saveSections(supabase, id, parsed.data);
  revalidatePath("/dashboard");
  revalidatePath(`/p/${parsed.data.slug}`);
  return { ok: true };
}

export async function deletePortfolio(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  await supabase.from("portfolios").delete().eq("id", id).eq("owner_id", user.id);
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function setPublished(id: string, published: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  await supabase
    .from("portfolios")
    .update({ is_published: published })
    .eq("id", id)
    .eq("owner_id", user.id);
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function uploadPortfolioImage(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in first." };
  const file = formData.get("file") as File | null;
  const portfolioId = String(formData.get("portfolioId") ?? "");
  const kind = String(formData.get("kind") ?? "image");
  if (!file || file.size === 0) return { error: "Pick an image file first." };
  if (!file.type.startsWith("image/")) return { error: "Only image files can be uploaded." };
  if (file.size > 5 * 1024 * 1024) return { error: "Image must be 5 MB or less." };
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${user.id}/${portfolioId}/${kind}-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("portfolio-images").upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) return { error: "Could not upload the image. Try again." };
  const {
    data: { publicUrl },
  } = supabase.storage.from("portfolio-images").getPublicUrl(path);
  return { url: publicUrl };
}
