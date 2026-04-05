import { useFeed } from "@/hooks/post/useFeed";
import FeedCard from "@/components/common/post/FeedCard";

function Following() {
  const { data: posts = [], isLoading, isError } = useFeed();

  return (
    <div className="mx-auto w-full max-w-xl p-4 sm:p-6 space-y-0">
      <title>CampuSync</title>

      {isLoading && (
        <div className="space-y-0">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white border-b border-gray-100 animate-pulse">
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-full bg-gray-200" />
                <div className="space-y-1.5">
                  <div className="h-3 w-28 bg-gray-200 rounded" />
                  <div className="h-2 w-16 bg-gray-200 rounded" />
                </div>
              </div>
              <div className="w-full aspect-square bg-gray-200" />
              <div className="px-4 py-3 space-y-2">
                <div className="h-3 w-full bg-gray-200 rounded" />
                <div className="h-3 w-3/4 bg-gray-200 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {isError && (
        <p className="text-sm text-red-400 text-center py-8">Failed to load feed. Please refresh.</p>
      )}

      {!isLoading && !isError && posts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400 gap-3">
          <span className="text-5xl">📭</span>
          <p className="text-sm font-medium">Nothing here yet.</p>
          <p className="text-xs text-center">Join some clubs to see their posts here.</p>
        </div>
      )}

      {!isLoading && posts.map((post) => (
        <FeedCard key={post.id} post={post} />
      ))}
    </div>
  );
}

export default Following;