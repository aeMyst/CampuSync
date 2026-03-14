import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type ExploreClub = {
  id: string;
  name: string;
  description?: string;
  categoryId?: string;
};

export type ExploreClubGridProps = {
  clubs?: ExploreClub[];
  filter?: string;
  emptyMessage?: string;
  onSelect?: (id: string) => void;
};

export function ExploreClubGrid({ clubs = [], filter, emptyMessage = "No clubs found.", onSelect }: ExploreClubGridProps) {
  const base = clubs;
  const displayClubs = filter?.trim()
    ? base.filter((club) => club.name.toLowerCase().includes(filter.trim().toLowerCase()))
    : base;

  return (
    <section className="mb-8">
      <h2 className="mb-4 text-lg font-semibold">Clubs</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayClubs.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </CardContent>
          </Card>
        ) : (
          displayClubs.map((club) => (
            <Card
              key={club.id}
              onClick={() => onSelect?.(club.id)}
              className="cursor-pointer transition hover:shadow-md"
            >
              <CardHeader>
                <CardTitle>{club.name}</CardTitle>
              </CardHeader>
              {club.description ? (
                <CardContent>
                  <p className="text-sm text-muted-foreground">{club.description}</p>
                </CardContent>
              ) : null}
            </Card>
          ))
        )}
      </div>
    </section>
  );
}
