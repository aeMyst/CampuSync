import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type ClubApprovalItem } from "@/types/su";

interface ClubApprovalCardsProps {
  clubs: ClubApprovalItem[];
  onOpenClub: (club: ClubApprovalItem) => void;
}

export default function ClubApprovalCards({
  clubs,
  onOpenClub,
}: ClubApprovalCardsProps) {
  return (
    <div className="space-y-4">
      <Card className="border-university-accent/15">
        <CardHeader>
          <CardTitle className="text-lg text-university-accent">Club Requests</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {clubs.length === 0 ? (
              <div className="rounded-md border border-dashed border-university-accent/30 p-6 text-center text-sm text-gray-500">
                No clubs found for this filter.
              </div>
            ) : (
              clubs.map((club) => (
                <div
                  key={club.id}
                  className="rounded-lg border border-university-accent/25 p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="text-lg font-semibold text-gray-900">{club.name}</p>
                    <p className="text-sm text-gray-500">{club.acronym}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    className="bg-university-accent text-white hover:bg-university-accent/90"
                    onClick={() => onOpenClub(club)}
                  >
                    Review
                  </Button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}