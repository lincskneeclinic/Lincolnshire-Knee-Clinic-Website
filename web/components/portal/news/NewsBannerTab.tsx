"use client";

import React from "react";
import { PortalButton, PortalCard, PortalEmptyState } from "@/components/portal/ui";
import { NewsBanner } from "@/components/NewsBanner";
import {
  NEWS_KINDS,
  NEWS_LIMITS,
  cleanNewsLink,
  isNewsItemShowing,
  londonToday,
  type NewsBannerSettings,
  type NewsItem,
  type NewsKind,
} from "@/lib/newsBanner";
import { formatLondonDate } from "@/lib/londonTime";
import type { NewsPageGroup } from "@/lib/newsPages";
import type { NewsIdea } from "@/lib/newsIdeas";
import { NewsIdeasCard } from "@/components/portal/news/NewsIdeasCard";

const API = "/api/portal/settings/news-banner";
const OTHER_ADDRESS = "other";
// News goes stale, so items made from an idea come off by themselves unless the date is changed
const IDEA_DAYS = 28;

// The preview uses the public website's teal, not the portal's brighter one.
const PUBLIC_COLOURS = {
  "--color-clinical-teal": "#007080",
  "--color-clinical-teal-hover": "#005B69",
} as React.CSSProperties;

const fieldClass =
  "w-full bg-portal-surface-alt border border-portal-border/20 rounded-lg px-3 py-2 text-sm text-portal-text focus:outline-none focus:border-clinical-teal";

function Switch({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer select-none">
      <span className="!text-sm font-semibold text-portal-text">
        {label}
        <span className="block !text-xs font-normal text-portal-text/70">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="w-11 h-6 rounded-full appearance-none bg-portal-text/25 checked:bg-clinical-teal relative cursor-pointer transition-colors shrink-0 before:content-[''] before:absolute before:top-0.5 before:left-0.5 before:w-5 before:h-5 before:bg-white before:shadow-md before:rounded-full before:transition-transform checked:before:translate-x-5"
      />
    </label>
  );
}

function Field({ label, note, children }: { label: string; note?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="flex justify-between gap-2 !text-xs font-semibold text-portal-text/80">
        {label}
        {note && <span className="!text-xs font-normal text-portal-text/60">{note}</span>}
      </span>
      {children}
    </label>
  );
}

function itemStatus(item: NewsItem, today: string): string {
  if (!item.visible) return "Hidden";
  if (item.showUntil && item.showUntil < today) return `Ended ${formatLondonDate(item.showUntil)}`;
  if (item.showFrom && item.showFrom > today) return `Starts ${formatLondonDate(item.showFrom)}`;
  return item.showUntil ? `Showing until ${formatLondonDate(item.showUntil)}` : "Showing";
}

