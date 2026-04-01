import { Filter } from "lucide-react";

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
  const toggle = (tag: FilterTag) => {
    onChange(
      selected.includes(tag)
        ? selected.filter((t) => t !== tag)
        : [...selected, tag],
    );
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 w-48">
      <div className="flex items-center gap-2 mb-3">
        <Filter className="w-4 h-4 text-university-accent" />
        <span className="font-semibold text-university-accent text-sm">
          Filter
        </span>
      </div>
      <div className="space-y-2">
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
