import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut, updateDisplayName } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("display_name").eq("id", user.id).single();
  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 py-10">
      <Link href="/dashboard" className="text-sm text-teal-700 underline">
        Back to dashboard
      </Link>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Your account details.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-sm text-slate-600">Signed in as {user.email}.</p>
          <form action={updateDisplayName} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="displayName">Display name</Label>
              <Input
                id="displayName"
                name="displayName"
                defaultValue={profile?.display_name ?? ""}
                placeholder="Your name"
              />
            </div>
            <Button type="submit">Save name</Button>
          </form>
          <form action={signOut}>
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
