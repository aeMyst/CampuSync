import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface CreateClubPostProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	clubName: string
	clubImageUrl?: string
}