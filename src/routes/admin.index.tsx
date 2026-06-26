import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteLayout } from "@/components/site-layout";
import { supabase } from "@/integrations/supabase/client";
import {
  whoAmI,
  listAllDrivesForAdmin,
  createDrive,
  updateDrive,
  deleteDrive,
  type AdminDrive,
} from "@/lib/admin-drives.functions";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [{ title: "Admin — Yuvkriti" }],
  }),
  component: AdminDashboard,
});

type LoadState = "checking" | "signed-out" | "not-admin" | "ready";

const emptyForm = {
  id: "",
  slug: "",
  title: "",
  subtitle: "",
  location: "",
  tag: "",
  caption: "",
  paragraphsText: "",
  sort_order: 0,
  published: true,
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [state, setState] = useState<LoadState>("checking");
  const [drives, setDrives] = useState<AdminDrive[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function loadDrives() {
    try {
      const data = await listAllDrivesForAdmin();
      setDrives(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Couldn't load drives.");
    }
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        if (!cancelled) setState("signed-out");
        return;
      }
      try {
        const who = await whoAmI();
        if (cancelled) return;
        if (!who.isAdmin) {
          setState("not-admin");
          return;
        }
        await loadDrives();
        if (!cancelled) setState("ready");
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Couldn't verify admin access.");
          setState("not-admin");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login" });
  }

  function openCreateForm() {
    setForm(emptyForm);
    setEditingId(null);
    setFormError(null);
    setShowForm(true);
  }

  function openEditForm(drive: AdminDrive) {
    setForm({
      id: drive.id,
      slug: drive.slug,
      title: drive.title,
      subtitle: drive.subtitle,
      location: drive.location,
      tag: drive.tag,
      caption: drive.caption,
      paragraphsText: drive.paragraphs.join("\n\n"),
      sort_order: drive.sort_order,
      published: drive.published,
    });
    setEditingId(drive.id);
    setFormError(null);
    setShowForm(true);
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    const paragraphs = form.paragraphsText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    try {
      if (editingId) {
        await updateDrive({
          data: {
            id: editingId,
            slug: form.slug,
            title: form.title,
            subtitle: form.subtitle,
            location: form.location,
            tag: form.tag,
            caption: form.caption,
            paragraphs,
            sort_order: form.sort_order,
            published: form.published,
          },
        });
      } else {
        await createDrive({
          data: {
            slug: form.slug,
            title: form.title,
            subtitle: form.subtitle,
            location: form.location,
            tag: form.tag,
            caption: form.caption,
            paragraphs,
            sort_order: form.sort_order,
            published: form.published,
          },
        });
      }
      setShowForm(false);
      await loadDrives();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Couldn't save this drive.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(drive: AdminDrive) {
    if (!window.confirm(`Delete "${drive.title}"? This can't be undone.`)) return;
    try {
      await deleteDrive({ data: { id: drive.id } });
      await loadDrives();
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Couldn't delete this drive.");
    }
  }

  if (state === "checking") {
    return (
      <SiteLayout>
        <section className="yk-section"><div className="yk-wrap">Checking your session…</div></section>
      </SiteLayout>
    );
  }

  if (state === "signed-out") {
    return (
      <SiteLayout>
        <section className="yk-section">
          <div className="yk-wrap" style={{ textAlign: "center" }}>
            <h2>You need to sign in</h2>
            <p style={{ margin: "12px 0 24px", opacity: 0.7 }}>This page is for Yuvkriti admins only.</p>
            <button className="yk-btn coral" onClick={() => navigate({ to: "/admin/login" })}>Go to login →</button>
          </div>
        </section>
      </SiteLayout>
    );
  }

  if (state === "not-admin") {
    return (
      <SiteLayout>
        <section className="yk-section">
          <div className="yk-wrap" style={{ textAlign: "center" }}>
            <h2>Not authorized</h2>
            <p style={{ margin: "12px 0 24px", opacity: 0.7 }}>
              You're signed in, but your account doesn't have admin access yet.
              {loadError ? ` (${loadError})` : ""}
            </p>
            <button className="yk-btn" onClick={handleSignOut}>Sign out</button>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="yk-section">
        <div className="yk-wrap">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 28 }}>
            <div className="yk-shead" style={{ margin: 0 }}>
              <span className="yk-eyebrow-pill">Admin</span>
              <h2 style={{ fontSize: 32, margin: "8px 0 0" }}>Manage drives</h2>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="yk-btn coral" onClick={openCreateForm}>+ Add drive</button>
              <button className="yk-btn outline" onClick={handleSignOut}>Sign out</button>
            </div>
          </div>

          {loadError ? <p style={{ color: "var(--coral)", fontWeight: 700 }}>{loadError}</p> : null}

          {showForm ? (
            <form
              onSubmit={handleSave}
              style={{ background: "#fff", border: "3px solid var(--ink)", borderRadius: 22, padding: 28, marginBottom: 32, display: "grid", gap: 16 }}
            >
              <h3 style={{ margin: 0 }}>{editingId ? "Edit drive" : "New drive"}</h3>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <label className="yk-label" htmlFor="slug">Slug (URL-safe, e.g. "my-new-drive")</label>
                  <input id="slug" required className="yk-field" value={form.slug}
                    onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))} />
                </div>
                <div>
                  <label className="yk-label" htmlFor="location">Location</label>
                  <input id="location" className="yk-field" value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
                </div>
              </div>

              <div>
                <label className="yk-label" htmlFor="title">Title</label>
                <input id="title" required className="yk-field" value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>

              <div>
                <label className="yk-label" htmlFor="subtitle">Subtitle</label>
                <input id="subtitle" className="yk-field" value={form.subtitle}
                  onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
                <div>
                  <label className="yk-label" htmlFor="tag">Tag (e.g. "7-day workshop")</label>
                  <input id="tag" className="yk-field" value={form.tag}
                    onChange={(e) => setForm((f) => ({ ...f, tag: e.target.value }))} />
                </div>
                <div>
                  <label className="yk-label" htmlFor="caption">Caption (shown in the reel strip)</label>
                  <input id="caption" className="yk-field" value={form.caption}
                    onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))} />
                </div>
                <div>
                  <label className="yk-label" htmlFor="sort_order">Sort order (lower = earlier)</label>
                  <input id="sort_order" type="number" className="yk-field" value={form.sort_order}
                    onChange={(e) => setForm((f) => ({ ...f, sort_order: Number(e.target.value) }))} />
                </div>
              </div>

              <div>
                <label className="yk-label" htmlFor="paragraphs">
                  Field report (separate paragraphs with a blank line)
                </label>
                <textarea id="paragraphs" rows={8} className="yk-field" value={form.paragraphsText}
                  onChange={(e) => setForm((f) => ({ ...f, paragraphsText: e.target.value }))} />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700 }}>
                <input type="checkbox" checked={form.published}
                  onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))} />
                Published (visible on the public site)
              </label>

              {formError ? <p style={{ color: "var(--coral)", fontWeight: 700, margin: 0 }}>{formError}</p> : null}

              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" className="yk-btn coral" disabled={saving} style={{ opacity: saving ? 0.6 : 1 }}>
                  {saving ? "Saving…" : editingId ? "Save changes" : "Create drive"}
                </button>
                <button type="button" className="yk-btn outline" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          ) : null}

          <div style={{ display: "grid", gap: 14 }}>
            {drives.length === 0 ? (
              <p style={{ opacity: 0.6 }}>No drives yet. Click "+ Add drive" to create one.</p>
            ) : (
              drives.map((d) => (
                <article
                  key={d.id}
                  style={{
                    background: "#fff", border: "3px solid var(--ink)", borderRadius: 16, padding: 20,
                    display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "center",
                  }}
                >
                  <div>
                    <div className="yk-mono" style={{ fontSize: 12, opacity: 0.6, textTransform: "uppercase" }}>
                      {d.slug} · {d.location} · {d.tag} · {d.published ? "published" : "draft"}
                    </div>
                    <h3 style={{ margin: "6px 0 0", fontSize: 18 }}>{d.title}</h3>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="yk-btn outline" onClick={() => openEditForm(d)}>Edit</button>
                    <button className="yk-btn" style={{ background: "var(--coral)", color: "#fff" }} onClick={() => handleDelete(d)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
