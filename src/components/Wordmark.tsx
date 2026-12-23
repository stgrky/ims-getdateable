import Image from "next/image";

export function Wordmark({
  src,
  name,
  className,
}: {
  src: string | null;
  name: string;
  className: string;
}) {
  if (!src) return <span className="font-display text-2xl font-semibold">{name}</span>;
  return (
    <Image src={src} alt={name} width={900} height={167} sizes="320px" className={`w-auto ${className}`} />
  );
}
