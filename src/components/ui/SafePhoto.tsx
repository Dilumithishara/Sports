"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function SafePhoto({
  src,
  alt,
  fallbackSrc = "/images/gear/general.jpg",
  className,
}: {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
}) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setLoaded(true);
        }
      }}
      className={cn(
        "transition-all duration-500",
        loaded ? "opacity-100" : "opacity-0",
        className
      )}
    />
  );
}
