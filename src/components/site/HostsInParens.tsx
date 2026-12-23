type Props = { src: string; blended: boolean; alt: string; className?: string };

const LEFT = "M275 -250Q-215 650 275 1550";
const RIGHT = "M1525 -250Q2015 650 1525 1550";

/** The wordmark's empty parentheses, filled: with the two hosts. */
export function HostsInParens({ src, blended, alt, className }: Props) {
  return (
    <svg viewBox="-60 -170 1920 1460" role="img" aria-label={alt} className={className}>
      <clipPath id="inside-parens">
        <path d="M275 -250Q-215 650 275 1550H1525Q2015 650 1525 -250Z" />
      </clipPath>
      <image
        href={src}
        x="0"
        y={blended ? 0 : -170}
        width="1800"
        height={blended ? 1290 : 1460}
        preserveAspectRatio="xMidYMid slice"
        clipPath="url(#inside-parens)"
      />
      <g fill="none" stroke="var(--color-orange)" strokeWidth="62">
        <path d={LEFT} pathLength={1} className="draw" />
        <path d={RIGHT} pathLength={1} className="draw" />
      </g>
    </svg>
  );
}
