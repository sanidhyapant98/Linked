import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircleIcon,
  Button,
  CalendarIcon,
  EditLinkModal,
  LinkIcon,
  LinkLedger,
  LinkShortenerForm,
  LinkStatsModal,
  MouseClickIcon,
  Navbar,
  StatCard,
} from "../components";
import { extractApiError, linksApi } from "../services/api";
import type { LinkItem } from "../types";

export default function Dashboard() {
  const [links, setLinks] = useState<LinkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [statsTarget, setStatsTarget] = useState<LinkItem | null>(null);
  const [editTarget, setEditTarget] = useState<LinkItem | null>(null);

  const fetchLinks = useCallback(async (silent = false) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setLoadError(null);

    try {
      const data = await linksApi.list();
      setLinks(data);
    } catch (err) {
      setLoadError(extractApiError(err, "Failed to load your links"));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLinks(false);
  }, [fetchLinks]);

  const handleCreated = (created: LinkItem) => {
    setLinks((prev) => [{ ...created, clickStats: created.clickStats ?? [] }, ...prev]);
  };

  const handleUpdated = (updated: LinkItem) => {
    setLinks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleLinkVisit = () => {
    // Allow redirect endpoint to persist ClickStat before refreshing ledger counts
    window.setTimeout(() => {
      fetchLinks(true);
    }, 800);
  };

  const metrics = useMemo(() => {
    const totalClicks = links.reduce((sum, item) => sum + item.clicks, 0);
    const todayIso = new Date().toISOString().slice(0, 10);
    const todayClicks = links.reduce((sum, item) => {
      const match = item.clickStats?.find((s) => s.date.slice(0, 10) === todayIso);
      return sum + (match?.count ?? 0);
    }, 0);

    const topLink = links.reduce<LinkItem | null>(
      (best, item) => (!best || item.clicks > best.clicks ? item : best),
      null
    );

    return {
      totalLinks: links.length,
      totalClicks,
      todayClicks,
      topCode: topLink && topLink.clicks > 0 ? `Top: /${topLink.shortCode}` : "No clicks yet",
    };
  }, [links]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar onRefresh={() => fetchLinks(true)} isRefreshing={isRefreshing} />

      <main className="page-container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-header__title">Link Studio</h1>
            <p className="dashboard-header__subtitle">
              Shorten URLs, inspect daily click stats, and update destinations anytime.
            </p>
          </div>
        </div>

        <LinkShortenerForm onCreated={handleCreated} onVisit={handleLinkVisit} />

        {loadError && (
          <div className="alert alert--error" role="alert">
            <AlertCircleIcon size={18} />
            <div style={{ flex: 1 }}>
              <strong>Could not sync ledger:</strong> {loadError}
            </div>
            <Button variant="secondary" size="sm" onClick={() => fetchLinks(false)}>
              Retry
            </Button>
          </div>
        )}

        <section className="kpi-grid" aria-label="Link summary metrics">
          <StatCard
            label="Active links"
            value={metrics.totalLinks}
            subtitle="Short codes owned by your account"
            icon={<LinkIcon size={18} />}
          />
          <StatCard
            label="Lifetime clicks"
            value={metrics.totalClicks}
            subtitle={metrics.topCode}
            icon={<MouseClickIcon size={18} />}
          />
          <StatCard
            label="Clicks today (UTC)"
            value={metrics.todayClicks}
            subtitle="Live daily ClickStat counter"
            icon={<CalendarIcon size={18} />}
          />
        </section>

        <LinkLedger
          links={links}
          isLoading={isLoading}
          onSelectStats={(link) => setStatsTarget(link)}
          onSelectEdit={(link) => setEditTarget(link)}
          onVisit={handleLinkVisit}
        />
      </main>

      <LinkStatsModal
        link={statsTarget}
        onClose={() => setStatsTarget(null)}
        onVisit={handleLinkVisit}
      />

      <EditLinkModal
        link={editTarget}
        onClose={() => setEditTarget(null)}
        onUpdated={handleUpdated}
      />
    </div>
  );
}
