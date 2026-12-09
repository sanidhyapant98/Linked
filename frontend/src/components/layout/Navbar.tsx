import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui/Button";
import { LinkIcon, LogOutIcon, RefreshIcon } from "../ui/Icons";

interface NavbarProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onRefresh, isRefreshing = false }) => {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/dashboard" className="brand" aria-label="Linked home">
          <span className="brand__mark">
            <LinkIcon size={18} />
          </span>
          <span>Linked</span>
        </Link>

        <div className="navbar__actions">
          {user?.email && (
            <div className="user-pill" title={user.email}>
              <span className="user-pill__dot" aria-hidden="true" />
              <span className="user-pill__email">{user.email}</span>
            </div>
          )}

          {onRefresh && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onRefresh}
              isLoading={isRefreshing}
              aria-label="Refresh links and click stats"
              leftIcon={!isRefreshing ? <RefreshIcon size={15} /> : undefined}
            >
              Sync
            </Button>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            leftIcon={<LogOutIcon size={15} />}
          >
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
};
