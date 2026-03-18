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

interface TimeParts {
  hour: number
  minute: number
}

interface ThemedTimePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

const toTimeParts = (value: string): TimeParts => {
  if (!value) {
    const now = new Date()
    return { hour: now.getHours(), minute: now.getMinutes() }
  }
  const [hourText = "", minuteText = ""] = value.split(":")
  const hour = Number(hourText)
  const minute = Number(minuteText)
  if (Number.isNaN(hour) || Number.isNaN(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    const now = new Date()
    return { hour: now.getHours(), minute: now.getMinutes() }
  }
  return { hour, minute }
}

const toTimeString = ({ hour, minute }: TimeParts) =>
  `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`

const toTimeDisplayString = ({ hour, minute }: TimeParts) => {
  const period = hour >= 12 ? "PM" : "AM"
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${String(minute).padStart(2, "0")} ${period}`
}

export function ThemedDatePicker({
  value,
  onChange,
  placeholder = "Select date",
  className = "",
}: ThemedDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [parts, setParts] = useState<DateParts>(() => toParts(value))
  const rootRef = useRef<HTMLDivElement>(null)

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
    return [year - 1, year, year + 1, year + 2, year + 3, year + 4]
  }, [])

  const updateParts = (changes: Partial<DateParts>) => {
    setParts((previous) => {
      const merged = { ...previous, ...changes }
      const clampedDay = Math.min(merged.day, getDaysInMonth(merged.year, merged.month))
      const next = { ...merged, day: clampedDay }
      onChange(toDateString(next))
      return next
    })
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-8 w-full items-center justify-between rounded-md border border-gray-200 px-2 text-xs text-gray-700 hover:border-university-accent/50"
      >
        <span>{value ? toDisplayString(parts) : placeholder}</span>
        <CalendarDays className="h-3.5 w-3.5 text-university-accent" />
      </button>

      {isOpen && (
        <div className="absolute z-30 mt-1 w-full min-w-[220px] rounded-lg border border-university-accent/30 bg-white p-2 shadow-md">
          <div className="grid grid-cols-3 gap-1.5">
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-xs text-university-accent"
              value={parts.month}
              onChange={(event) => updateParts({ month: Number(event.target.value) })}
            >
              {MONTH_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-xs text-university-accent"
              value={parts.day}
              onChange={(event) => updateParts({ day: Number(event.target.value) })}
            >
              {Array.from({ length: getDaysInMonth(parts.year, parts.month) }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-xs text-university-accent"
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

export function ThemedTimePicker({
  value,
  onChange,
  placeholder = "Select time",
  className = "",
}: ThemedTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [parts, setParts] = useState<TimeParts>(() => toTimeParts(value))
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => setParts(toTimeParts(value)), [value])

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    document.addEventListener("mousedown", handleOutsideClick)
    return () => document.removeEventListener("mousedown", handleOutsideClick)
  }, [])

  const updateParts = (changes: Partial<TimeParts>) => {
    setParts((previous) => {
      const next = { ...previous, ...changes }
      onChange(toTimeString(next))
      return next
    })
  }

  const period = parts.hour >= 12 ? "PM" : "AM"
  const hour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-8 w-full items-center justify-between rounded-md border border-gray-200 px-2 text-xs text-gray-700 hover:border-university-accent/50"
      >
        <span>{value ? toTimeDisplayString(parts) : placeholder}</span>
        <Clock3 className="h-3.5 w-3.5 text-university-accent" />
      </button>

      {isOpen && (
        <div className="absolute z-30 mt-1 w-full min-w-[220px] rounded-lg border border-university-accent/30 bg-white p-2 shadow-md">
          <div className="grid grid-cols-3 gap-1.5">
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-xs text-university-accent"
              value={hour12}
              onChange={(event) => {
                const nextHour12 = Number(event.target.value)
                const nextHour = period === "PM"
                  ? (nextHour12 === 12 ? 12 : nextHour12 + 12)
                  : (nextHour12 === 12 ? 0 : nextHour12)
                updateParts({ hour: nextHour })
              }}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => (
                <option key={hour} value={hour}>{hour}</option>
              ))}
            </select>
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-xs text-university-accent"
              value={parts.minute}
              onChange={(event) => updateParts({ minute: Number(event.target.value) })}
            >
              {Array.from({ length: 60 }, (_, i) => i).map((minute) => (
                <option key={minute} value={minute}>{String(minute).padStart(2, "0")}</option>
              ))}
            </select>
            <select
              className="h-8 rounded-md border border-university-accent/30 px-1.5 text-xs text-university-accent"
              value={period}
              onChange={(event) => {
                const nextPeriod = event.target.value as "AM" | "PM"
                const baseHour12 = parts.hour % 12 === 0 ? 12 : parts.hour % 12
                const nextHour = nextPeriod === "PM"
                  ? (baseHour12 === 12 ? 12 : baseHour12 + 12)
                  : (baseHour12 === 12 ? 0 : baseHour12)
                updateParts({ hour: nextHour })
              }}
            >
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>
        </div>
      )}
    </div>
  )
}