import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemedDatePicker, ThemedTimePicker } from "@/components/ui/themed-date-picker";
import { X } from "lucide-react";
import { type AnnouncementDraftInput, type AnnouncementItem } from "@/types/su";

type TimePeriod = "AM" | "PM";

interface DateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  period: TimePeriod;
}

const MONTH_OPTIONS = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
];

const MINUTE_OPTIONS = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

const getDaysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();

const toParts = (value: string): DateTimeParts => {
  const parsed = value ? new Date(value) : new Date();
  const date = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const twentyFourHour = date.getHours();
  const period: TimePeriod = twentyFourHour >= 12 ? "PM" : "AM";
  const hour = twentyFourHour % 12 || 12;

  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour,
    minute: date.getMinutes(),
    period,
  };
};

const toDateTimeString = (parts: DateTimeParts) => {
  const hour24 = parts.period === "PM" ? (parts.hour % 12) + 12 : parts.hour % 12;
  const paddedMonth = String(parts.month).padStart(2, "0");
  const paddedDay = String(parts.day).padStart(2, "0");
  const paddedHour = String(hour24).padStart(2, "0");
  const paddedMinute = String(parts.minute).padStart(2, "0");
  return `${parts.year}-${paddedMonth}-${paddedDay}T${paddedHour}:${paddedMinute}`;
};

const toDisplayString = (parts: DateTimeParts) => {
  const monthLabel = MONTH_OPTIONS.find((option) => option.value === parts.month)?.label ?? "";
  const minute = String(parts.minute).padStart(2, "0");
  return `${monthLabel} ${parts.day}, ${parts.year} ${parts.hour}:${minute} ${parts.period}`;
};

interface AnnouncementFormProps {
  announcement: AnnouncementItem | null;
  onPost: (payload: AnnouncementDraftInput) => void;
  onClose: () => void;
}

