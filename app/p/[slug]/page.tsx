import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublishedPortfolioBySlug } from "@/lib/actions/portfolios";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const portfolio = await getPublishedPortfolioBySlug(slug);
  if (!portfolio) return { title: "Portfolio not found - HoistMe" };
  return {
    title: `${portfolio.business_name} - HoistMe`,
    description: portfolio.tagline,
  };
}

export default async function PublicPortfolioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const portfolio = await getPublishedPortfolioBySlug(slug);
  if (!portfolio) notFound();
  return <PortfolioRenderer portfolio={portfolio} />;
}
