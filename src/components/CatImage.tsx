"use client";

import { useEffect, useState } from "react";

export const FALLBACK_CAT_IMAGE =
  "data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20400%20300%22%3E%3Crect%20width%3D%22400%22%20height%3D%22300%22%20fill%3D%22%23F2EDE6%22%2F%3E%3Ccircle%20cx%3D%22200%22%20cy%3D%22142%22%20r%3D%2242%22%20fill%3D%22%23C86D51%22%20opacity%3D%220.22%22%2F%3E%3Ctext%20x%3D%22200%22%20y%3D%22212%22%20font-family%3D%22sans-serif%22%20font-size%3D%2214%22%20fill%3D%22%236B655E%22%20text-anchor%3D%22middle%22%3EPurrSync%20Sydney%3C%2Ftext%3E%3C%2Fsvg%3E";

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

  useEffect(() => {
    setImgSrc(src || FALLBACK_CAT_IMAGE);
  }, [src]);

  return (
    <img
      data-cat-photo="true"
      src={imgSrc}
      alt={alt}
      loading={loading}
      onClick={onClick}
      onError={() => setImgSrc(FALLBACK_CAT_IMAGE)}
      className={className}
    />
  );
}
