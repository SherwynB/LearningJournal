import { withBasePath } from "../lib/site";

export default function ResearchCover({ src, alt = "", eager = false }: { src: string; alt?: string; eager?: boolean }) {
  const resolved = withBasePath(src);

  return (
    <span className="research-cover">
      {/* The enlarged copy is atmosphere only; the foreground always shows the complete source figure. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="research-cover-backdrop" src={resolved} alt="" aria-hidden="true" width="1600" height="1000" loading={eager ? "eager" : "lazy"} decoding="async" />
      <span className="research-cover-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="research-cover-source" src={resolved} alt={alt} width="1600" height="1000" loading={eager ? "eager" : "lazy"} decoding="async" />
      </span>
    </span>
  );
}
