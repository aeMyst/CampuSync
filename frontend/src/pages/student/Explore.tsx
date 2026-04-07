import { useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";

import { useClubs } from "@/hooks/club/useClubs";
import { useAuth } from "@/context/AuthContext";
import { getPosts } from "@/api/post/postApi";
import { PostOwnerType, PostStatus } from "@/types/post";
import { getClubTags } from "@/api/club/clubApi";
import { getPostTags, getTags } from "@/api/tags/tagApi";
import PostModal from "@/components/common/post/PostModal";

import { ExploreTabSwitcher } from "@/components/common/explore/ExploreTabSwitcher";
import { ExploreCategoryGrid } from "@/components/common/explore/ExploreCategoryGrid";
import { ExploreClubCard } from "@/components/common/explore/ExploreClubCard";
import { ExploreEventCard } from "@/components/common/explore/ExploreEventCard";

function Explore() {
  const [selectedClubCat, setSelectedClubCat] = useState("all");
  const [selectedEventCat, setSelectedEventCat] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "members">("name");
  const [activeTab, setActiveTab] = useState<"clubs" | "events">("clubs");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const { universityId } = useAuth();
  const { data: allClubs = [] } = useClubs({
    universityId: universityId ?? undefined,
    status: "APPROVED",
  });

  const { data: allTags = [] } = useQuery({
    queryKey: ["tags"],
    queryFn: getTags,
  });

  const CATEGORIES = useMemo(
    () => [
      { id: "all", label: "All" },
      ...allTags.map((tag) => ({ id: tag.slug, label: tag.name })),
    ],
    [allTags],
  );

  const clubTagQueries = useQueries({
    queries: allClubs.map((club) => ({
      queryKey: ["clubs", club.id, "tags"],
      queryFn: () => getClubTags(club.id),
      enabled: allClubs.length > 0,
    })),
  });

  const clubPostQueries = useQueries({
    queries: allClubs.map((club) => ({
      queryKey: ["posts", "club", club.id, { status: PostStatus.PUBLISHED }],
      queryFn: () => getPosts({ ownerType: PostOwnerType.CLUB, ownerId: club.id, status: PostStatus.PUBLISHED }),
      enabled: allClubs.length > 0,
    })),
  });

  const clubTagMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    allClubs.forEach((club, i) => {
      const tags = clubTagQueries[i]?.data?.tags ?? [];
      map[club.id] = tags.map((t) => t.slug.toLowerCase());
    });
    return map;
  }, [allClubs, clubTagQueries]);

  const allEvents = useMemo(() => {
    const now = new Date();
    return clubPostQueries
      .flatMap((q) => q.data ?? [])
      .filter((post) => post.eventStartAt != null && new Date(post.eventStartAt) > now)
      .sort((a, b) => new Date(a.eventStartAt!).getTime() - new Date(b.eventStartAt!).getTime());
  }, [clubPostQueries]);

  const eventTagQueries = useQueries({
    queries: allEvents.map((post) => ({
      queryKey: ["posts", post.id, "tags"],
      queryFn: () => getPostTags(post.id),
      enabled: allEvents.length > 0,
    })),
  });

  const eventTagMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    allEvents.forEach((post, i) => {
      const tags = eventTagQueries[i]?.data?.tags ?? [];
      map[post.id] = tags.map((t) => t.slug.toLowerCase());
    });
    return map;
  }, [allEvents, eventTagQueries]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allClubs.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat.id] = allClubs.filter((club) =>
        clubTagMap[club.id]?.includes(cat.id.toLowerCase())
      ).length;
    });
    return counts;
  }, [allClubs, clubTagMap, CATEGORIES]);

  const eventCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allEvents.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat.id] = allEvents.filter((post) =>
        eventTagMap[post.id]?.includes(cat.id.toLowerCase())
      ).length;
    });
    return counts;
  }, [allEvents, eventTagMap, CATEGORIES]);

  const filteredClubs = useMemo(() => {
    let result = [...allClubs];
    if (selectedClubCat !== "all") {
      result = result.filter((club) =>
        clubTagMap[club.id]?.includes(selectedClubCat.toLowerCase())
      );
    }
    if (sortBy === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [allClubs, selectedClubCat, sortBy, clubTagMap]);

  const filteredEvents = useMemo(() => {
    if (selectedEventCat === "all") return allEvents;
    return allEvents.filter((post) =>
      eventTagMap[post.id]?.includes(selectedEventCat.toLowerCase())
    );
  }, [allEvents, selectedEventCat, eventTagMap]);

  const activeCat = activeTab === "clubs" ? selectedClubCat : selectedEventCat;
  const setActiveCat = activeTab === "clubs" ? setSelectedClubCat : setSelectedEventCat;
  const activeCounts = activeTab === "clubs" ? categoryCounts : eventCategoryCounts;

  return (
    <>
      <div className="p-6 max-w-6xl mx-auto space-y-6">

        {/* ── Header ─────────────────────────────────────────── */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Explore</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Discover clubs and upcoming events across campus
          </p>
        </div>

        {/* ── Tab switcher ───────────────────────────────────── */}
        <ExploreTabSwitcher
          activeTab={activeTab}
          clubCount={allClubs.length}
          eventCount={allEvents.length}
          onTabChange={(tab) => { setActiveTab(tab); }}
        />

        {/* ── Tab content panel ──────────────────────────────── */}
        <div className="border border-t-0 border-gray-200 rounded-b-xl p-6 space-y-6 bg-white">

          {/* Category grid */}
          <ExploreCategoryGrid
            categories={CATEGORIES}
            selectedId={activeCat}
            counts={activeCounts}
            onSelect={setActiveCat}
          />

          {/* ── Clubs ──────────────────────────────────────── */}
          {activeTab === "clubs" && (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">
                  <span className="font-semibold text-gray-900">{filteredClubs.length}</span> clubs found
                </p>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "name" | "members")}
                  className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 bg-white focus:outline-none focus:border-university-accent"
                >
                  <option value="name">A – Z</option>
                  <option value="members">Most popular</option>
                </select>
              </div>

              {filteredClubs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
                  <span className="text-4xl">🔍</span>
                  <p className="text-sm">No clubs found in this category.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredClubs.map((club, i) => (
                    <ExploreClubCard
                      key={club.id}
                      club={club}
                      tags={clubTagMap[club.id] ?? []}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── Events ─────────────────────────────────────── */}
          {activeTab === "events" && (
            <>
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-900">{filteredEvents.length}</span> events found
              </p>

              {filteredEvents.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400 gap-3">
                  <span className="text-4xl">📅</span>
                  <p className="text-sm">No upcoming events found in this category.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredEvents.map((event) => (
                    <ExploreEventCard
                      key={event.id}
                      event={{
                        id: event.id,
                        title: event.title,
                        ownerId: event.ownerId,
                        eventStartAt: event.eventStartAt!,
                        eventEndAt: event.eventEndAt,
                        location: event.location,
                      }}
                      tags={eventTagMap[event.id] ?? []}
                      onClick={() => setSelectedPostId(event.id)}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <PostModal
        postId={selectedPostId}
        onClose={() => setSelectedPostId(null)}
      />
    </>
  );
}

export default Explore;