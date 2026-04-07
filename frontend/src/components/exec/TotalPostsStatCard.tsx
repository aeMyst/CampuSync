import ExecStatCard from "@/components/exec/ExecStatCard"
import { FileText } from "lucide-react"

interface TotalPostsStatCardProps {
  value: number
}

export default function TotalPostsStatCard({ value }: TotalPostsStatCardProps) {
  return (
    <ExecStatCard icon={FileText} label="Total Posts" value={value} variant="outlined" />
  )
}
