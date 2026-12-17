import type { Tile } from "@/lib/tiles";

type Props = {
  tile: Pick<Tile, "src" | "w" | "h" | "name" | "note">;
  alt?: string;
  eager?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

/** A tile image at its native pixel size (already optimised WebP, no resizing pipeline needed). */
export function TileImg({ tile, alt, eager, className, style }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tile.src}
      width={tile.w}
      height={tile.h}
      alt={alt ?? (tile.note ? `${tile.name}: ${tile.note}` : tile.name)}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={className}
      style={style}
    />
  );
}
