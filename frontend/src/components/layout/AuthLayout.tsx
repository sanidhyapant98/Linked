import React from "react";
import { Link } from "react-router-dom";
import { Card } from "../ui/Card";
import { LinkIcon } from "../ui/Icons";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}

const PREVIEW_BARS = [24, 42, 35, 68, 52, 88, 76];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  title,
  subtitle,
  footer,
  children,
}) => {
  return (
    <div className="auth-shell">
      <aside className="auth-aside" aria-label="Product overview">
        <Link to="/" className="brand">
          <span className="brand__mark">
            <LinkIcon size={18} />
          </span>
          <span>Linked</span>
        </Link>

        <div className="auth-aside__hero">
          <span className="auth-aside__eyebrow">Precision Link Ledger</span>
          <h1 className="auth-aside__title">Every short link, measured by the day.</h1>
          <p className="auth-aside__subtitle">
            Turn sprawling URLs into crisp, shareable links. Track daily click velocity,
            update destinations without changing the code, and keep your entire link
            ledger in one calm workspace.
          </p>

          <div className="auth-preview" aria-hidden="true">
            <div className="auth-preview__row">
              <div>
                <div className="auth-preview__code">linked.sh/q9X4k2Lm</div>
                <div className="auth-preview__dest">https://docs.example.com/q4-release-notes</div>
              </div>
              <span className="badge badge--accent mono">1,428 clicks</span>
            </div>

            <div className="auth-preview__bars">
              {PREVIEW_BARS.map((height, idx) => (
                <div
                  key={idx}
                  className="auth-preview__bar"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="auth-aside__footer">
          Instant redirects &middot; Daily ClickStat ledger &middot; Live destination editing
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Card padding="lg">
            <div className="auth-card__header">
              <h2 className="auth-card__title">{title}</h2>
              <p className="auth-card__subtitle">{subtitle}</p>
            </div>
            {children}
            <div className="auth-card__footer">{footer}</div>
          </Card>
        </div>
      </main>
    </div>
  );
};
