import Image from "next/image";
import { images, type ImageKey, type SiteImage } from "@/content/images";
import { Reveal } from "@/components/motion/Reveal";

type Props = {
  name: ImageKey;
  sizes: string;
  /** Fade in on first view */
  reveal?: boolean;
  /** Round the corners (cards). Off for full-bleed use. */
  rounded?: boolean;
  decorative?: boolean;
  preload?: boolean;
  /** Load immediately without preloading (above the fold, not the LCP image) */
  eager?: boolean;
  className?: string;
  imgClassName?: string;
};

/** A graded photo that fills its box (set the box size with className). */
export function Photo({
  name,
  sizes,
  reveal = true,
  rounded = true,
  decorative = false,
  preload = false,
  eager = false,
  className = "",
  imgClassName = "",
}: Props) {
  const img: SiteImage = images[name];
  const image = (
    <Image
      src={img.src}
      alt={decorative ? "" : img.alt}
      fill
      sizes={sizes}
      preload={preload}
      loading={preload || eager ? "eager" : "lazy"}
      fetchPriority={preload ? "high" : undefined}
      className={`photo object-cover ${imgClassName}`}
      style={{ objectPosition: img.position ?? "50% 50%" }}
    />
  );
  return (
    <div className={`relative overflow-hidden bg-ink-2 ${rounded ? "rounded-card" : ""} ${className}`}>
      {reveal ? <Reveal className="absolute inset-0">{image}</Reveal> : image}
    </div>
  );
}
