import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export type Drive = {
  slug: string;
  title: string;
  subtitle: string;
  location: string;
  tag: string;
  caption: string;
  paragraphs: string[];
};

function publicClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

export const listDrives = createServerFn({ method: "GET" }).handler(async (): Promise<Drive[]> => {
  const supabase = publicClient();
  const { data, error } = await supabase
    .from("drives")
    .select("slug, title, subtitle, location, tag, caption, paragraphs")
    .eq("published", true)
    .order("sort_order", { ascending: true });
  if (error) {
    console.error("[listDrives]", error);
    return [];
  }
  return (data ?? []) as Drive[];
});

export const getDriveBySlug = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => ({ slug: String(d.slug).slice(0, 200) }))
  .handler(async ({ data }): Promise<Drive | null> => {
    const supabase = publicClient();
    const { data: row, error } = await supabase
      .from("drives")
      .select("slug, title, subtitle, location, tag, caption, paragraphs")
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) {
      console.error("[getDriveBySlug]", error);
      return null;
    }
    return (row as Drive | null) ?? null;
  });