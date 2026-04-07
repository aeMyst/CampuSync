import ExecStatCard from "@/components/exec/ExecStatCard"
import { Users } from "lucide-react"

interface MembersStatCardProps {
  value: number
}

export default function MembersStatCard({ value }: MembersStatCardProps) {
  return (
    <ExecStatCard icon={Users} label="Members" value={value} variant="filled" />
  )
}
