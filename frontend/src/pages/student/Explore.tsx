import { ExploreHeader } from "../../components/common/explore/ExploreHeader";
import { ExploreFilter } from "../../components/common/explore/ExploreFilter";
import { ExploreCategoryGrid } from "../../components/common/explore/ExploreCategoryGrid";
import { ExploreClubGrid } from "../../components/common/explore/ExploreClubGrid";
import { ExploreEventGrid } from "../../components/common/explore/ExploreEventGrid";

function Explore() {
  return (
    <div className="p-4">
      <ExploreHeader />

      <ExploreFilter />

      <ExploreCategoryGrid />

      <ExploreClubGrid />

      <ExploreEventGrid />
    </div>
  );
}

export default Explore;
