"use client";

import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface CardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  iconBg?: string;
  glow?: boolean;
  headerBorder?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export function Card({
  title,
  subtitle,
  action,
  icon,
  iconBg = "bg-blue-50 text-blue-600",
  glow = false,
  headerBorder = false,
  padding = "md",
  children,
  className,
  ...props
}: CardProps) {
  const paddingClass = {
    none: "p-0",
    sm: "p-4",
    md: "p-5 sm:p-6",
    lg: "p-6 sm:p-8",
  }[padding];

  return (
    <div
      className={twMerge(
        clsx(
          "bg-white rounded-2xl border border-slate-200/80 shadow-soft transition-all duration-300 relative overflow-hidden",
          glow && "hover:shadow-card-hover hover:border-blue-300/80",
          className
        )
      )}
      {...props}
    >
      {(title || subtitle || action || icon) && (
        <div
          className={twMerge(
            clsx(
              "flex items-start justify-between gap-4",
              padding !== "none" && "mb-4",
              headerBorder && "border-b border-slate-100 pb-4"
            )
          )}
        >
          <div className="flex items-center gap-3">
            {icon && (
              <div
                className={twMerge(
                  clsx(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                    iconBg
                  )
                )}
              >
                {icon}
              </div>
            )}
            <div>
              {title && (
                <h3 className="font-semibold text-slate-800 text-base sm:text-lg tracking-tight">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={padding !== "none" && !title && !icon ? paddingClass : ""}>
        {children}
      </div>
    </div>
  );
}
