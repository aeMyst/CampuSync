import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";

import { useClubs } from "@/hooks/club/useClubs";
import { getPosts } from "@/api/post/postApi";
import { PostOwnerType, PostStatus } from "@/types/post";

// const sampleCategories = [
//   {
//     id: "stem",
//     title: "STEM",
//     colorClass: "from-[var(--color-mint)] to-[var(--color-forest)]",
//   },
//   {
//     id: "arts",
//     title: "Arts",
//     colorClass: "from-[var(--color-light-coral)] to-[var(--color-coral)]",
//   },
//   {
//     id: "sports",
//     title: "Sports",
//     colorClass: "from-[var(--color-sand)] to-[var(--color-amber)]",
//   },
//   {
//     id: "tech",
//     title: "Tech",
//     colorClass: "from-[var(--color-coral)] to-[var(--color-sand)]",
//   },
//   {
//     id: "culture",
//     title: "Culture",
//     colorClass: "from-[var(--color-forest)] to-[var(--color-mint)]",
//   },
//   {
//     id: "community",
//     title: "Community",
//     colorClass: "from-[var(--color-amber)] to-[var(--color-coral)]",
//   },
//   {
//     id: "hobby",
//     title: "Social & Hobby",
//     colorClass: "from-[var(--color-mint)] to-[var(--color-sand)]",
//   },
//   {
//     id: "all",
//     title: "All Clubs",
//     colorClass: "from-[var(--color-forest)] to-[var(--color-mint)]",
//   },
// ];

const CATEGORIES = [
  { id: "all", label: "All Clubs" },
  { id: "stem", label: "STEM" },
  { id: "arts", label: "Arts" },
  { id: "sports", label: "Sports" },
  { id: "gaming", label: "Gaming" },
  { id: "social", label: "Social" },
  { id: "culture", label: "Culture" },
  { id: "volunteer", label: "Volunteer" },
];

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
  const [search, setSearch] = useState("");
  // const [appliedSearch, setAppliedSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    "all",
  );
  const [sortBy, setSortBy] = useState<"name" | "members">("name");
  const [activeTab, setActiveTab] = useState<"clubs" | "events">("clubs");

  const { data: allClubs = [] } = useClubs({ status: "APPROVED" });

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

  // const exploreClubs = useMemo(
  //   () => allClubs.map((c) => ({ id: c.id, name: c.name, description: c.description ?? undefined })),
  //   [allClubs],
  // );

  // const exploreEvents = useMemo(() => {
  //   const now = new Date();
  //   return clubPostQueries
  //     .flatMap((q) => q.data ?? [])
  //     .filter((post) => post.eventDate != null && new Date(post.eventDate) > now)
  //     .sort((a, b) => new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime())
  //     .map((post) => ({
  //       id: post.id,
  //       title: post.title,
  //       date: new Date(post.eventDate!).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
  //     }));
  // }, [clubPostQueries]);

  const upcomingEvents = useMemo(() => {
    const now = new Date();
    return clubPostQueries
      .flatMap((q) => q.data ?? [])
      .filter(
        (post) => post.eventDate != null && new Date(post.eventDate) > now,
      )
      .sort(
        (a, b) =>
          new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime(),
      )
      .map((post) => ({
        id: post.id,
        title: post.title,
        date: new Date(post.eventDate!).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      }));
  }, [clubPostQueries]);

  const filteredClubs = useMemo(() => {
    let result = [...allClubs];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.description ?? "").toLowerCase().includes(q),
      );
    }
    if (sortBy === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [allClubs, search, sortBy]);

  return (
    <>
      <div className="p-6 max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-gray-900">Explore</h1>
          <p className="text-sm text-gray-500 mt-1">
            Discover clubs and events happening across campus
          </p>
          <div className="flex gap-2 mt-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search clubs, events, or keywords..."
              className="flex-1 h-10 px-4 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-university-accent"
            />
            <button className="h-10 px-5 rounded-xl bg-university-accent text-white text-sm font-medium">
              Search
            </button>
          </div>
        </div>

        {/* Tabs */}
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
            {/* Categories */}
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
              Browse by category
            </p>
            <div className="grid grid-cols-4 gap-2 mb-6 sm:grid-cols-8">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedCategoryId === cat.id
                      ? "bg-university-accent border-university-accent text-white"
                      : "bg-white border-gray-200 hover:border-university-accent"
                  }`}
                >
                  <div
                    className={`text-xs font-medium truncate ${selectedCategoryId === cat.id ? "text-white" : "text-gray-800"}`}
                  >
                    {cat.label}
                  </div>
                  <div
                    className={`text-xs mt-0.5 ${selectedCategoryId === cat.id ? "text-white/70" : "text-gray-400"}`}
                  >
                    {cat.id === "all" ? `${allClubs.length} clubs` : "0 clubs"}
                  </div>
                </button>
              ))}
            </div>

            {/* Active filters */}
            {(selectedCategoryId !== "all" || search) && (
              <div className="flex gap-2 flex-wrap mb-4">
                {selectedCategoryId !== "all" && (
                  <span className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-university-accent/10 text-university-accent border border-university-accent/20">
                    {CATEGORIES.find((c) => c.id === selectedCategoryId)?.label}
                    <button
                      onClick={() => setSelectedCategoryId("all")}
                      className="hover:opacity-70 text-sm leading-none"
                    >
                      ×
                    </button>
                  </span>
                )}
                {search && (
                  <span className="flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-university-accent/10 text-university-accent border border-university-accent/20">
                    "{search}"
                    <button
                      onClick={() => setSearch("")}
                      className="hover:opacity-70 text-sm leading-none"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Results header */}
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

            {/* Clubs grid */}
            {filteredClubs.length === 0 ? (
              <div className="text-center py-16 text-gray-400 text-sm">
                No clubs match your search. Try a different keyword or category.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredClubs.map((club, i) => {
                  const avatar = AVATAR_COLORS[i % AVATAR_COLORS.length];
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
                        <span className="text-xs px-2 py-1 rounded-full font-medium bg-gray-100 text-gray-600">
                          Club
                        </span>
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
            {upcomingEvents.length === 0 ? (
              <div className="text-center py-16 text-gray-400 text-sm">
                No upcoming events found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {upcomingEvents.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white border border-gray-200 rounded-xl p-4 hover:border-university-accent transition-all"
                  >
                    <div className="text-xs font-medium text-university-accent mb-1">
                      {event.date}
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {event.title}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default Explore;
