import { useRef } from "react";

const CATEGORY_GRADIENTS = [
  "from-green-300 to-green-500",
  "from-red-300 to-rose-500",
  "from-purple-300 to-violet-500",
  "from-slate-400 to-slate-600",
  "from-blue-300 to-blue-500",
  "from-amber-300 to-orange-500",
  "from-pink-300 to-pink-500",
  "from-teal-300 to-teal-500",
];

type Category = {
  id: string;
  label: string;
};

type ExploreCategoryGridProps = {
  categories: Category[];
  selectedId: string;
  counts: Record<string, number>;
  onSelect: (id: string) => void;
};

function CategoryButton({
  cat,
  index,
  isSelected,
  onSelect,
  counts,
  className,
}: {
  cat: Category;
  index: number;
  isSelected: boolean;
  onSelect: (id: string) => void;
  counts: Record<string, number>;
  className?: string;
}) {
  const gradient = CATEGORY_GRADIENTS[index % CATEGORY_GRADIENTS.length];
  return (
    <button
      type="button"
      onClick={() => onSelect(cat.id)}
      className={`
        h-16 rounded-2xl flex flex-col items-center justify-center gap-0.5
        font-semibold text-sm transition-all duration-200 overflow-hidden
        bg-gradient-to-br ${gradient} text-white
        ${isSelected
          ? "ring-4 ring-white ring-offset-2 ring-offset-transparent shadow-lg scale-[1.04]"
          : "opacity-75 hover:opacity-100 hover:scale-[1.02]"
        }
        ${className ?? ""}
      `}
    >
      <span className="text-sm font-bold leading-tight text-center px-3 truncate w-full text-center">
        {cat.label}
      </span>
      <span className="text-xs font-medium opacity-90 tabular-nums">
        {(counts[cat.id] ?? 0).toLocaleString()}
      </span>
    </button>
  );
}

export function ExploreCategoryGrid({
  categories,
  selectedId,
  counts,
  onSelect,
}: ExploreCategoryGridProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  return (
    <>
      {/* Mobile: single-row horizontal carousel */}
      <div
        ref={rowRef}
        className="flex sm:hidden gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((cat, i) => (
          <CategoryButton
            key={cat.id}
            cat={cat}
            index={i}
            isSelected={selectedId === cat.id}
            onSelect={onSelect}
            counts={counts}
            className="flex-shrink-0 w-32"
          />
        ))}
      </div>

      {/* Desktop: normal grid */}
      <div className="hidden sm:grid grid-cols-3 lg:grid-cols-4 gap-3">
        {categories.map((cat, i) => (
          <CategoryButton
            key={cat.id}
            cat={cat}
            index={i}
            isSelected={selectedId === cat.id}
            onSelect={onSelect}
            counts={counts}
            className="w-full"
          />
        ))}
      </div>
    </>
  );
}