import React, { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { extractApiError, getShortUrl, linksApi, normalizeUrlInput } from "../../services/api";
import type { LinkItem } from "../../types";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { ExternalLinkIcon, LinkIcon, PlusIcon } from "../ui/Icons";
import { Input } from "../ui/Input";
import { CopyButton } from "./CopyButton";

interface LinkShortenerFormProps {
  onCreated: (link: LinkItem) => void;
  onVisit?: () => void;
}

export const LinkShortenerForm: React.FC<LinkShortenerFormProps> = ({ onCreated, onVisit }) => {
  const [urlInput, setUrlInput] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [latestLink, setLatestLink] = useState<LinkItem | null>(null);
  const { showToast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);

    const normalized = normalizeUrlInput(urlInput);
    if (!normalized) {
      setError("Please enter a URL to shorten.");
      return;
    }

    try {
      const parsed = new URL(normalized);
      if (!parsed.hostname.includes(".")) {
        setError("Enter a valid domain (for example, https://example.com/page).");
        return;
      }
    } catch {
      setError("Enter a valid URL (for example, https://example.com).");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await linksApi.create(normalized);
      setLatestLink(created);
      setUrlInput("");
      onCreated(created);
      showToast("Short link created", "success");
    } catch (err) {
      const message = extractApiError(err, "Could not create short link");
      setError(message);
      showToast(message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const latestShortUrl = latestLink ? getShortUrl(latestLink.shortCode) : "";

  return (
    <Card padding="none" className="composer-card">
      <form className="composer-form" onSubmit={handleSubmit} noValidate>
        <div className="composer-form__input-wrap">
          <Input
            aria-label="Long destination URL"
            placeholder="Paste a long URL (e.g. https://docs.example.com/architecture/v2)"
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (error) setError(undefined);
            }}
            error={error}
            leftIcon={<LinkIcon size={16} />}
            disabled={isSubmitting}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isSubmitting}
          leftIcon={!isSubmitting ? <PlusIcon size={16} /> : undefined}
        >
          {isSubmitting ? "Shortening..." : "Shorten link"}
        </Button>
      </form>

      {latestLink && (
        <div className="spotlight-banner" role="status" aria-live="polite">
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                color: "var(--accent)",
                marginBottom: 4,
              }}
            >
              Ready to share
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <a
                href={latestShortUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onVisit}
                className="mono"
                style={{
                  fontWeight: 600,
                  fontSize: 14,
                  color: "var(--ink-primary)",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                }}
              >
                {latestShortUrl}
              </a>
              <span
                style={{
                  fontSize: 12.5,
                  color: "var(--ink-secondary)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: 420,
                }}
                title={latestLink.originalUrl}
              >
                &rarr; {latestLink.originalUrl}
              </span>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <CopyButton text={latestShortUrl} variant="primary" size="sm" />
            <a
              href={latestShortUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onVisit}
              className="btn btn--secondary btn--sm"
            >
              <ExternalLinkIcon size={14} />
              Test
            </a>
          </div>
        </div>
      )}
    </Card>
  );
};
