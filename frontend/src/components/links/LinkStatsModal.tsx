import React, { useCallback, useEffect, useState } from "react";
import { extractApiError, getShortUrl, linksApi } from "../../services/api";
import type { LinkItem, LinkStatsResponse } from "../../types";
import { Button } from "../ui/Button";
import { AlertCircleIcon, ExternalLinkIcon, RefreshIcon } from "../ui/Icons";
import { Modal } from "../ui/Modal";
import { CopyButton } from "./CopyButton";
import { DailyClicksChart } from "./DailyClicksChart";

interface LinkStatsModalProps {
  link: LinkItem | null;
  onClose: () => void;
  onVisit?: () => void;
}

export const LinkStatsModal: React.FC<LinkStatsModalProps> = ({ link, onClose, onVisit }) => {
  const [stats, setStats] = useState<LinkStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async (shortCode: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await linksApi.getStats(shortCode);
      setStats(data);
    } catch (err) {
      setError(extractApiError(err, "Could not load link statistics"));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (link) {
      fetchStats(link.shortCode);
    } else {
      setStats(null);
      setError(null);
    }
  }, [link, fetchStats]);

  if (!link) return null;

  const shortUrl = getShortUrl(link.shortCode);

  return (
    <Modal isOpen={Boolean(link)} onClose={onClose} title={`Click analytics · /${link.shortCode}`} wide>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          padding: "12px 14px",
          borderRadius: "var(--radius-sm)",
          backgroundColor: "var(--bg-canvas)",
          border: "1px solid var(--border)",
          marginBottom: 18,
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="mono" style={{ fontSize: 13.5, fontWeight: 600, color: "var(--accent)" }}>
            {shortUrl}
          </div>
          <div
            style={{
              fontSize: 12.5,
              color: "var(--ink-secondary)",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              marginTop: 2,
            }}
            title={stats?.originalUrl || link.originalUrl}
          >
            {stats?.originalUrl || link.originalUrl}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <CopyButton text={shortUrl} size="sm" />
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              onVisit?.();
              window.setTimeout(() => fetchStats(link.shortCode), 750);
            }}
            className="btn btn--secondary btn--sm"
          >
            <ExternalLinkIcon size={14} />
            Open
          </a>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            onClick={() => fetchStats(link.shortCode)}
            isLoading={isLoading}
            aria-label="Refresh link stats"
          >
            {!isLoading && <RefreshIcon size={15} />}
          </Button>
        </div>
      </div>

      {isLoading && !stats ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="skeleton" style={{ height: 68 }} />
          <div className="skeleton" style={{ height: 210 }} />
        </div>
      ) : error ? (
        <div className="alert alert--error" role="alert">
          <AlertCircleIcon size={18} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600 }}>Unable to load stats</div>
            <div>{error}</div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => fetchStats(link.shortCode)}>
            Retry
          </Button>
        </div>
      ) : stats ? (
        <DailyClicksChart stats={stats.clickStats} totalClicks={stats.clicks} />
      ) : null}
    </Modal>
  );
};
