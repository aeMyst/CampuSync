import React, { useState } from "react";
import { ExploreHeader } from "../../components/common/explore/ExploreHeader";
import { ExploreFilter } from "../../components/common/explore/ExploreFilter";
import { ExploreCategoryGrid } from "../../components/common/explore/ExploreCategoryGrid";
import { ExploreClubGrid } from "../../components/common/explore/ExploreClubGrid";
import { ExploreEventGrid } from "../../components/common/explore/ExploreEventGrid";

function Explore() {
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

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
          <ExploreCategoryGrid />
          <ExploreClubGrid filter={appliedSearch} />
          <ExploreEventGrid filter={appliedSearch} />
        </div>
      </ExploreHeader>
    </div>
  );
}

export default Explore;
