import React from "react";
import { cn } from "@/lib/utils";

// Vertical text-roll hover animation; parent link/button should have `group`
export function RollLabel({
  children,
  hoverClassName = "text-orange-400",
  className,
}: {
  children: string;
  hoverClassName?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-block overflow-hidden py-0.5 leading-none",
        className
      )}
    >
      <span className="block transition-transform duration-300 ease-out group-hover:-translate-y-full motion-reduce:transition-none">
        <span className="block">{children}</span>
        <span
          aria-hidden="true"
          className={cn("absolute left-0 top-full block", hoverClassName)}
        >
          {children}
        </span>
      </span>
    </span>
  );
}
