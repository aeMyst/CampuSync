import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import { ExploreHeader } from "../../components/common/explore/ExploreHeader";
import { ExploreFilter } from "../../components/common/explore/ExploreFilter";
import { ExploreCategoryGrid } from "../../components/common/explore/ExploreCategoryGrid";
import { ExploreClubGrid } from "../../components/common/explore/ExploreClubGrid";
import { ExploreEventGrid } from "../../components/common/explore/ExploreEventGrid";
import { useClubs } from "@/hooks/club/useClubs";
import { getPosts } from "@/api/post/postApi";
import { PostOwnerType, PostStatus } from "@/types/post";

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

function Explore() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>("all");

  const { data: allClubs = [] } = useClubs({ status: "APPROVED" });

  const clubPostQueries = useQueries({
    queries: allClubs.map((club) => ({
      queryKey: ["posts", "club", club.id, { status: PostStatus.PUBLISHED }],
      queryFn: () => getPosts({ ownerType: PostOwnerType.CLUB, ownerId: club.id, status: PostStatus.PUBLISHED }),
      enabled: allClubs.length > 0,
    })),
  });

  const exploreClubs = useMemo(
    () => allClubs.map((c) => ({ id: c.id, name: c.name, description: c.description ?? undefined })),
    [allClubs],
  );

  const exploreEvents = useMemo(() => {
    const now = new Date();
    return clubPostQueries
      .flatMap((q) => q.data ?? [])
      .filter((post) => post.eventDate != null && new Date(post.eventDate) > now)
      .sort((a, b) => new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime())
      .map((post) => ({
        id: post.id,
        title: post.title,
        date: new Date(post.eventDate!).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      }));
  }, [clubPostQueries]);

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
          <ExploreClubGrid
            clubs={exploreClubs}
            filter={appliedSearch}
            onSelect={(id) => navigate(`/student/club/${id}`)}
          />
          <ExploreEventGrid events={exploreEvents} filter={appliedSearch} />
        </div>
      </ExploreHeader>
    </div>
  );
}

export default Explore;
