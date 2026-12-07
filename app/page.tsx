import Link from "next/link";
import { SAMPLE_PORTFOLIOS } from "@/lib/sample-portfolios";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

const TYPING_WORDS = ["stress", "coding", "hiring", "borrowing"];

function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-xl font-bold text-slate-900">
          HoistMe
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          <a href="#about" className="text-slate-600 hover:text-slate-900">
            About
          </a>
          <a href="#showcase" className="text-slate-600 hover:text-slate-900">
            Showcase
          </a>
          {signedIn ? (
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-slate-600 hover:text-slate-900">
                Sign in
              </Link>
              <Link href="/signup">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteHeader signedIn={!!user} />
      <main>
        <section className="mx-auto max-w-6xl px-4 py-20 text-center">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
            Create a portfolio for your business, without {TYPING_WORDS.join(", ")}.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
            Pick a template, edit it in place and publish a portfolio site. No code, no
            designer and no hiring needed.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/signup">
              <Button size="lg">Create your portfolio</Button>
            </Link>
            <a href="#showcase">
              <Button size="lg" variant="secondary">
                See examples
              </Button>
            </a>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-bold">How it works</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <article className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-semibold">1. Pick a template</h3>
              <p className="mt-2 text-sm text-slate-600">
                Choose a layout that fits your business. Two templates are available to start with.
              </p>
            </article>
            <article className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-semibold">2. Edit it in place</h3>
              <p className="mt-2 text-sm text-slate-600">
                Change the business name, services, samples and contact details. Save and the
                preview updates.
              </p>
            </article>
            <article className="rounded-lg border border-slate-200 bg-white p-6">
              <h3 className="font-semibold">3. Publish and share</h3>
              <p className="mt-2 text-sm text-slate-600">
                Publish and share your link, like hoistme.vercel.app/p/your-business. Customers
                see a clean portfolio page.
              </p>
            </article>
          </div>
        </section>

        <section id="showcase" className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-2xl font-bold">Showcase</h2>
          <p className="mt-2 text-slate-600">
            Sample portfolios made with HoistMe. Open one to see a published portfolio.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {SAMPLE_PORTFOLIOS.map((sample) => (
              <article key={sample.slug} className="rounded-lg border border-slate-200 bg-white p-6">
                <p className="text-xs font-medium uppercase tracking-wide text-teal-700">
                  {sample.template}
                </p>
                <h3 className="mt-2 text-lg font-semibold">{sample.businessName}</h3>
                <p className="mt-1 text-sm text-slate-600">{sample.tagline}</p>
                <p className="mt-3 text-sm text-slate-600">{sample.about}</p>
                <ul className="mt-4 space-y-1 text-sm text-slate-600">
                  {sample.services.map((service) => (
                    <li key={service}>- {service}</li>
                  ))}
                </ul>
                <Link href={`/p/${sample.slug}`} className="mt-4 inline-block text-sm font-medium text-teal-700 underline">
                  View portfolio
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-sm text-slate-600">
          <p>HoistMe - a portfolio builder for businesses.</p>
          <nav className="flex gap-4">
            <Link href="https://github.com/mayormankind/HoistMe" className="hover:text-slate-900">
              GitHub
            </Link>
            <Link href="https://www.mayowamakinde.dev" className="hover:text-slate-900">
              mayowamakinde.dev
            </Link>
            <Link href="/login" className="hover:text-slate-900">
              Sign in
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
