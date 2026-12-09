import React, { useMemo, useState } from "react";
import { getShortUrl } from "../../services/api";
import type { LinkItem } from "../../types";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";
import {
  BarChartIcon,
  EditIcon,
  ExternalLinkIcon,
  LinkIcon,
  SearchIcon,
} from "../ui/Icons";
import { Input } from "../ui/Input";
import { CopyButton } from "./CopyButton";
import { Sparkline, formatUtcDate } from "./DailyClicksChart";

type SortMode = "newest" | "clicks" | "updated";

interface LinkLedgerProps {
  links: LinkItem[];
  isLoading: boolean;
  onSelectStats: (link: LinkItem) => void;
  onSelectEdit: (link: LinkItem) => void;
  onVisit?: () => void;
}

function getHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

export const LinkLedger: React.FC<LinkLedgerProps> = ({
  links,
  isLoading,
  onSelectStats,
  onSelectEdit,
  onVisit,
}) => {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortMode>("newest");

  const filteredLinks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? links.filter(
          (item) =>
            item.shortCode.toLowerCase().includes(q) ||
            item.originalUrl.toLowerCase().includes(q)
        )
      : [...links];

    list.sort((a, b) => {
      if (sortBy === "clicks") return b.clicks - a.clicks;
      if (sortBy === "updated") {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return list;
  }, [links, query, sortBy]);

  return (
    <Card padding="none" className="ledger-card">
      <div className="ledger-toolbar">
        <div className="ledger-toolbar__left">
          <h2 style={{ fontSize: 18 }}>Link Ledger</h2>
          <Badge tone="neutral">{links.length}</Badge>
        </div>

        <div className="ledger-toolbar__controls">
          <div className="ledger-search">
            <Input
              aria-label="Filter links by short code or URL"
              placeholder="Search code or URL..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              leftIcon={<SearchIcon size={15} />}
            />
          </div>

          <select
            aria-label="Sort links"
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
          >
            <option value="newest">Newest first</option>
            <option value="clicks">Most clicked</option>
            <option value="updated">Recently updated</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="skeleton" style={{ height: 52 }} />
          <div className="skeleton" style={{ height: 52 }} />
          <div className="skeleton" style={{ height: 52 }} />
        </div>
      ) : links.length === 0 ? (
        <EmptyState
          icon={<LinkIcon size={22} />}
          title="Your ledger is empty"
          description="Paste any long URL in the bar above to mint your first trackable short link."
        />
      ) : filteredLinks.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={22} />}
          title="No matching links"
          description={`No links matched "${query}". Try another keyword or clear your search.`}
          action={
            <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      ) : (
        <>
          <div className="ledger-table-wrap">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Short link</th>
                  <th>Destination</th>
                  <th>Clicks &amp; 7d trend</th>
                  <th>Created</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLinks.map((link) => {
                  const shortUrl = getShortUrl(link.shortCode);
                  return (
                    <tr key={link.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <a
                            href={shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={onVisit}
                            className="short-pill"
                            title={`Open ${shortUrl}`}
                          >
                            /{link.shortCode}
                            <ExternalLinkIcon size={13} />
                          </a>
                          <CopyButton
                            text={shortUrl}
                            iconOnly
                            size="sm"
                            variant="ghost"
                            ariaLabel={`Copy short link /${link.shortCode}`}
                          />
                        </div>
                      </td>

                      <td className="dest-cell">
                        <div className="dest-cell__domain">{getHostname(link.originalUrl)}</div>
                        <span className="dest-cell__url" title={link.originalUrl}>
                          {link.originalUrl}
                        </span>
                      </td>

                      <td>
                        <div className="clicks-cell">
                          <span className="clicks-cell__count tabular">{link.clicks}</span>
                          <Sparkline stats={link.clickStats} />
                        </div>
                      </td>

                      <td style={{ color: "var(--ink-secondary)", fontSize: 13.5, whiteSpace: "nowrap" }}>
                        {formatUtcDate(link.createdAt, "full")}
                      </td>

                      <td>
                        <div className="row-actions">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => onSelectStats(link)}
                            leftIcon={<BarChartIcon size={14} />}
                          >
                            Stats
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onSelectEdit(link)}
                            leftIcon={<EditIcon size={14} />}
                          >
                            Edit
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="ledger-mobile-list">
            {filteredLinks.map((link) => {
              const shortUrl = getShortUrl(link.shortCode);
              return (
                <div key={link.id} className="ledger-mobile-item">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <a
                      href={shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onVisit}
                      className="short-pill"
                    >
                      /{link.shortCode}
                      <ExternalLinkIcon size={13} />
                    </a>
                    <Badge tone="accent" className="mono">
                      {link.clicks} clicks
                    </Badge>
                  </div>

                  <div className="dest-cell">
                    <div className="dest-cell__domain">{getHostname(link.originalUrl)}</div>
                    <span className="dest-cell__url">{link.originalUrl}</span>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 12.5, color: "var(--ink-secondary)" }}>
                      {formatUtcDate(link.createdAt, "full")}
                    </span>
                    <div style={{ display: "flex", gap: 6 }}>
                      <CopyButton text={shortUrl} size="sm" />
                      <Button variant="secondary" size="sm" onClick={() => onSelectStats(link)}>
                        Stats
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => onSelectEdit(link)}>
                        Edit
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Card>
  );
};
