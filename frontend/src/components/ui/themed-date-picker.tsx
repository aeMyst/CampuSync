import { CalendarDays, Clock3 } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

interface DateParts {
  year: number
  month: number
  day: number
}

interface ThemedDatePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  minDate?: string
}

const MONTH_OPTIONS = [
  { value: 1, label: "Jan" }, { value: 2, label: "Feb" }, { value: 3, label: "Mar" },
  { value: 4, label: "Apr" }, { value: 5, label: "May" }, { value: 6, label: "Jun" },
  { value: 7, label: "Jul" }, { value: 8, label: "Aug" }, { value: 9, label: "Sep" },
  { value: 10, label: "Oct" }, { value: 11, label: "Nov" }, { value: 12, label: "Dec" },
]

const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate()

const toParts = (value: string): DateParts => {
  const parsed = value ? new Date(`${value}T00:00:00`) : new Date()
  const date = Number.isNaN(parsed.getTime()) ? new Date() : parsed
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() }
}

const toDateString = ({ year, month, day }: DateParts) =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`

const toDisplayString = ({ year, month, day }: DateParts) => {
  const monthLabel = MONTH_OPTIONS.find((option) => option.value === month)?.label ?? ""
  return `${monthLabel} ${day}, ${year}`
}

export function ThemedDatePicker({
  value,
  onChange,
  placeholder = "Select date",
  className = "",
  minDate,
}: ThemedDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [parts, setParts] = useState<DateParts>(() => toParts(value))
  const rootRef = useRef<HTMLDivElement>(null)
  const minParts = useMemo(() => minDate ? toParts(minDate) : null, [minDate])

  useEffect(() => setParts(toParts(value)), [value])

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    document.addEventListener("mousedown", handleOutsideClick)
    return () => document.removeEventListener("mousedown", handleOutsideClick)
  }, [])

  const yearOptions = useMemo(() => {
    const year = new Date().getFullYear()
    const minYear = minParts?.year ?? year - 1
    return [year - 1, year, year + 1, year + 2, year + 3, year + 4].filter((y) => y >= minYear)
  }, [minParts])

  const updateParts = (changes: Partial<DateParts>) => {
    setParts((previous) => {
      const merged = { ...previous, ...changes }
      const clampedDay = Math.min(merged.day, getDaysInMonth(merged.year, merged.month))
      const next = { ...merged, day: clampedDay }
      onChange(toDateString(next))
      return next
    })
  }

  const handleToggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev
      // If opening with no committed value, immediately seed the parent with
      // the defaulted-to-today parts so the selects are already in sync.
      if (next && !value) onChange(toDateString(parts))
      return next
    })
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={handleToggleOpen}
        className={`flex h-9 w-full items-center justify-between rounded-md border px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] hover:border-university-accent/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 ${
          isOpen ? "border-university-accent ring-[3px] ring-university-accent/20" : ""
        } ${
          value ? "border-border text-foreground" : "border-border text-muted-foreground"
        }`}
      >
        <span>{value ? toDisplayString(parts) : placeholder}</span>
        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-university-accent" />
      </button>

      {isOpen && (
        <div className="absolute z-30 mt-1 w-full min-w-[220px] rounded-lg border border-university-accent/30 bg-card p-2 shadow-lg">
          <div className="grid grid-cols-3 gap-1.5">
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-sm text-foreground"
              value={parts.month}
              onChange={(event) => updateParts({ month: Number(event.target.value) })}
            >
              {MONTH_OPTIONS.map((option) => {
                const disabled = minParts !== null && parts.year === minParts.year && option.value < minParts.month
                return <option key={option.value} value={option.value} disabled={disabled}>{option.label}</option>
              })}
            </select>
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-sm text-foreground"
              value={parts.day}
              onChange={(event) => updateParts({ day: Number(event.target.value) })}
            >
              {Array.from({ length: getDaysInMonth(parts.year, parts.month) }, (_, i) => i + 1).map((day) => {
                const disabled = minParts !== null && parts.year === minParts.year && parts.month === minParts.month && day < minParts.day
                return <option key={day} value={day} disabled={disabled}>{day}</option>
              })}
            </select>
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-sm text-foreground"
              value={parts.year}
              onChange={(event) => updateParts({ year: Number(event.target.value) })}
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  )
}

interface ThemedTimePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

// 48 half-hour slots across 24 hours (12:00 AM … 11:30 PM)
const TIME_SLOTS: { value: string; display: string }[] = Array.from({ length: 48 }, (_, i) => {
  const hour = Math.floor(i / 2)
  const minute = i % 2 === 0 ? 0 : 30
  const period = hour >= 12 ? "PM" : "AM"
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return {
    value: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
    display: `${hour12}:${String(minute).padStart(2, "0")} ${period}`,
  }
})

// Snap an arbitrary HH:MM string to the nearest 30-min boundary
const snapToHalfHour = (raw: string): string => {
  if (!raw) return ""
  const [hourText = "", minuteText = ""] = raw.split(":")
  const hour = Number(hourText)
  const minute = Number(minuteText)
  if (Number.isNaN(hour) || Number.isNaN(minute)) return ""
  if (minute < 15) return `${String(hour).padStart(2, "0")}:00`
  if (minute < 45) return `${String(hour).padStart(2, "0")}:30`
  const nextHour = (hour + 1) % 24
  return `${String(nextHour).padStart(2, "0")}:00`
}

export function ThemedTimePicker({
  value,
  onChange,
  placeholder = "Select time",
  className = "",
}: ThemedTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<HTMLButtonElement>(null)

  const snapped = snapToHalfHour(value)
  const displayValue = TIME_SLOTS.find((s) => s.value === snapped)?.display ?? placeholder

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    document.addEventListener("mousedown", handleOutsideClick)
    return () => document.removeEventListener("mousedown", handleOutsideClick)
  }, [])

  // Scroll selected slot into view when dropdown opens
  useEffect(() => {
    if (isOpen && selectedRef.current) {
      selectedRef.current.scrollIntoView({ block: "nearest" })
    }
  }, [isOpen])

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className={`flex h-9 w-full items-center justify-between rounded-md border px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] hover:border-university-accent/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 ${
          isOpen ? "border-university-accent ring-[3px] ring-university-accent/20" : ""
        } ${
          snapped ? "border-border text-foreground" : "border-border text-muted-foreground"
        }`}
      >
        <span>{displayValue}</span>
        <Clock3 className="h-3.5 w-3.5 shrink-0 text-university-accent" />
      </button>

      {isOpen && (
        <div className="absolute z-30 mt-1 max-h-52 w-full min-w-[110px] overflow-y-auto rounded-lg border border-university-accent/30 bg-card py-1 shadow-lg">
          {TIME_SLOTS.map((slot) => {
            const isSelected = slot.value === snapped
            return (
              <button
                key={slot.value}
                ref={isSelected ? selectedRef : undefined}
                type="button"
                onClick={() => {
                  onChange(slot.value)
                  setIsOpen(false)
                }}
                className={`w-full px-3 py-1.5 text-left text-xs transition-colors ${
                  isSelected
                    ? "bg-university-accent font-medium text-white"
                    : "text-foreground hover:bg-university-accent/10"
                }`}
              >
                {slot.display}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}