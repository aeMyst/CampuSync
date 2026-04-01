import { Filter } from "lucide-react";
import { useState } from "react";

const FILTER_TAGS = [
  "Social",
  "Workshops",
  "Volunteer",
  "Networking",
  "Competitions",
] as const;
export type FilterTag = (typeof FILTER_TAGS)[number];

interface CalendarFilterProps {
  selected: FilterTag[];
  onChange: (selected: FilterTag[]) => void;
}

export default function CalendarFilter({
  selected,
  onChange,
}: CalendarFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const toggle = (tag: FilterTag) => {
    onChange(
      selected.includes(tag)
        ? selected.filter((t) => t !== tag)
        : [...selected, tag],
    );
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 w-full lg:w-48">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center justify-between w-full lg:cursor-default"
      >
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-university-accent" />
          <span className="font-semibold text-university-accent text-sm">
            Filter {selected.length > 0 && `(${selected.length})`}
          </span>
        </div>
        <span className="text-xs text-gray-400 lg:hidden">
          {isOpen ? "▲" : "▼"}
        </span>
      </button>

      {/* Always open on deskptop, toggle on mobile */}
      <div className={`space-y-2 mt-3 ${isOpen ? "block" : "hidden"} lg:block`}>
        {FILTER_TAGS.map((tag) => (
          <label key={tag} className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={selected.includes(tag)}
              onChange={() => toggle(tag)}
              className="accent-university-accent w-4 h-4 cursor-pointer"
            />
            <span className="text-sm text-gray-700">{tag}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
