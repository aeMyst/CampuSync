interface ClubDashboardProps {
  clubId: string
  clubName: string
}

export default function ClubDashboard({ clubId, clubName }: ClubDashboardProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
      </div>
    </div>
  )
}