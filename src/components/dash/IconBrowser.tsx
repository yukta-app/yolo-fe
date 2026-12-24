import { useState } from "react";
import { DynamicIcon, iconNames } from "lucide-react/dynamic";
import { Input } from "@/components/ui/input";

export default function IconBrowser({
  selected,
  choose,
}: {
  selected: string;
  choose: (icon: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const matches = iconNames.filter((name) =>
    name.includes(query.trim().toLowerCase().replaceAll(/\s+/g, "-")),
  );
  const size = 24;
  return (
    <div className="space-y-2 rounded-md border p-2">
      <Input
        type="search"
        aria-label="Search Lucide icons"
        placeholder="Search icons, e.g. map"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setPage(0);
        }}
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(40px,1fr))] gap-1">
        {matches.slice(page * size, (page + 1) * size).map((name) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={name === selected}
            onClick={() => choose(name)}
            className="flex h-10 items-center justify-center rounded-md hover:bg-muted aria-pressed:bg-brand/15"
          >
            <DynamicIcon name={name} aria-hidden="true" className="size-5" />
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs">
        <button
          type="button"
          className="py-2 disabled:opacity-40"
          disabled={!page}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>
        <span role="status">
          {matches.length
            ? page * size +
              1 +
              "–" +
              Math.min((page + 1) * size, matches.length) +
              " of " +
              matches.length
            : "No icons found"}
        </span>
        <button
          type="button"
          className="py-2 disabled:opacity-40"
          disabled={(page + 1) * size >= matches.length}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
