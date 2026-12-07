"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { portfolioFormSchema, type PortfolioFormValues } from "@/lib/validation";
import { slugify } from "@/lib/slug";
import { checkSlug, updatePortfolio, uploadPortfolioImage } from "@/lib/actions/portfolios";
import type { Portfolio, Template } from "@/lib/types";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PortfolioEditor({
  portfolio,
  templates,
}: {
  portfolio: Portfolio;
  templates: Template[];
}) {
  const [slugMessage, setSlugMessage] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<PortfolioFormValues>({
    resolver: zodResolver(portfolioFormSchema),
    defaultValues: {
      businessName: portfolio.business_name,
      slug: portfolio.slug,
      tagline: portfolio.tagline,
      about: portfolio.about ?? "",
      contactEmail: portfolio.contact_email ?? "",
      phone: portfolio.phone ?? "",
      heroImageUrl: portfolio.hero_image_url ?? "",
      logoUrl: portfolio.logo_url ?? "",
      templateId: portfolio.template_id,
      services: portfolio.content.services,
      samples: portfolio.content.samples,
    },
  });
  const services = useFieldArray({ control, name: "services" });
  const samples = useFieldArray({ control, name: "samples" });
  const watched = watch();

  const preview: Portfolio = {
    ...portfolio,
    business_name: watched.businessName,
    slug: watched.slug,
    tagline: watched.tagline,
    about: watched.about,
    contact_email: watched.contactEmail,
    phone: watched.phone,
    hero_image_url: watched.heroImageUrl,
    logo_url: watched.logoUrl,
    template_id: watched.templateId,
    templates: templates.find((t) => t.id === watched.templateId)
      ? { name: templates.find((t) => t.id === watched.templateId)!.name, slug: templates.find((t) => t.id === watched.templateId)!.slug }
      : portfolio.templates,
    content: { services: watched.services ?? [], samples: watched.samples ?? [] },
  };

  async function onSubmit(values: PortfolioFormValues) {
    const result = await updatePortfolio(portfolio.id, values);
    if (result?.error) {
      toast.error(result.error);
      return;
    }
    setSavedAt(new Date().toLocaleTimeString());
    toast.success("Portfolio saved.");
  }

  async function handleUpload(kind: "hero" | "logo" | "sample", file: File, sampleIndex?: number) {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("portfolioId", portfolio.id);
    formData.append("kind", kind);
    const result = await uploadPortfolioImage(formData);
    setUploading(false);
    if ("error" in result && result.error) {
      toast.error(result.error);
      return;
    }
    if ("url" in result && result.url) {
      if (kind === "hero") setValue("heroImageUrl", result.url);
      if (kind === "logo") setValue("logoUrl", result.url);
      if (kind === "sample" && sampleIndex !== undefined) {
        setValue(`samples.${sampleIndex}.imageUrl`, result.url);
      }
      toast.success("Image uploaded. Save the portfolio to keep it.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Business details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="templateId">Template</Label>
                <select
                  id="templateId"
                  {...register("templateId")}
                  className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} - {template.description}
                    </option>
                  ))}
                </select>
                {errors.templateId ? <p className="text-sm text-red-600">{errors.templateId.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="businessName">Business name</Label>
                <Input id="businessName" {...register("businessName")} />
                {errors.businessName ? <p className="text-sm text-red-600">{errors.businessName.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <div className="flex gap-2">
                  <Input
                    id="slug"
                    {...register("slug")}
                    onChange={(event) => setValue("slug", slugify(event.target.value))}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={async () => {
                      const result = await checkSlug(watched.slug, portfolio.id);
                      setSlugMessage(result.available ? "That slug is available." : result.reason);
                    }}
                  >
                    Check
                  </Button>
                </div>
                <p className="text-sm text-slate-500">Public link: /p/{watched.slug || "your-business"}. {slugMessage}</p>
                {errors.slug ? <p className="text-sm text-red-600">{errors.slug.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="tagline">Tagline</Label>
                <Input id="tagline" {...register("tagline")} />
                {errors.tagline ? <p className="text-sm text-red-600">{errors.tagline.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="about">About</Label>
                <Textarea id="about" {...register("about")} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact email</Label>
                  <Input id="contactEmail" type="email" {...register("contactEmail")} />
                  {errors.contactEmail ? <p className="text-sm text-red-600">{errors.contactEmail.message}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone</Label>
                  <Input id="phone" {...register("phone")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="heroImageUrl">Hero image URL</Label>
                <Input id="heroImageUrl" {...register("heroImageUrl")} placeholder="https://..." />
                <label className="block text-sm text-teal-700 underline">
                  {uploading ? "Uploading..." : "Or upload a hero image"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void handleUpload("hero", file);
                    }}
                  />
                </label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="logoUrl">Logo URL</Label>
                <Input id="logoUrl" {...register("logoUrl")} placeholder="https://..." />
                <label className="block text-sm text-teal-700 underline">
                  {uploading ? "Uploading..." : "Or upload a logo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void handleUpload("logo", file);
                    }}
                  />
                </label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Services</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {services.fields.map((field, index) => (
                <div key={field.id} className="space-y-2 rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Service {index + 1}</span>
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={index === 0}
                        onClick={() => services.move(index, index - 1)}
                      >
                        Up
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={index === services.fields.length - 1}
                        onClick={() => services.move(index, index + 1)}
                      >
                        Down
                      </Button>
                      <Button type="button" size="sm" variant="destructive" onClick={() => services.remove(index)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                  <Input {...register(`services.${index}.title`)} placeholder="Service title" />
                  <Textarea {...register(`services.${index}.description`)} placeholder="Short description" />
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                onClick={() => services.append({ title: "", description: "" })}
              >
                Add service
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Samples</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {samples.fields.map((field, index) => (
                <div key={field.id} className="space-y-2 rounded-lg border border-slate-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Sample {index + 1}</span>
                    <Button type="button" size="sm" variant="destructive" onClick={() => samples.remove(index)}>
                      Remove
                    </Button>
                  </div>
                  <Input {...register(`samples.${index}.title`)} placeholder="Sample title" />
                  <Input {...register(`samples.${index}.imageUrl`)} placeholder="Image URL" />
                  <label className="block text-sm text-teal-700 underline">
                    {uploading ? "Uploading..." : "Or upload a sample image"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) void handleUpload("sample", file, index);
                      }}
                    />
                  </label>
                  <Input {...register(`samples.${index}.link`)} placeholder="Link, optional" />
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                onClick={() => samples.append({ title: "", imageUrl: "", link: "" })}
              >
                Add sample
              </Button>
            </CardContent>
          </Card>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save portfolio"}
            </Button>
            {savedAt ? <p className="text-sm text-slate-500">Saved at {savedAt}.</p> : null}
          </div>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-medium text-slate-700">Live preview</h2>
          <div className="overflow-hidden rounded-lg border border-slate-300">
            <PortfolioRenderer portfolio={preview} />
          </div>
        </div>
      </div>
    </form>
  );
}
