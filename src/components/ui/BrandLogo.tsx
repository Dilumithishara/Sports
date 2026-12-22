import React from "react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  darkText = false,
  className,
}: {
  darkText?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-lg font-black uppercase tracking-wider",
        className
      )}
    >
      <span className="text-orange-500">CAMPUS</span>
      <span className={darkText ? "text-slate-900" : "text-white"}>GEAR</span>
    </span>
  );
}
