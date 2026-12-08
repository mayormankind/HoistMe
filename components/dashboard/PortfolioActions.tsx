"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { deletePortfolio, setPublished } from "@/lib/actions/portfolios";
import { Button } from "@/components/ui/button";

export function PortfolioActions({
  id,
  slug,
  isPublished,
}: {
  id: string;
  slug: string;
  isPublished: boolean;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link href={`/dashboard/${id}/edit`}>
        <Button size="sm" variant="secondary">
          Edit
        </Button>
      </Link>
      {isPublished ? (
        <Link href={`/p/${slug}`} target="_blank" rel="noreferrer">
          <Button size="sm" variant="secondary">
            View live
          </Button>
        </Link>
      ) : null}
      <Button
        size="sm"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await setPublished(id, !isPublished);
          toast(isPublished ? "Portfolio unpublished." : "Portfolio published.");
          setBusy(false);
        }}
      >
        {isPublished ? "Unpublish" : "Publish"}
      </Button>
      <Button
        size="sm"
        variant="destructive"
        disabled={busy}
        onClick={async () => {
          if (!window.confirm("Delete this portfolio? This cannot be undone.")) return;
          setBusy(true);
          await deletePortfolio(id);
        }}
      >
        Delete
      </Button>
    </div>
  );
}
