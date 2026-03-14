import { cn } from "@/lib/utils";
import { Card, CardContent, CardTitle } from "@/components/ui/card";

export type ExploreCategory = {
  id: string;
  title: string;
  colorClass?: string;
};

const defaultCategories: ExploreCategory[] = [
  { id: "stem", title: "STEM", colorClass: "from-[var(--color-mint)] to-[var(--color-forest)]" },
  { id: "arts", title: "Arts", colorClass: "from-[var(--color-light-coral)] to-[var(--color-coral)]" },
  { id: "sports", title: "Sports", colorClass: "from-[var(--color-sand)] to-[var(--color-amber)]" },
  { id: "tech", title: "Tech", colorClass: "from-[var(--color-coral)] to-[var(--color-sand)]" },
  { id: "culture", title: "Culture", colorClass: "from-[var(--color-forest)] to-[var(--color-mint)]" },
  { id: "community", title: "Community", colorClass: "from-[var(--color-amber)] to-[var(--color-coral)]" },
  { id: "hobby", title: "Social & Hobby", colorClass: "from-[var(--color-mint)] to-[var(--color-sand)]" },
  { id: "all", title: "All Clubs", colorClass: "from-[var(--color-forest)] to-[var(--color-mint)]" },
];

export type ExploreCategoryGridProps = {
  categories?: ExploreCategory[];
  onSelect?: (id: string) => void;
};

export function ExploreCategoryGrid({ categories = defaultCategories, onSelect }: ExploreCategoryGridProps) {
  return (
    <section className="mb-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {categories.map((category) => (
          <Card
            key={category.id}
            onClick={() => onSelect?.(category.id)}
            className={cn(
              "cursor-pointer overflow-hidden rounded-2xl text-white shadow-sm transition",
              "focus:outline-none focus:ring-2 focus:ring-white/50 hover:brightness-110",
              category.colorClass ? `bg-gradient-to-br ${category.colorClass}` : "bg-slate-300"
            )}
          >
            <CardContent className="flex min-h-24 items-center justify-center px-4 py-6 text-center">
              <CardTitle className="text-center text-sm font-semibold">{category.title}</CardTitle>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
