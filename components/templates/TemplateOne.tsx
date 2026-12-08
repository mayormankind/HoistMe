import Link from "next/link";
import type { Portfolio } from "@/lib/types";

export function TemplateOne({ portfolio }: { portfolio: Portfolio }) {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="border-b border-slate-200">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-lg font-bold">{portfolio.business_name}</span>
          <nav className="flex gap-4 text-sm text-slate-600">
            <a href="#services">Services</a>
            <a href="#samples">Work</a>
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4">
        <section className="py-16">
          {portfolio.hero_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={portfolio.hero_image_url}
              alt={portfolio.business_name}
              className="mb-8 h-64 w-full rounded-lg object-cover"
            />
          ) : null}
          <h1 className="text-4xl font-bold leading-tight">{portfolio.tagline}</h1>
          {portfolio.about ? (
            <p className="mt-4 max-w-2xl text-lg text-slate-600">{portfolio.about}</p>
          ) : null}
        </section>
        <section id="services" className="border-t border-slate-200 py-12">
          <h2 className="text-2xl font-bold">What we do</h2>
          {portfolio.content.services.length === 0 ? (
            <p className="mt-4 text-slate-500">No services listed yet.</p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {portfolio.content.services.map((service) => (
                <article key={service.title} className="rounded-lg border border-slate-200 p-5">
                  <h3 className="font-semibold">{service.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{service.description}</p>
                </article>
              ))}
            </div>
          )}
        </section>
        <section id="samples" className="border-t border-slate-200 py-12">
          <h2 className="text-2xl font-bold">Our work</h2>
          {portfolio.content.samples.length === 0 ? (
            <p className="mt-4 text-slate-500">No samples yet.</p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {portfolio.content.samples.map((sample) => (
                <article key={sample.title} className="overflow-hidden rounded-lg border border-slate-200">
                  {sample.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sample.imageUrl} alt={sample.title} className="h-40 w-full object-cover" />
                  ) : null}
                  <div className="p-4">
                    <h3 className="font-semibold">{sample.title}</h3>
                    {sample.link ? (
                      <a href={sample.link} className="mt-1 block text-sm text-teal-700 underline">
                        View sample
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <section id="contact" className="border-t border-slate-200 py-12">
          <h2 className="text-2xl font-bold">Contact</h2>
          <p className="mt-4 text-slate-600">
            {portfolio.contact_email ? (
              <a href={`mailto:${portfolio.contact_email}`} className="text-teal-700 underline">
                {portfolio.contact_email}
              </a>
            ) : (
              "No contact email listed yet."
            )}
          </p>
          {portfolio.phone ? <p className="mt-1 text-slate-600">{portfolio.phone}</p> : null}
        </section>
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        <p>
          {portfolio.business_name} - made with{" "}
          <Link href="/" className="text-teal-700 underline">
            HoistMe
          </Link>
        </p>
      </footer>
    </div>
  );
}
