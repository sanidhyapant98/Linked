import React from "react";
import { Card } from "../ui/Card";

interface StatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, subtitle, icon }) => {
  return (
    <Card padding="md" className="stat-card">
      <div>
        <div className="stat-card__label">{label}</div>
        <div className="stat-card__value tabular">{value}</div>
        {subtitle && <div className="stat-card__sub">{subtitle}</div>}
      </div>
      <div className="stat-card__icon" aria-hidden="true">
        {icon}
      </div>
    </Card>
  );
};
