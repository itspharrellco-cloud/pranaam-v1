import Image from "next/image";
import { images, type ImageKey, type SiteImage } from "@/content/images";
import { Reveal } from "@/components/motion/Reveal";

type Props = {
  name: ImageKey;
  sizes: string;
  /** Chamfered corner and its size in px */
  cut?: "br" | "bl" | "tr" | "tl" | null;
  cutSize?: number;
  /** Wipe in from the chamfered corner on first view */
  reveal?: boolean;
  decorative?: boolean;
  preload?: boolean;
  /** Load immediately without preloading (above the fold, not the LCP image) */
  eager?: boolean;
  className?: string;
  imgClassName?: string;
};

/**
 * A graded photo that fills its box (set the box size with className).
 * The chamfer clip sits on the outer box, the reveal clip on an inner layer.
 */
export function Photo({
  name,
  sizes,
  cut = "br",
  cutSize = 32,
  reveal = true,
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
    <div
      className={`relative overflow-hidden bg-ink-2 ${cut ? `cut-${cut}` : ""} ${className}`}
      style={{ ["--cut" as string]: `${cutSize}px` }}
    >
      {reveal ? (
        <Reveal from={cut ?? "br"} className="absolute inset-0">
          {image}
        </Reveal>
      ) : (
        image
      )}
    </div>
  );
}
