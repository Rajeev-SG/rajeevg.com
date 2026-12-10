import { cn } from "@/lib/utils"

type ArticleDiagramFigureProps = {
  src: string
  alt: string
  caption: string
  /** Optional portrait layout served below the md breakpoint instead of a swipeable wide figure. */
  mobileSrc?: string
  slug?: string
  date?: string
  editableHref?: string
  editableLabel?: string
  className?: string
}

export function ArticleDiagramFigure({
  src,
  alt,
  caption,
  mobileSrc,
  slug,
  date,
  editableHref,
  editableLabel,
  className,
}: ArticleDiagramFigureProps) {
  return (
    <figure className={cn("my-10 overflow-hidden rounded-2xl border bg-card shadow-sm", className)}>
      <div className="overflow-x-auto">
        <div className={cn("px-2 py-3", !mobileSrc && "min-w-[720px]")}>
          <picture>
            {mobileSrc ? <source media="(max-width: 767px)" srcSet={mobileSrc} /> : null}
            <img
              src={src}
              alt={alt}
              loading="lazy"
              decoding="async"
              className="mx-auto block h-auto w-full max-w-full bg-background object-contain"
            />
          </picture>
        </div>
      </div>
      <figcaption className="border-t bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
        {mobileSrc ? null : (
          <span className="block sm:hidden text-xs font-medium text-foreground/70">
            Swipe to see the full diagram.
          </span>
        )}
        {caption}
        {date ? <span className="text-xs"> Evidence date: {date}.</span> : null}
        {editableHref ? (
          <>
            {" "}
            <a className="font-medium underline underline-offset-4" href={editableHref}>
              {editableLabel ?? "Download the editable source"}
            </a>
            .
          </>
        ) : slug ? (
          <>
            {" "}
            <a className="font-medium underline underline-offset-4" href={`/downloads/${slug}.excalidraw`}>
              Download the editable Excalidraw source
            </a>
            .
          </>
        ) : null}
      </figcaption>
    </figure>
  )
}
