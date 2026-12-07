"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { portfolioFormSchema, type PortfolioFormValues } from "@/lib/validation";
import { slugify } from "@/lib/slug";
import { checkSlug, createPortfolioByTemplateSlug } from "@/lib/actions/portfolios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const TEMPLATES = [
  {
    id: "template-1",
    name: "Template 1",
    description: "A full portfolio page with header, services, samples and footer.",
  },
  {
    id: "template-2",
    name: "Template 2",
    description: "A simpler layout with a header and hero section.",
  },
];

export default function NewPortfolioPage() {
  const [templateSlug, setTemplateSlug] = useState("template-1");
  const [slugMessage, setSlugMessage] = useState("");
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PortfolioFormValues>({
    resolver: zodResolver(portfolioFormSchema),
    defaultValues: {
      businessName: "",
      slug: "",
      tagline: "",
      about: "",
      contactEmail: "",
      phone: "",
      heroImageUrl: "",
      logoUrl: "",
      templateId: "00000000-0000-0000-0000-000000000000",
      services: [],
      samples: [],
    },
  });
  const businessName = watch("businessName");
  const slug = watch("slug");

  async function onSubmit(values: PortfolioFormValues) {
    const result = await createPortfolioByTemplateSlug(values, templateSlug);
    if (result?.error) toast.error(result.error);
  }

  return (
    <div className="mx-auto min-h-screen max-w-2xl bg-slate-50 px-4 py-10">
      <Link href="/dashboard" className="text-sm text-teal-700 underline">
        Back to dashboard
      </Link>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Create a portfolio</CardTitle>
          <CardDescription>Pick a template and add your business details.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Template</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {TEMPLATES.map((template) => (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setTemplateSlug(template.id)}
                    className={`rounded-lg border p-4 text-left ${
                      templateSlug === template.id
                        ? "border-teal-700 bg-teal-50"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    <span className="font-semibold">{template.name}</span>
                    <span className="mt-1 block text-sm text-slate-600">{template.description}</span>
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="space-y-2">
              <Label htmlFor="businessName">Business name</Label>
              <Input
                id="businessName"
                {...register("businessName")}
                placeholder="Asoge Tailoring"
                onChange={(event) => {
                  const value = event.target.value;
                  setValue("businessName", value);
                  if (!slug) setValue("slug", slugify(value));
                }}
              />
              {errors.businessName ? <p className="text-sm text-red-600">{errors.businessName.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug, your public link</Label>
              <div className="flex gap-2">
                <Input
                  id="slug"
                  {...register("slug")}
                  placeholder="asoge-tailoring"
                  onChange={(event) => setValue("slug", slugify(event.target.value))}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={async () => {
                    const result = await checkSlug(slug);
                    setSlugMessage(result.available ? "That slug is available." : result.reason);
                  }}
                >
                  Check
                </Button>
              </div>
              <p className="text-sm text-slate-500">
                Your portfolio will live at /p/{slug || "your-business"}. {slugMessage}
              </p>
              {errors.slug ? <p className="text-sm text-red-600">{errors.slug.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="tagline">Tagline</Label>
              <Input id="tagline" {...register("tagline")} placeholder="Sharp fits, sewn to measure" />
              {errors.tagline ? <p className="text-sm text-red-600">{errors.tagline.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="about">About</Label>
              <Textarea id="about" {...register("about")} placeholder="A short paragraph about the business." />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact email</Label>
                <Input id="contactEmail" type="email" {...register("contactEmail")} placeholder="hello@example.com" />
                {errors.contactEmail ? <p className="text-sm text-red-600">{errors.contactEmail.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" {...register("phone")} placeholder="+234 ..." />
              </div>
            </div>
            <p className="text-sm text-slate-500">
              Business: {businessName || "not entered yet"}. You can add services and samples
              in the editor after creating the portfolio.
            </p>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create portfolio"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
