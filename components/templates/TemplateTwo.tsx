import Link from "next/link";
import type { Portfolio } from "@/lib/types";

export function TemplateTwo({ portfolio }: { portfolio: Portfolio }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white shadow-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-5">
          <span className="text-xl font-bold">{portfolio.business_name}</span>
          <a href="#contact" className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">
            Contact us
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4">
        <section className="py-20 text-center">
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">{portfolio.tagline}</h1>
          {portfolio.about ? (
            <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600">{portfolio.about}</p>
          ) : null}
          {portfolio.hero_image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={portfolio.hero_image_url}
              alt={portfolio.business_name}
              className="mx-auto mt-10 h-72 w-full max-w-2xl rounded-lg object-cover"
            />
          ) : null}
        </section>
        <section className="py-10">
          <h2 className="text-center text-2xl font-bold">What we do</h2>
          {portfolio.content.services.length === 0 ? (
            <p className="mt-4 text-center text-slate-500">No services listed yet.</p>
          ) : (
            <ul className="mx-auto mt-8 max-w-xl space-y-4">
              {portfolio.content.services.map((service) => (
                <li key={service.title} className="rounded-lg border border-slate-200 bg-white p-5">
                  <h3 className="font-semibold">{service.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{service.description}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
        {portfolio.content.samples.length > 0 ? (
          <section className="py-10">
            <h2 className="text-center text-2xl font-bold">Our work</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {portfolio.content.samples.map((sample) => (
                <article key={sample.title} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                  {sample.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sample.imageUrl} alt={sample.title} className="h-44 w-full object-cover" />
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
          </section>
        ) : null}
        <section id="contact" className="py-12 text-center">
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
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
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
