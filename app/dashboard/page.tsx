import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyPortfolios } from "@/lib/actions/portfolios";
import { signOut } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PortfolioActions } from "@/components/dashboard/PortfolioActions";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const portfolios = await getMyPortfolios();
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-xl font-bold">
            HoistMe
          </Link>
          <nav className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:block">{user.email}</span>
            <Link href="/settings" className="text-slate-600 hover:text-slate-900">
              Settings
            </Link>
            <form action={signOut}>
              <Button size="sm" variant="secondary" type="submit">
                Sign out
              </Button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Your portfolios</h1>
            <p className="mt-1 text-slate-600">
              Create a portfolio, edit it and publish it when it is ready.
            </p>
          </div>
          <Link href="/dashboard/new">
            <Button>Create portfolio</Button>
          </Link>
        </div>
        {portfolios.length === 0 ? (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>No portfolios yet</CardTitle>
              <CardDescription>
                Create your first portfolio. Pick a template, add your business details and
                publish it.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/new">
                <Button>Create your first portfolio</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {portfolios.map((portfolio) => (
              <Card key={portfolio.id}>
                <CardHeader>
                  <CardTitle>{portfolio.business_name}</CardTitle>
                  <CardDescription>
                    {portfolio.tagline} - {portfolio.templates?.name ?? "Template 1"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm">
                    <span
                      className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
                        portfolio.is_published
                          ? "bg-teal-100 text-teal-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {portfolio.is_published ? "Published" : "Draft"}
                    </span>
                    <span className="ml-2 text-slate-500">/p/{portfolio.slug}</span>
                  </p>
                  <PortfolioActions
                    id={portfolio.id}
                    slug={portfolio.slug}
                    isPublished={portfolio.is_published}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