export default function AnnouncementForm({
  announcement,
  onPost,
  onClose,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState(announcement?.title ?? "");
  const [description, setDescription] = useState(announcement?.description ?? "");
  const [announceAt, setAnnounceAt] = useState(announcement?.announceAt ?? "");
  const [dateTimeParts, setDateTimeParts] = useState<DateTimeParts>(() =>
    toParts(announcement?.announceAt ?? "")
  );
  const [isDateTimeOpen, setIsDateTimeOpen] = useState(false);
  const [links, setLinks] = useState<string[]>(announcement?.links ?? []);
  const [linkInput, setLinkInput] = useState("");

  useEffect(() => {
    setTitle(announcement?.title ?? "");
    setDescription(announcement?.description ?? "");
    setAnnounceAt(announcement?.announceAt ?? "");
    setDateTimeParts(toParts(announcement?.announceAt ?? ""));
    setIsDateTimeOpen(false);
    setLinks(announcement?.links ?? []);
    setLinkInput("");
  }, [announcement]);

  const updateDateTime = (changes: Partial<DateTimeParts>) => {
    setDateTimeParts((previous) => {
      const merged = { ...previous, ...changes };
      const maxDay = getDaysInMonth(merged.year, merged.month);
      const next = { ...merged, day: Math.min(merged.day, maxDay) };
      setAnnounceAt(toDateTimeString(next));
      return next;
    });
  };

  const addLink = () => {
    if (!linkInput.trim()) return;
    setLinks((prev) => [...prev, linkInput.trim()]);
    setLinkInput("");
  };

  const removeLink = (index: number) => {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const payload: AnnouncementDraftInput = {
    id: announcement?.id,
    title,
    description,
    announceAt,
    links,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-3xl border-university-accent"
        onClick={(event) => event.stopPropagation()}
      >
        <CardHeader className="relative">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4 h-10 w-10 text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
            onClick={onClose}
            aria-label="Close form"
          >
            <X className="h-6 w-6" />
          </Button>
          <CardTitle className="text-3xl text-center text-university-accent">
            Student Union Announcement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label className="text-university-accent">Title</Label>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Announcement title"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-university-accent">Description</Label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={5}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-university-accent">Announcement Time</Label>
            <div className="relative">
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={toDisplayString(dateTimeParts)}
                  onClick={() => setIsDateTimeOpen((open) => !open)}
                  className="border-university-accent/40 text-university-accent focus-visible:border-university-accent focus-visible:ring-university-accent/30 cursor-pointer"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="border-university-accent text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
                  onClick={() => setIsDateTimeOpen((open) => !open)}
                  aria-label="Select announcement date and time"
                >
                  <CalendarDays className="h-4 w-4" />
                </Button>
              </div>

              {isDateTimeOpen && (
                <div className="absolute z-20 mt-2 w-full rounded-lg border border-university-accent/30 bg-white p-3 shadow-md space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      className="h-9 rounded-md border border-university-accent/40 bg-white px-2 text-sm text-university-accent focus:outline-none focus:ring-2 focus:ring-university-accent/30"
                      value={dateTimeParts.month}
                      onChange={(event) => updateDateTime({ month: Number(event.target.value) })}
                    >
                      {MONTH_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>

                    <select
                      className="h-9 rounded-md border border-university-accent/40 bg-white px-2 text-sm text-university-accent focus:outline-none focus:ring-2 focus:ring-university-accent/30"
                      value={dateTimeParts.day}
                      onChange={(event) => updateDateTime({ day: Number(event.target.value) })}
                    >
                      {Array.from({ length: getDaysInMonth(dateTimeParts.year, dateTimeParts.month) }, (_, index) => index + 1).map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>

                    <select
                      className="h-9 rounded-md border border-university-accent/40 bg-white px-2 text-sm text-university-accent focus:outline-none focus:ring-2 focus:ring-university-accent/30"
                      value={dateTimeParts.year}
                      onChange={(event) => updateDateTime({ year: Number(event.target.value) })}
                    >
                      {[2025, 2026, 2027, 2028, 2029, 2030].map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <select
                      className="h-9 rounded-md border border-university-accent/40 bg-white px-2 text-sm text-university-accent focus:outline-none focus:ring-2 focus:ring-university-accent/30"
                      value={dateTimeParts.hour}
                      onChange={(event) => updateDateTime({ hour: Number(event.target.value) })}
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((hour) => (
                        <option key={hour} value={hour}>
                          {hour}
                        </option>
                      ))}
                    </select>

                    <select
                      className="h-9 rounded-md border border-university-accent/40 bg-white px-2 text-sm text-university-accent focus:outline-none focus:ring-2 focus:ring-university-accent/30"
                      value={String(dateTimeParts.minute).padStart(2, "0")}
                      onChange={(event) => updateDateTime({ minute: Number(event.target.value) })}
                    >
                      {MINUTE_OPTIONS.map((minute) => (
                        <option key={minute} value={minute}>
                          {minute}
                        </option>
                      ))}
                    </select>

                    <select
                      className="h-9 rounded-md border border-university-accent/40 bg-white px-2 text-sm text-university-accent focus:outline-none focus:ring-2 focus:ring-university-accent/30"
                      value={dateTimeParts.period}
                      onChange={(event) => updateDateTime({ period: event.target.value as TimePeriod })}
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="border-university-accent text-university-accent"
                      onClick={() => setIsDateTimeOpen(false)}
                    >
                      Done
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Links</Label>
            <div className="flex flex-wrap gap-2">
              {links.map((link, index) => (
                <div
                  key={`${link}-${index}`}
                  className="inline-flex items-center gap-2 rounded-md border border-university-accent/40 px-3 py-1.5 text-sm text-university-accent"
                >
                  <span className="max-w-56 truncate">{link}</span>
                  <button
                    type="button"
                    aria-label={`Remove link ${index + 1}`}
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
                    onClick={() => removeLink(index)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={linkInput}
                onChange={(event) => setLinkInput(event.target.value)}
                placeholder="https://..."
              />
              <Button
                type="button"
                className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                onClick={addLink}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-university-accent text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
              onClick={() => {
                onPost(payload);
                onClose();
              }}
            >
              Post Announcement
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}