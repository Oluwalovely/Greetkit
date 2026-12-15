"use client";
import Image from "next/image";
import { useState } from "react";
export function TemplateImage({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  if (failed)
    return (
      <span
        className="preview-unavailable"
        role="img"
        aria-label={`${alt}. Preview unavailable; open the editor to view this card.`}
      >
        Preview unavailable<span>Open the editor to view this card</span>
      </span>
    );
  return (
    <span className="preview-image" aria-busy={!loaded}>
      <Image
        src={src}
        alt={alt}
        width={1080}
        height={1080}
        sizes={sizes}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
    </span>
  );
}
