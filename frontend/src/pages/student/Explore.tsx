import { useMemo, useState } from "react";
import { ExploreHeader } from "../../components/common/explore/ExploreHeader";
import { ExploreFilter } from "../../components/common/explore/ExploreFilter";
import { ExploreCategoryGrid } from "../../components/common/explore/ExploreCategoryGrid";
import { ExploreClubGrid } from "../../components/common/explore/ExploreClubGrid";
import { ExploreEventGrid } from "../../components/common/explore/ExploreEventGrid";

const sampleCategories = [
  { id: "stem", title: "STEM", colorClass: "from-[var(--color-mint)] to-[var(--color-forest)]" },
  { id: "arts", title: "Arts", colorClass: "from-[var(--color-light-coral)] to-[var(--color-coral)]" },
  { id: "sports", title: "Sports", colorClass: "from-[var(--color-sand)] to-[var(--color-amber)]" },
  { id: "tech", title: "Tech", colorClass: "from-[var(--color-coral)] to-[var(--color-sand)]" },
  { id: "culture", title: "Culture", colorClass: "from-[var(--color-forest)] to-[var(--color-mint)]" },
  { id: "community", title: "Community", colorClass: "from-[var(--color-amber)] to-[var(--color-coral)]" },
  { id: "hobby", title: "Social & Hobby", colorClass: "from-[var(--color-mint)] to-[var(--color-sand)]" },
  { id: "all", title: "All Clubs", colorClass: "from-[var(--color-forest)] to-[var(--color-mint)]" },
];

const sampleClubs = [
  { id: "c1", name: "Club 1", description: "Club description.", categoryId: "stem" },
  { id: "c2", name: "Club 2", description: "Club description.", categoryId: "arts" },
  { id: "c3", name: "Club 3", description: "Club description.", categoryId: "sports" },
  { id: "c4", name: "Club 4", description: "Club description.", categoryId: "tech" },
];

const sampleEvents = [
  { id: "e1", title: "Event 1", date: "Sep 1", categoryId: "stem" },
  { id: "e2", title: "Event 2", date: "Oct 12", categoryId: "arts" },
  { id: "e3", title: "Event 3", date: "Nov 5", categoryId: "sports" },
];

function Explore() {
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>("all");

  const visibleClubs = useMemo(() => {
    if (!selectedCategoryId || selectedCategoryId === "all") {
      return sampleClubs;
    }

    return sampleClubs.filter((club) => club.categoryId === selectedCategoryId);
  }, [selectedCategoryId]);

  const visibleEvents = useMemo(() => {
    if (!selectedCategoryId || selectedCategoryId === "all") {
      return sampleEvents;
    }

    return sampleEvents.filter((event) => event.categoryId === selectedCategoryId);
  }, [selectedCategoryId]);

  return (
    <div className="p-8">
      <ExploreHeader title="Explore Clubs and Events">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <ExploreFilter
            value={search}
            onChange={setSearch}
            onFilterClick={() => setAppliedSearch(search)}
          />
        </div>

        <p className="mt-2 text-sm text-muted-foreground">Browse and discover clubs by category.</p>

        <div className="mt-8 space-y-8">
          <ExploreCategoryGrid
            categories={sampleCategories}
            selectedCategoryId={selectedCategoryId}
            onSelect={setSelectedCategoryId}
          />
          <ExploreClubGrid clubs={visibleClubs} filter={appliedSearch} />
          <ExploreEventGrid events={visibleEvents} filter={appliedSearch} />
        </div>
      </ExploreHeader>
    </div>
  );
}

export default Explore;
