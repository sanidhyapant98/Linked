import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
}

export const Card: React.FC<CardProps> = ({
  padding = "md",
  className = "",
  children,
  ...rest
}) => {
  const padClass = padding === "none" ? "" : `card--pad-${padding}`;
  return (
    <div className={["card", padClass, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </div>
  );
};
