"use client";

import { useEffect, useRef, useState } from "react";

export const FALLBACK_CAT_IMAGE = "/images/default-cat-placeholder.png";

interface CatImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
  onClick?: () => void;
}

export function CatImage({
  src,
  alt,
  className,
  loading,
  onClick,
}: CatImageProps) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_CAT_IMAGE);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setImgSrc(src || FALLBACK_CAT_IMAGE);
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (
      img &&
      img.complete &&
      img.naturalWidth === 0 &&
      imgSrc !== FALLBACK_CAT_IMAGE
    ) {
      setImgSrc(FALLBACK_CAT_IMAGE);
    }
  }, [imgSrc]);

  return (
    <img
      ref={imgRef}
      data-cat-photo="true"
      src={imgSrc}
      alt={alt}
      loading={loading}
      onClick={onClick}
      onError={() => {
        if (imgSrc !== FALLBACK_CAT_IMAGE) {
          setImgSrc(FALLBACK_CAT_IMAGE);
        }
      }}
      className={className}
    />
  );
}
