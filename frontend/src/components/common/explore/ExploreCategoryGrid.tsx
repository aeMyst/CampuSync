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

export function ExploreCategoryGrid({
  categories,
  selectedId,
  counts,
  onSelect,
}: ExploreCategoryGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {categories.map((cat, i) => {
        const isSelected = selectedId === cat.id;
        const gradient = CATEGORY_GRADIENTS[i % CATEGORY_GRADIENTS.length];

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className={`
              relative h-28 rounded-2xl flex flex-col items-center justify-center gap-1
              font-semibold text-sm transition-all duration-200 overflow-hidden
              bg-gradient-to-br ${gradient} text-white
              ${isSelected
                ? "ring-4 ring-white ring-offset-2 ring-offset-transparent shadow-lg scale-[1.04]"
                : "opacity-75 hover:opacity-100 hover:scale-[1.02]"
              }
            `}
          >
            <span className="text-base font-bold leading-tight text-center px-3">
              {cat.label}
            </span>
            <span className="text-xs font-medium opacity-90 tabular-nums">
              {(counts[cat.id] ?? 0).toLocaleString()}
            </span>
          </button>
        );
      })}
    </div>
  );
}