import Image from "next/image";
import { cn } from "@/lib/utils";

type CoverImageProps = {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
};

const ALLOWED_HOSTS = new Set([
  "cdn.discordapp.com",
  "images.unsplash.com",
  "i.ytimg.com",
  "img.youtube.com",
  "i1.sndcdn.com",
  "i2.sndcdn.com",
  "i3.sndcdn.com",
  "i4.sndcdn.com",
  "mosaic.scdn.co",
  "i.scdn.co",
  "image-cdn-ak.spotifycdn.com",
  "image-cdn-fa.spotifycdn.com",
]);

const resolveSrc = (src: string): string => {
  const value = src?.trim();
  if (!value || value.startsWith("data:")) return "/cover-placeholder.svg";
  return value;
};

const canOptimize = (src: string): boolean => {
  if (src.startsWith("/")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && ALLOWED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
};

export const CoverImage = ({
  src,
  alt,
  className,
  sizes,
  priority = false,
  fill = false,
  width,
  height,
}: CoverImageProps) => {
  const resolved = resolveSrc(src);
  const optimize = canOptimize(resolved);

  if (!optimize) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- arbitrary hostnames from music sources
      <img
        src={resolved}
        alt={alt}
        className={cn(fill ? "absolute inset-0 size-full object-cover" : className)}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
      />
    );
  }

  return (
    <Image
      src={resolved}
      alt={alt}
      fill={fill}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      priority={priority}
      className={cn(fill ? "object-cover" : className)}
      sizes={sizes}
    />
  );
};
