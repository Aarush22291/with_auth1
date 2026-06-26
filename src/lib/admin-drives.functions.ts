import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Drive } from "@/lib/drives.functions";

// All of these run through requireSupabaseAuth, which validates the
// caller's Supabase session token and hands back an authenticated
// Supabase client (context.supabase) scoped to that user. The actual
// admin check is enforced by Postgres Row-Level Security policies
// (see supabase/migrations) via has_role(auth.uid(), 'admin') — so even
// if this code had a bug, a non-admin user still couldn't write to the
// drives table. This function layer is a convenience wrapper, not the
// security boundary.

export const whoAmI = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ userId: string; isAdmin: boolean }> => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (error) {
      throw new Error(error.message);
    }
    return { userId: context.userId, isAdmin: Boolean(data) };
  });

export type AdminDrive = Drive & {
  id: string;
  sort_order: number;
  published: boolean;
};

export const listAllDrivesForAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<AdminDrive[]> => {
    const { data, error } = await context.supabase
      .from("drives")
      .select("id, slug, title, subtitle, location, tag, caption, paragraphs, sort_order, published")
      .order("sort_order", { ascending: true });
    if (error) {
      throw new Error(error.message);
    }
    return (data ?? []) as AdminDrive[];
  });

type DriveInput = {
  slug: string;
  title: string;
  subtitle: string;
  location: string;
  tag: string;
  caption: string;
  paragraphs: string[];
  sort_order: number;
  published: boolean;
};

function validateDriveInput(d: Partial<DriveInput>): DriveInput {
  const slug = String(d.slug ?? "").trim().toLowerCase().slice(0, 200);
  if (!slug) throw new Error("Slug is required.");
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error("Slug can only contain lowercase letters, numbers, and hyphens.");
  }
  const title = String(d.title ?? "").trim().slice(0, 500);
  if (!title) throw new Error("Title is required.");
  return {
    slug,
    title,
    subtitle: String(d.subtitle ?? "").trim().slice(0, 1000),
    location: String(d.location ?? "").trim().slice(0, 200),
    tag: String(d.tag ?? "").trim().slice(0, 200),
    caption: String(d.caption ?? "").trim().slice(0, 500),
    paragraphs: Array.isArray(d.paragraphs)
      ? d.paragraphs.map((p) => String(p)).filter((p) => p.trim().length > 0).slice(0, 50)
      : [],
    sort_order: Number.isFinite(d.sort_order) ? Number(d.sort_order) : 0,
    published: Boolean(d.published),
  };
}

export const createDrive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: Partial<DriveInput>) => validateDriveInput(d))
  .handler(async ({ data, context }): Promise<AdminDrive> => {
    const { data: row, error } = await context.supabase
      .from("drives")
      .insert(data)
      .select("id, slug, title, subtitle, location, tag, caption, paragraphs, sort_order, published")
      .single();
    if (error) {
      throw new Error(error.message);
    }
    return row as AdminDrive;
  });

export const updateDrive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string } & Partial<DriveInput>) => ({
    id: String(d.id),
    ...validateDriveInput(d),
  }))
  .handler(async ({ data, context }): Promise<AdminDrive> => {
    const { id, ...fields } = data;
    const { data: row, error } = await context.supabase
      .from("drives")
      .update(fields)
      .eq("id", id)
      .select("id, slug, title, subtitle, location, tag, caption, paragraphs, sort_order, published")
      .single();
    if (error) {
      throw new Error(error.message);
    }
    return row as AdminDrive;
  });

export const deleteDrive = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => ({ id: String(d.id) }))
  .handler(async ({ data, context }): Promise<{ success: true }> => {
    const { error } = await context.supabase.from("drives").delete().eq("id", data.id);
    if (error) {
      throw new Error(error.message);
    }
    return { success: true };
  });
