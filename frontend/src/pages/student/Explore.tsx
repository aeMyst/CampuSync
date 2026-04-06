import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";

import { useClubs } from "@/hooks/club/useClubs";
import { getPosts } from "@/api/post/postApi";
import { PostOwnerType, PostStatus } from "@/types/post";
import { getClubTags } from "@/api/club/clubApi";
import { getPostTags } from "@/api/tags/tagApi";
import PostModal from "@/components/common/post/PostModal";
import { getTags } from "@/api/tags/tagApi";
import { useQuery } from "@tanstack/react-query";

const AVATAR_COLORS = [
  { bg: "bg-purple-100", text: "text-purple-700" },
  { bg: "bg-teal-100", text: "text-teal-700" },
  { bg: "bg-blue-100", text: "text-blue-700" },
  { bg: "bg-pink-100", text: "text-pink-700" },
  { bg: "bg-amber-100", text: "text-amber-700" },
  { bg: "bg-green-100", text: "text-green-700" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function Explore() {
  const navigate = useNavigate();
  const [selectedClubCat, setSelectedClubCat] = useState("all");
  const [selectedEventCat, setSelectedEventCat] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "members">("name");
  const [activeTab, setActiveTab] = useState<"clubs" | "events">("clubs");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  const { data: allClubs = [] } = useClubs({ status: "APPROVED" });

  // create categories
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

  // fetch tags for each club for category filtering
  const clubTagQueries = useQueries({
    queries: allClubs.map((club) => ({
      queryKey: ["clubs", club.id, "tags"],
      queryFn: () => getClubTags(club.id),
      enabled: allClubs.length > 0,
    })),
  });

  // fetch posts for events tab
  const clubPostQueries = useQueries({
    queries: allClubs.map((club) => ({
      queryKey: ["posts", "club", club.id, { status: PostStatus.PUBLISHED }],
      queryFn: () =>
        getPosts({
          ownerType: PostOwnerType.CLUB,
          ownerId: club.id,
          status: PostStatus.PUBLISHED,
        }),
      enabled: allClubs.length > 0,
    })),
  });

  // map clubId -> tag slugs for filtering
  const clubTagMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    allClubs.forEach((club, i) => {
      const tags = clubTagQueries[i]?.data?.tags ?? [];
      map[club.id] = tags.map((t) => t.slug.toLowerCase());
    });
    return map;
  }, [allClubs, clubTagQueries]);

  // flatten all published posts with eventDate
  const allEvents = useMemo(() => {
    const now = new Date();
    return clubPostQueries
      .flatMap((q) => q.data ?? [])
      .filter(
        (post) => post.eventDate != null && new Date(post.eventDate) > now,
      )
      .sort(
        (a, b) =>
          new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime(),
      );
  }, [clubPostQueries]);

  // fetch tags for each event post
  const eventTagQueries = useQueries({
    queries: allEvents.map((post) => ({
      queryKey: ["posts", post.id, "tags"],
      queryFn: () => getPostTags(post.id),
      enabled: allEvents.length > 0,
    })),
  });

  // map postId -> tag slugs
  const eventTagMap = useMemo(() => {
    const map: Record<string, string[]> = {};
    allEvents.forEach((post, i) => {
      const tags = eventTagQueries[i]?.data?.tags ?? [];
      map[post.id] = tags.map((t) => t.slug.toLowerCase());
    });
    return map;
  }, [allEvents, eventTagQueries]);

  // category counts based on tags
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allClubs.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat.id] = allClubs.filter((club) =>
        clubTagMap[club.id]?.includes(cat.id.toLowerCase()),
      ).length;
    });
    return counts;
  }, [allClubs, clubTagMap, CATEGORIES]);

  const eventCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allEvents.length };
    CATEGORIES.slice(1).forEach((cat) => {
      counts[cat.id] = allEvents.filter((post) =>
        eventTagMap[post.id]?.includes(cat.id.toLowerCase()),
      ).length;
    });
    return counts;
  }, [allEvents, eventTagMap, CATEGORIES]);

  // const upcomingEvents = useMemo(() => {
  //   const now = new Date();
  //   return clubPostQueries
  //     .flatMap((q) => q.data ?? [])
  //     .filter(
  //       (post) => post.eventDate != null && new Date(post.eventDate) > now,
  //     )
  //     .sort(
  //       (a, b) =>
  //         new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime(),
  //     )
  //     .map((post) => ({
  //       id: post.id,
  //       title: post.title,
  //       date: new Date(post.eventDate!).toLocaleDateString("en-US", {
  //         month: "short",
  //         day: "numeric",
  //       }),
  //       location: post.location ?? undefined,
  //       startAt: post.eventStartAt
  //         ? new Date(post.eventStartAt).toLocaleTimeString([], {
  //             hour: "2-digit",
  //             minute: "2-digit",
  //           })
  //         : undefined,
  //     }));
  // }, [clubPostQueries]);

  const filteredClubs = useMemo(() => {
    let result = [...allClubs];
    if (selectedClubCat !== "all") {
      result = result.filter((club) =>
        clubTagMap[club.id]?.includes(selectedClubCat.toLowerCase()),
      );
    }
    if (sortBy === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [allClubs, selectedClubCat, sortBy, clubTagMap]);

  const filteredEvents = useMemo(() => {
    if (selectedEventCat === "all") return allEvents;
    return allEvents.filter((post) =>
      eventTagMap[post.id]?.includes(selectedEventCat.toLowerCase()),
    );
  }, [allEvents, selectedEventCat, eventTagMap]);

  const categoryButtons = (
    selected: string,
    onSelect: (id: string) => void,
    counts: Record<string, number>,
  ) => (
    <div className="grid grid-cols-4 gap-2 mb-6 sm:grid-cols-8">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`p-3 rounded-xl border text-left transition-all ${
            selected === cat.id
              ? "bg-university-accent border-university-accent text-white"
              : "bg-white border-gray-200 hover:border-university-accent"
          }`}
        >
          <div
            className={`text-xs font-medium truncate ${selected === cat.id ? "text-white" : "text-gray-800"}`}
          >
            {cat.label}
          </div>
          <div
            className={`text-xs mt-0.5 ${selected === cat.id ? "text-white/70" : "text-gray-400"}`}
          >
            {counts[cat.id] ?? 0}
          </div>
        </button>
      ))}
    </div>
  );
  return (
    <>
      <div className="p-6 max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Explore</h1>
          <p className="text-sm text-gray-500 mt-1">
            Discover clubs and events happening across campus
          </p>
        </div>

        <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl w-fit">
          {(["clubs", "events"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${
                activeTab === tab
                  ? "bg-white text-university-accent border border-gray-200 shadow-sm"
                  : "text-gray-500"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "clubs" && (
          <>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
              Browse by category
            </p>
            {categoryButtons(
              selectedClubCat,
              setSelectedClubCat,
              categoryCounts,
            )}

            {selectedClubCat !== "all" && (
              <div className="flex gap-2 flex-wrap mb-4">
                <span className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-university-accent/10 text-university-accent border border-university-accent/20">
                  {CATEGORIES.find((c) => c.id === selectedClubCat)?.label}
                  <button
                    onClick={() => setSelectedClubCat("all")}
                    className="hover:opacity-70 text-sm leading-none"
                  >
                    ×
                  </button>
                </span>
              </div>
            )}

            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500">
                {filteredClubs.length} club
                {filteredClubs.length !== 1 ? "s" : ""} found
              </span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "name" | "members")
                }
                className="text-sm border border-gray-200 rounded-lg px-2 py-1 text-gray-600"
              >
                <option value="name">Sort: A-Z</option>
                <option value="members">Sort: Most members</option>
              </select>
            </div>

            {filteredClubs.length === 0 ? (
              <div className="text-center py-16 text-gray-400 text-sm">
                No clubs found in this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredClubs.map((club, i) => {
                  const avatar = AVATAR_COLORS[i % AVATAR_COLORS.length];
                  const tags = clubTagMap[club.id] ?? [];
                  return (
                    <div
                      key={club.id}
                      className="bg-white border border-gray-200 rounded-xl p-4 hover:border-university-accent transition-all cursor-pointer"
                      onClick={() => navigate(`/student/club/${club.id}`)}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center text-sm font-medium flex-shrink-0 ${avatar.bg} ${avatar.text}`}
                        >
                          {getInitials(club.name)}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {club.name}
                          </div>
                          <div className="text-xs text-gray-400">
                            Active club
                          </div>
                        </div>
                      </div>
                      {club.description && (
                        <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">
                          {club.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex gap-1 flex-wrap">
                          {tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 capitalize"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/student/club/${club.id}`);
                          }}
                          className="text-xs px-3 py-1 rounded-lg border border-university-accent text-university-accent hover:bg-university-accent hover:text-white transition-all"
                        >
                          View club
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {activeTab === "events" && (
          <>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
              Browse by category
            </p>
            {categoryButtons(
              selectedEventCat,
              setSelectedEventCat,
              eventCategoryCounts,
            )}

            {selectedEventCat !== "all" && (
              <div className="flex gap-2 flex-wrap mb-4">
                <span className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-university-accent/10 text-university-accent border border-university-accent/20">
                  {CATEGORIES.find((c) => c.id === selectedEventCat)?.label}
                  <button
                    onClick={() => setSelectedEventCat("all")}
                    className="hover:opacity-70 text-sm leading-none"
                  >
                    ×
                  </button>
                </span>
              </div>
            )}

            <span className="text-sm text-gray-500 block mb-4">
              {filteredEvents.length} event
              {filteredEvents.length !== 1 ? "s" : ""} found
            </span>

            {filteredEvents.length === 0 ? (
              <div className="text-center py-16 text-gray-400 text-sm">
                No upcoming events found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredEvents.map((event) => {
                  const tags = eventTagMap[event.id] ?? [];
                  return (
                    <div
                      key={event.id}
                      onClick={() => setSelectedPostId(event.id)}
                      className="bg-white border border-gray-200 rounded-xl p-4 hover:border-university-accent transition-all"
                    >
                      <div className="text-xs font-medium text-university-accent mb-1">
                        {new Date(event.eventDate!).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric" },
                        )}
                      </div>
                      <div className="text-sm font-medium text-gray-900 mb-1">
                        {event.title}
                      </div>
                      {event.eventStartAt && (
                        <div className="text-xs text-gray-400">
                          {new Date(event.eventStartAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      )}
                      {event.location && (
                        <div className="text-xs text-gray-400 mt-0.5">
                          {event.location}
                        </div>
                      )}
                      {tags.length > 0 && (
                        <div className="flex gap-1 flex-wrap mt-2">
                          {tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 capitalize"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        <PostModal
          postId={selectedPostId}
          onClose={() => setSelectedPostId(null)}
        />
      </div>
    </>
  );
}

export default Explore;
