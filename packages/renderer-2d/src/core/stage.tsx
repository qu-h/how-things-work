import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export interface StageViewport {
  readonly zoom?: number;
  readonly panX?: number;
  readonly panY?: number;
}

export interface StageProps extends Omit<ComponentPropsWithoutRef<'svg'>, 'viewBox' | 'title'> {
  readonly viewBox: readonly [x: number, y: number, width: number, height: number];
  readonly title: string;
  readonly description?: string;
  readonly viewport?: StageViewport;
  readonly children?: ReactNode;
}

/** Accessible SVG diagram with an optional controlled camera in viewBox units. */
export function Stage({
  viewBox: [x, y, width, height],
  title,
  description,
  viewport,
  children,
  ...svgProps
}: StageProps) {
  const id = useId();
  const { zoom = 1, panX = 0, panY = 0 } = viewport ?? {};
  const safeZoom = Number.isFinite(zoom) && zoom > 0 ? zoom : 1;
  const visibleWidth = width / safeZoom;
  const visibleHeight = height / safeZoom;
  const left = x + (width - visibleWidth) / 2 + panX;
  const top = y + (height - visibleHeight) / 2 + panY;

  return (
    <svg
      width="100%"
      {...svgProps}
      viewBox={`${left} ${top} ${visibleWidth} ${visibleHeight}`}
      role="img"
      aria-labelledby={`${id}-title`}
      aria-describedby={description ? `${id}-description` : undefined}
    >
      <title id={`${id}-title`}>{title}</title>
      {description && <desc id={`${id}-description`}>{description}</desc>}
      {children}
    </svg>
  );
}
