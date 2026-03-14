import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type ExploreClub = {
  id: string;
  name: string;
  description?: string;
};

export type ExploreClubGridProps = {
  clubs?: ExploreClub[];
  filter?: string;
  onSelect?: (id: string) => void;
};

const defaultClubs: ExploreClub[] = [
  { id: "c1", name: "Club 1", description: "Club description." },
  { id: "c2", name: "Club 2", description: "Club description." },
  { id: "c3", name: "Club 3", description: "Club description." },
  { id: "c4", name: "Club 4", description: "Club description." },
];

export function ExploreClubGrid({ clubs, filter, onSelect }: ExploreClubGridProps) {
  const base = clubs ?? defaultClubs;
  const displayClubs = filter?.trim()
    ? base.filter((club) => club.name.toLowerCase().includes(filter.trim().toLowerCase()))
    : base;

  return (
    <section className="mb-8">
      <h2 className="mb-4 text-lg font-semibold">Clubs</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {displayClubs.map((club) => (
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
        ))}
      </div>
    </section>
  );
}
