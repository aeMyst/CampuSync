type ExploreTabSwitcherProps = {
  activeTab: "clubs" | "events";
  clubCount: number;
  eventCount: number;
  onTabChange: (tab: "clubs" | "events") => void;
};

export function ExploreTabSwitcher({
  activeTab,
  clubCount,
  eventCount,
  onTabChange,
}: ExploreTabSwitcherProps) {
  const tabs = [
    { id: "clubs" as const, label: "Clubs", count: clubCount },
    { id: "events" as const, label: "Events", count: eventCount },
  ];

  return (
    <div className="flex w-full rounded-xl overflow-hidden border border-gray-200">
      {tabs.map((tab, i) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onTabChange(tab.id)}
          className={`
            flex-1 px-6 py-3.5 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-2
            ${activeTab === tab.id
              ? "bg-university-accent text-white shadow-inner"
              : "bg-white text-gray-500 hover:bg-university-accent/5 hover:text-university-accent"
            }
            ${i < tabs.length - 1 ? "border-r border-university-accent/30" : ""}
          `}
        >
          {tab.label}
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
            activeTab === tab.id
              ? "bg-white/20 text-white"
              : "bg-gray-100 text-gray-400"
          }`}>
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  );
}