import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"

interface ExecutiveSearchBarProps {
  value: string
  onChange: (value: string) => void
}

export function ExecutiveSearchBar({ value, onChange }: ExecutiveSearchBarProps) {
  return (
    <div className="relative max-w-sm w-full">
      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
      <Input
        type="text"
        value={value}
        placeholder="Search club executives"
        className="pl-9"
        aria-label="Search club executives"
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
