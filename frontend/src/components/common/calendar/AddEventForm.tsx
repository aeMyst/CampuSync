import { useState } from "react";
import type {
  CalendarEvent,
  Tag,
} from "@/components/common/calendar/InteractiveCalendar";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ThemedDatePicker,
  ThemedTimePicker,
} from "@/components/ui/themed-date-picker";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";

const PRESET_COLORS = [
  "#000000",
  "#3B82F6",
  "#22C55E",
  "#EAB308",
  "#EF4444",
  "#A855F7",
  "#06B6D4",
  "#8B5CF6",
  "#EC4899",
  "#6B7280",
];

interface NewEventState {
  title: string;
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  desc: string;
  location: string;
  recurring: boolean;
  recurringType: "Daily" | "Weekly" | "Monthly";
  tags: Tag[];
  color: string;
}

type FormErrors = Partial<{
  title: string;
  date: string;
  endDate: string;
  startTime: string;
  endTime: string;
  desc: string;
  location: string;
  recurring: string;
  recurringType: string;
  tags: string;
  color: string;
}>;

interface AddEventFormProps {
  onSave: (event: CalendarEvent) => void;
  onCancel: () => void;
  initialEvent?: CalendarEvent;
}

export default function AddEventForm({
                                       onSave,
                                       onCancel,
                                       initialEvent,
                                     }: AddEventFormProps) {
  const [newEvent, setNewEvent] = useState<NewEventState>({
    title: initialEvent?.title ?? "",
    date: initialEvent?.start.toISOString().split("T")[0] ?? "",
    endDate: initialEvent?.end.toISOString().split("T")[0] ?? "",
    startTime: initialEvent?.start.toTimeString().slice(0, 5) ?? "",
    endTime: initialEvent?.end.toTimeString().slice(0, 5) ?? "",
    desc: initialEvent?.desc ?? "",
    location: initialEvent?.location ?? "",
    recurring: initialEvent?.recurring ?? false,
    recurringType: initialEvent?.recurringType ?? "Daily",
    tags: initialEvent?.tags ?? [],
    color: initialEvent?.color ?? "#EF6F6C",
  });

  const [tagName, setTagName] = useState("");
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [errors, setErrors] = useState<FormErrors>({});

  const set = (field: Partial<NewEventState>) =>
      setNewEvent((prev) => ({ ...prev, ...field }));

  const clearError = (field: keyof NewEventState) =>
      setErrors((prev) => ({ ...prev, [field]: undefined }));

  const handleAddTag = () => {
    if (!tagName.trim()) return;
    set({
      tags: [...newEvent.tags, { name: tagName.trim(), color: selectedColor }],
    });
    setTagName("");
  };

  const handleRemoveTag = (index: number) => {
    set({ tags: newEvent.tags.filter((_, i) => i !== index) });
  };

  const handleSave = () => {
    const newErrors: FormErrors = {};

    if (!newEvent.title.trim()) newErrors.title = "Event name is required";
    if (!newEvent.date) newErrors.date = "Start date is required";
    if (!newEvent.startTime) newErrors.startTime = "Start time is required";
    if (!newEvent.endTime) newErrors.endTime = "End time is required";
    if (
        newEvent.date &&
        newEvent.endDate &&
        newEvent.startTime &&
        newEvent.endTime
    ) {
      const start = new Date(`${newEvent.date}T${newEvent.startTime}`);
      const end = new Date(
          `${newEvent.endDate || newEvent.date}T${newEvent.endTime}`,
      );
      if (end <= start) newErrors.endTime = "End time must be after start time";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    const [year, month, day] = newEvent.date.split("-").map(Number);
    const [startHour, startMin] = newEvent.startTime.split(":").map(Number);
    const [endHour, endMin] = newEvent.endTime.split(":").map(Number);

    const endDateParts = newEvent.endDate
        ? newEvent.endDate.split("-").map(Number)
        : [year, month, day];

    onSave({
      id: initialEvent?.id ?? crypto.randomUUID(),
      title: newEvent.title,
      start: new Date(year, month - 1, day, startHour, startMin),
      end: new Date(
          endDateParts[0],
          endDateParts[1] - 1,
          endDateParts[2],
          endHour,
          endMin,
      ),
      desc: newEvent.desc,
      location: newEvent.location,
      tags: newEvent.tags,
      color: newEvent.tags[0]?.color ?? "#EF6F6C",
      recurring: newEvent.recurring,
      recurringType: newEvent.recurring ? newEvent.recurringType : undefined,
    });
  };

  return (
      <div className="bg-card rounded-xl border border-university-accent/20 p-6 shadow-sm space-y-4">
        {/* Event Name */}
        <div
            className={`group flex items-center gap-2 border-b-2 border-transparent hover:border-gray-200 focus-within:border-university-accent/50 transition-colors pb-1 ${errors.title ? "border-red-400" : ""}`}
        >
          <Pencil className="h-4 w-4 shrink-0 text-gray-300 group-focus-within:text-university-accent transition-colors" />
          <Input
              placeholder={initialEvent ? "Edit Event" : "Event Name"}
              value={newEvent.title}
              onChange={(e) => {
                set({ title: e.target.value });
                clearError("title");
              }}
              className="border-none px-0 text-2xl font-bold shadow-none placeholder:text-gray-300 focus-visible:ring-0"
          />
        </div>
        {errors.title && <p className="text-xs text-red-500">{errors.title}</p>}

        <div className="grid grid-cols-1 gap-y-3">
          {/* Starts */}
          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900">Starts</p>
            <div className="grid grid-cols-2 gap-1.5">
              <ThemedDatePicker
                  value={newEvent.date}
                  onChange={(v) => {
                    set({ date: v });
                    clearError("date");
                  }}
              />
              <ThemedTimePicker
                  value={newEvent.startTime}
                  onChange={(v) => {
                    set({ startTime: v });
                    clearError("startTime");
                  }}
              />
            </div>
            {(errors.date || errors.startTime) && (
                <p className="text-xs text-red-500">
                  {errors.date || errors.startTime}
                </p>
            )}
          </div>

          {/* Ends */}
          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900">Ends</p>
            <div className="grid grid-cols-2 gap-1.5">
              <ThemedDatePicker
                  value={newEvent.endDate || newEvent.date}
                  onChange={(v) => set({ endDate: v })}
              />
              <ThemedTimePicker
                  value={newEvent.endTime}
                  onChange={(v) => {
                    set({ endTime: v });
                    clearError("endTime");
                  }}
              />
            </div>
            {errors.endTime && (
                <p className="text-xs text-red-500">{errors.endTime}</p>
            )}
          </div>

          {/* Location */}
          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900">Location</p>
            <Input
                placeholder="N/A"
                value={newEvent.location}
                onChange={(e) => set({ location: e.target.value })}
                className="h-8 rounded-md border-gray-200 text-xs placeholder:text-gray-400 focus-visible:border-university-accent focus-visible:ring-university-accent/20"
            />
          </div>

          {/* Recurring */}
          <div className="space-y-1">
            <p className="text-sm font-semibold text-gray-900">Recurring</p>
            <div className="flex items-center gap-2 pt-1">
              <button
                  type="button"
                  onClick={() => set({ recurring: !newEvent.recurring })}
                  className={`relative h-7 w-12 overflow-hidden rounded-full transition-colors ${newEvent.recurring ? "bg-university-accent" : "bg-gray-300"}`}
              >
              <span
                  className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${newEvent.recurring ? "left-6" : "left-1"}`}
              />
              </button>
            </div>
            <div
                className={`flex min-h-8 rounded-md border bg-white p-0.5 transition-opacity ${newEvent.recurring ? "border-university-accent/40" : "border-gray-200 opacity-40 pointer-events-none"}`}
            >
              {(["Daily", "Weekly", "Monthly"] as const).map((option) => (
                  <button
                      key={option}
                      type="button"
                      onClick={() => set({ recurringType: option })}
                      className={`flex-1 rounded-sm px-2.5 py-1 text-xs font-medium transition-colors ${newEvent.recurringType === option && newEvent.recurring ? "bg-university-accent text-white" : "text-university-accent/80 hover:bg-university-accent/10"}`}
                  >
                    {option}
                  </button>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <Textarea
            placeholder="Description (optional)"
            value={newEvent.desc}
            onChange={(e) => set({ desc: e.target.value })}
            className="resize-none text-sm focus-visible:border-university-accent focus-visible:ring-university-accent/20"
        />

        {/* Tags */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Tags</label>

          {newEvent.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {newEvent.tags.map((tag, i) => (
                    <span
                        key={i}
                        className="flex items-center gap-1 px-2 py-1 rounded-full text-white text-xs"
                        style={{ backgroundColor: tag.color }}
                    >
                {tag.name}
                      <button
                          onClick={() => handleRemoveTag(i)}
                          className="hover:opacity-70"
                      >
                  ×
                </button>
              </span>
                ))}
              </div>
          )}

          <div className="border rounded-lg p-3 space-y-2 bg-red-50 border-university-accent">
            <input
                type="text"
                placeholder="Tag Name"
                value={tagName}
                onChange={(e) => setTagName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
                className="w-full border rounded px-2 py-1 text-sm bg-white"
            />
            <div className="flex items-center gap-2">
              <div
                  className="w-10 h-10 rounded-lg flex-shrink-0"
                  style={{ backgroundColor: selectedColor }}
              />
              <div className="flex flex-wrap gap-1">
                {PRESET_COLORS.map((color) => (
                    <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${
                            selectedColor === color
                                ? "border-gray-800 scale-110"
                                : "border-transparent"
                        }`}
                        style={{ backgroundColor: color }}
                    />
                ))}
              </div>
            </div>
            <button
                onClick={handleAddTag}
                className="w-full py-1.5 bg-university-accent text-white text-sm rounded-lg"
            >
              Add Tag
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t border-gray-100 pt-3 flex gap-2 justify-end">
          <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="border-gray-200 text-gray-600"
          >
            Cancel
          </Button>
          <Button
              type="button"
              onClick={handleSave}
              className="bg-university-accent text-white hover:bg-university-accent/90"
          >
            {initialEvent ? "Save Changes" : "Add Event"}
          </Button>
        </div>
      </div>
  );
}