export function NewsBannerTab() {
  const [settings, setSettings] = React.useState<NewsBannerSettings | null>(null);
  const [saved, setSaved] = React.useState("");
  const [pageGroups, setPageGroups] = React.useState<NewsPageGroup[]>([]);
  const [loadError, setLoadError] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState<{ ok: boolean; text: string } | null>(null);

  React.useEffect(() => {
    fetch(API)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) throw new Error(data.message);
        setSettings(data.settings);
        setSaved(JSON.stringify(data.settings));
        setPageGroups(data.pageGroups);
      })
      .catch(() => setLoadError(true));
  }, []);

  const hasChanges = settings !== null && JSON.stringify(settings) !== saved;

  React.useEffect(() => {
    if (!hasChanges) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges]);

  const showing = React.useMemo(() => {
    const today = londonToday();
    return settings?.items.filter((item) => item.title.trim() && cleanNewsLink(item.href) && isNewsItemShowing(item, today)) ?? [];
  }, [settings]);

  if (loadError) {
    return <PortalEmptyState message="The news banner could not be loaded. Please reload the page. Nothing on the website has changed." />;
  }
  if (!settings) return <PortalEmptyState message="Loading the news banner..." />;

  const today = londonToday();
  const pages = pageGroups.flatMap((group) => group.pages);

  const change = (update: Partial<NewsBannerSettings>) => {
    setSettings({ ...settings, ...update });
    setMessage(null);
  };
  const changeItem = (id: string, update: Partial<NewsItem>) =>
    change({ items: settings.items.map((item) => (item.id === id ? { ...item, ...update } : item)) });
  const moveItem = (from: number, to: number) => {
    const items = [...settings.items];
    items.splice(to, 0, ...items.splice(from, 1));
    change({ items });
  };

  const addItem = (start: Partial<NewsItem> = {}) =>
    change({
      items: [
        {
          id: `news-${Date.now()}`,
          kind: "News",
          title: "",
          text: "",
          href: "",
          linkText: "Read more",
          visible: true,
          showFrom: "",
          showUntil: "",
          ...start,
        },
        ...settings.items,
      ],
    });

  const addIdea = ({ kind, title, text, href, linkText }: NewsIdea) => {
    const lastDay = new Date(`${today}T00:00:00Z`);
    lastDay.setUTCDate(lastDay.getUTCDate() + IDEA_DAYS);
    addItem({ kind, title, text, href, linkText, showUntil: lastDay.toISOString().slice(0, 10) });
  };

  // Choosing a page fills in its wording, but never replaces words already typed.
  const choosePage = (item: NewsItem, href: string) => {
    if (href === OTHER_ADDRESS) return changeItem(item.id, { href: "https://" });
    const page = pages.find((option) => option.href === href);
    if (!page) return changeItem(item.id, { href: "" });
    const isNew = !item.title.trim();
    changeItem(item.id, {
      href,
      linkText: page.linkText,
      ...(isNew && {
        kind: page.kind,
        title: page.kind === "Announcement" ? "" : page.label.slice(0, NEWS_LIMITS.title),
        text: item.text || page.text.slice(0, NEWS_LIMITS.text),
      }),
    });
  };

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setSettings(data.settings);
      setSaved(JSON.stringify(data.settings));
      setMessage({ ok: true, text: "Saved. The homepage now shows this." });
    } catch (error) {
      setMessage({ ok: false, text: (error instanceof Error && error.message) || "Your changes were not saved. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PortalCard className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-serif font-bold text-portal-text">Homepage news banner</h2>
            <p className="!text-sm text-portal-text/70 mt-1">Nothing changes on the website until you press Save to website.</p>
          </div>
          <div className="flex items-center gap-3">
            {hasChanges && <span className="!text-sm text-portal-text/80">Changes not saved</span>}
            <PortalButton onClick={save} disabled={saving || !hasChanges} className="!text-sm">
              {saving ? "Saving..." : "Save to website"}
            </PortalButton>
          </div>
        </div>
        <div role="status">
          {message && (
            <p className={`!text-sm font-semibold ${message.ok ? "text-portal-accent-text" : "text-portal-error-text"}`}>{message.text}</p>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-5 border-t border-portal-border/10 pt-5">
          <Switch
            label="Show the banner"
            hint="Switch off to take it off the homepage. Your items are kept."
            checked={settings.enabled}
            onChange={(enabled) => change({ enabled })}
          />
          <Switch
            label="Move by itself"
            hint="Goes to the next item every 8 seconds. Off, visitors use the arrows."
            checked={settings.moving}
            onChange={(moving) => change({ moving })}
          />
        </div>
      </PortalCard>

      <PortalCard className="space-y-3">
        <h3 className="!text-sm font-bold text-portal-text">Preview, as on a phone</h3>
        {settings.enabled && showing.length > 0 ? (
          <div
            className="max-w-xl"
            style={PUBLIC_COLOURS}
            onClickCapture={(event) => {
              if ((event.target as HTMLElement).closest("a")) event.preventDefault();
            }}
          >
            <NewsBanner items={showing} moving={settings.moving} layout="card" />
          </div>
        ) : (
          <PortalEmptyState message={settings.enabled ? "No items to show today, so the homepage has no banner." : "The banner is switched off."} />
        )}
      </PortalCard>

      <NewsIdeasCard full={settings.items.length >= NEWS_LIMITS.items} onAdd={addIdea} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="!text-base font-bold text-portal-text">Items, in the order shown</h3>
        <PortalButton variant="secondary" className="!text-sm" onClick={() => addItem()} disabled={settings.items.length >= NEWS_LIMITS.items}>
          {settings.items.length >= NEWS_LIMITS.items ? `Up to ${NEWS_LIMITS.items} items` : "+ Add an item"}
        </PortalButton>
      </div>

      {settings.items.length === 0 && <PortalEmptyState message="No items yet." />}

      {settings.items.map((item, i) => {
        const knownPage = pages.some((page) => page.href === item.href);
        return (
          <PortalCard key={item.id} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="!text-sm font-bold text-portal-text">
                {i + 1}. <span className="!text-sm font-semibold text-portal-accent-text">{itemStatus(item, today)}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                <PortalButton variant="secondary" onClick={() => moveItem(i, i - 1)} disabled={i === 0} aria-label={`Move item ${i + 1} up`}>
                  Move up
                </PortalButton>
                <PortalButton variant="secondary" onClick={() => moveItem(i, i + 1)} disabled={i === settings.items.length - 1} aria-label={`Move item ${i + 1} down`}>
                  Move down
                </PortalButton>
                <PortalButton variant="secondary" onClick={() => changeItem(item.id, { visible: !item.visible })}>
                  {item.visible ? "Hide" : "Show"}
                </PortalButton>
                <PortalButton variant="secondary" onClick={() => change({ items: settings.items.filter((other) => other.id !== item.id) })} aria-label={`Remove item ${i + 1}`}>
                  Remove
                </PortalButton>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Where it goes when clicked">
                <select
                  className={fieldClass}
                  value={!item.href ? "" : knownPage ? item.href : OTHER_ADDRESS}
                  onChange={(event) => choosePage(item, event.target.value)}
                >
                  <option value="">Choose a page</option>
                  {pageGroups.map((group) => (
                    <optgroup key={group.group} label={group.group}>
                      {group.pages.map((page) => (
                        <option key={page.href} value={page.href}>{page.label}</option>
                      ))}
                    </optgroup>
                  ))}
                  <option value={OTHER_ADDRESS}>Another web address</option>
                </select>
              </Field>
              <Field label="Label">
                <select className={fieldClass} value={item.kind} onChange={(event) => changeItem(item.id, { kind: event.target.value as NewsKind })}>
                  {NEWS_KINDS.map((kind) => <option key={kind}>{kind}</option>)}
                </select>
              </Field>
            </div>

            {item.href && !knownPage && (
              <Field label="Web address" note="Starts with https://">
                <input className={fieldClass} value={item.href} onChange={(event) => changeItem(item.id, { href: event.target.value })} />
              </Field>
            )}

            <Field label="Title" note={`${item.title.length} of ${NEWS_LIMITS.title}`}>
              <input className={fieldClass} value={item.title} maxLength={NEWS_LIMITS.title} onChange={(event) => changeItem(item.id, { title: event.target.value })} />
            </Field>
            <Field label="Short explanation" note={`${item.text.length} of ${NEWS_LIMITS.text}`}>
              <textarea className={fieldClass} rows={2} value={item.text} maxLength={NEWS_LIMITS.text} onChange={(event) => changeItem(item.id, { text: event.target.value })} />
            </Field>

            <div className="grid sm:grid-cols-3 gap-4">
              <Field label="Link words">
                <input className={fieldClass} value={item.linkText} maxLength={NEWS_LIMITS.linkText} onChange={(event) => changeItem(item.id, { linkText: event.target.value })} />
              </Field>
              <Field label="First day" note="Optional">
                <input type="date" className={`${fieldClass} portal-date-field`} value={item.showFrom} onChange={(event) => changeItem(item.id, { showFrom: event.target.value })} />
              </Field>
              <Field label="Last day" note="Optional">
                <input type="date" className={`${fieldClass} portal-date-field`} value={item.showUntil} onChange={(event) => changeItem(item.id, { showUntil: event.target.value })} />
              </Field>
            </div>
          </PortalCard>
        );
      })}
    </div>
  );
}
