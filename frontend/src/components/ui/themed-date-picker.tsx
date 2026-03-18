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