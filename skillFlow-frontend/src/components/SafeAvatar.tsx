"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { User, Building2 } from "lucide-react";

export function isValidHttpImageUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

interface SafeAvatarProps {
  src?: string | null;
  alt: string;
  sizeClass?: string;
  kind?: "user" | "company";
  roundedClass?: string;
}

export function SafeAvatar({
  src,
  alt,
  sizeClass = "h-10 w-10",
  kind = "user",
  roundedClass = "rounded-full",
}: SafeAvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const valid = isValidHttpImageUrl(src) && !failed;
  const initial = (alt || (kind === "company" ? "C" : "U")).trim().charAt(0).toUpperCase();

  if (valid && src) {
    return (
      <div className={`${sizeClass} relative overflow-hidden border border-[#E7E5E4] bg-[#F3F0EB] shrink-0 ${roundedClass}`}>
        <Image
          src={src.trim()}
          alt={alt}
          width={128}
          height={128}
          unoptimized
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} flex items-center justify-center border border-[#E7E5E4] bg-[#FFF7ED] text-[#C2410C] font-bold shrink-0 ${roundedClass}`}
      aria-label={alt}
    >
      {initial ? (
        <span className="text-xs">{initial}</span>
      ) : kind === "company" ? (
        <Building2 className="h-4 w-4" />
      ) : (
        <User className="h-4 w-4" />
      )}
    </div>
  );
}
