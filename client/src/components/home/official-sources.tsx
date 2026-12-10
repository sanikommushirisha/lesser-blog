import { ExternalLink } from "lucide-react";

/** "Official sources:" row of the Figma service pages: IRS links that open in a new tab. */
export function OfficialSources({ sources }: { sources: { label: string; href: string }[] }) {
  return (
    <p className="flex flex-wrap items-center gap-x-[calc(20*var(--fx))] gap-y-3 text-sm font-medium leading-7 sm:text-base">
      <strong className="font-extrabold text-black">Official sources:</strong>
      {sources.map(({ label, href }) => (
        <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#246a9f] hover:underline">
          {label}
          <ExternalLink className="size-5" aria-hidden="true" />
        </a>
      ))}
    </p>
  );
}
