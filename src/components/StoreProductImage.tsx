"use client";

import { useState } from "react";
import Image from "next/image";

interface StoreProductImageProps {
  src: string;
  alt: string;
  imageFit?: "cover" | "contain";
  sizes: string;
  className?: string;
}

const FALLBACK_IMAGE = "/images/gadaa-logo.png";

export function StoreProductImage({
  src,
  alt,
  imageFit = "cover",
  sizes,
  className = "",
}: StoreProductImageProps) {
  const [failed, setFailed] = useState(false);
  const effectiveSrc = !failed && src ? src : FALLBACK_IMAGE;
  const isContain = failed || imageFit === "contain";

  return (
    <Image
      src={effectiveSrc}
      alt={alt}
      fill
      sizes={sizes}
      onError={() => {
        if (!failed) setFailed(true);
      }}
      className={`${
        isContain ? "object-contain p-2" : "object-cover object-center"
      } ${className}`}
    />
  );
}
