import { cn } from "@/lib/utils"

type ArticleDiagramFigureProps = {
  src: string
  alt: string
  caption: string
  /** Portrait layout of the same figure, served on narrow screens instead of a swipeable wide figure. */
  mobileSrc?: string
  /**
   * Break out of the prose column: edge to edge on phones, and across the table-of-contents
   * column on wide screens, so a dense diagram keeps legible text. The image opens full size.
   */
  wide?: boolean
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
  wide = false,
  slug,
  date,
  editableHref,
  editableLabel,
  className,
}: ArticleDiagramFigureProps) {
  const swipeable = !mobileSrc && !wide
  const mobileMedia = wide ? "(max-width: 1023px)" : "(max-width: 767px)"

  const picture = (
    <picture>
      {mobileSrc ? <source media={mobileMedia} srcSet={mobileSrc} /> : null}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn(
          "mx-auto block h-auto w-full max-w-full bg-background object-contain",
          wide && mobileSrc && "max-w-[540px] lg:max-w-full",
        )}
      />
    </picture>
  )

  return (
    <figure
      className={cn(
        "my-10 overflow-hidden rounded-2xl border bg-card shadow-sm",
        wide &&
          "-mx-4 max-w-none rounded-none border-x-0 sm:mx-0 sm:rounded-2xl sm:border-x xl:relative xl:z-20 xl:w-[calc(100%+17.5rem)]",
        className,
      )}
    >
      <div className={cn(swipeable && "overflow-x-auto")}>
        <div className={cn(swipeable ? "min-w-[720px] px-2 py-3" : mobileSrc || wide ? "p-0" : "px-2 py-3")}>
          {wide ? (
            <a href={src} target="_blank" rel="noopener" className="block cursor-zoom-in">
              {picture}
            </a>
          ) : (
            picture
          )}
        </div>
      </div>
      <figcaption className="border-t bg-card px-4 py-3 text-sm leading-6 text-muted-foreground">
        {swipeable ? (
          <span className="block sm:hidden text-xs font-medium text-foreground/70">
            Swipe to see the full diagram.
          </span>
        ) : null}
        {caption}
        {date ? <span className="text-xs"> Evidence date: {date}.</span> : null}
        {wide ? (
          <>
            {" "}
            <a className="font-medium underline underline-offset-4" href={src} target="_blank" rel="noopener">
              Open full size
            </a>
            .
          </>
        ) : null}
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
