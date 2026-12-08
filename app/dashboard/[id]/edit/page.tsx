import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPortfolioById, getTemplates } from "@/lib/actions/portfolios";
import { PortfolioEditor } from "@/components/editor/PortfolioEditor";
import { PortfolioActions } from "@/components/dashboard/PortfolioActions";

export default async function EditPortfolioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const portfolio = await getPortfolioById(id);
  if (!portfolio) notFound();
  const templates = await getTemplates();
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/dashboard" className="text-sm text-teal-700 underline">
              Back to dashboard
            </Link>
            <h1 className="mt-2 text-2xl font-bold">Edit {portfolio.business_name}</h1>
            <p className="text-slate-600">
              {portfolio.is_published ? "Published" : "Draft"} - /p/{portfolio.slug}
            </p>
          </div>
          <PortfolioActions id={portfolio.id} slug={portfolio.slug} isPublished={portfolio.is_published} />
        </div>
        <PortfolioEditor portfolio={portfolio} templates={templates} />
      </div>
    </div>
  );
}
