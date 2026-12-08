import type { Portfolio } from "@/lib/types";
import { TemplateOne } from "./TemplateOne";
import { TemplateTwo } from "./TemplateTwo";

export function PortfolioRenderer({ portfolio }: { portfolio: Portfolio }) {
  const templateSlug = portfolio.templates?.slug ?? "template-1";
  if (templateSlug === "template-2") {
    return <TemplateTwo portfolio={portfolio} />;
  }
  return <TemplateOne portfolio={portfolio} />;
}
