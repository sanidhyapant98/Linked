import React, { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { extractApiError, getShortUrl, linksApi, normalizeUrlInput } from "../../services/api";
import type { LinkItem } from "../../types";
import { Button } from "../ui/Button";
import { AlertCircleIcon, LinkIcon } from "../ui/Icons";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";

interface EditLinkModalProps {
  link: LinkItem | null;
  onClose: () => void;
  onUpdated: (updated: LinkItem) => void;
}

export const EditLinkModal: React.FC<EditLinkModalProps> = ({ link, onClose, onUpdated }) => {
  const [originalUrl, setOriginalUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (link) {
      setOriginalUrl(link.originalUrl);
      setError(null);
    }
  }, [link]);

  if (!link) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalized = normalizeUrlInput(originalUrl);
    if (!normalized) {
      setError("Destination URL is required.");
      return;
    }

    try {
      const parsed = new URL(normalized);
      if (!parsed.hostname.includes(".")) {
        setError("Enter a valid domain URL.");
        return;
      }
    } catch {
      setError("Enter a valid URL (for example, https://example.com).");
      return;
    }

    setIsSaving(true);
    try {
      const updated = await linksApi.update(link.id, normalized);
      onUpdated({ ...link, ...updated });
      showToast(`Updated /${link.shortCode}`, "success");
      onClose();
    } catch (err) {
      setError(extractApiError(err, "Failed to update destination URL"));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(link)} onClose={onClose} title={`Modify destination · /${link.shortCode}`}>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }} noValidate>
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "var(--radius-sm)",
            backgroundColor: "var(--bg-canvas)",
            border: "1px solid var(--border)",
            fontSize: 13,
          }}
        >
          <span style={{ color: "var(--ink-secondary)" }}>Short link: </span>
          <span className="mono" style={{ fontWeight: 600, color: "var(--accent)" }}>
            {getShortUrl(link.shortCode)}
          </span>
        </div>

        <Input
          label="Destination URL"
          value={originalUrl}
          onChange={(e) => {
            setOriginalUrl(e.target.value);
            if (error) setError(null);
          }}
          leftIcon={<LinkIcon size={16} />}
          placeholder="https://example.com/updated-destination"
          hint="The short code and historical click statistics remain unchanged."
          autoFocus
        />

        {error && (
          <div className="alert alert--error" role="alert">
            <AlertCircleIcon size={17} />
            <span>{error}</span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSaving}>
            {isSaving ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
