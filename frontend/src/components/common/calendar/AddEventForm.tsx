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
import { Pencil, X } from "lucide-react";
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
    location: "",
    recurring: false,
    recurringType: "Daily",
    tags: initialEvent?.tags ?? [],
    color: initialEvent?.color ?? "#EF6F6C",
  });

  const [tagName, setTagName] = useState("");
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [errors, setErrors] = useState<
    Partial<Record<keyof NewEventState, string>>
  >({});

  const set = (field: Partial<NewEventState>) =>
    setNewEvent((prev) => ({ ...prev, ...field }));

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
    const newErrors: Partial<Record<keyof NewEventState, string>> = {};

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
      tags: newEvent.tags,
      color: newEvent.tags[0]?.color ?? "#EF6F6C",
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

      {/* Location */}
      <Input
        type="text"
        placeholder="N/A"
        value={newEvent.location}
        onChange={(e) => set({ location: e.target.value })}
        className="focus-visible:border-university-accent focus-visible:ring-university-accent/20"
      />

      {/* Starts */}
      <Input
        type="date"
        value={newEvent.date}
        onChange={(e) => {
          set({ date: e.target.value });
          setErrors((prev) => ({ ...prev, date: undefined }));
        }}
        className={`focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${
          errors.date ? "border-red-400" : ""
        }`}
      />

      <Input
        type="time"
        value={newEvent.startTime}
        onChange={(e) => {
          set({ startTime: e.target.value });
          setErrors((prev) => ({ ...prev, startTime: undefined }));
        }}
        className={`focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${
          errors.startTime ? "border-red-400" : ""
        }`}
      />

      {/* Ends */}

      <Input
        type="date"
        value={newEvent.endDate}
        onChange={(e) => {
          set({ endDate: e.target.value });
          setErrors((prev) => ({ ...prev, date: undefined }));
        }}
        className={`focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${
          errors.endDate ? "border-red-400" : ""
        }`}
      />

      <Input
        type="time"
        value={newEvent.endTime}
        onChange={(e) => {
          set({ endTime: e.target.value });
          setErrors((prev) => ({ ...prev, startTime: undefined }));
        }}
        className={`focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${
          errors.endTime ? "border-red-400" : ""
        }`}
      />
      {/* Recurring */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Recurring</label>
          <button
            onClick={() => set({ recurring: !newEvent.recurring })}
            className={`w-10 h-6 rounded-full transition-colors relative ${
              newEvent.recurring ? "bg-university-accent" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                newEvent.recurring ? "translate-x-5" : "translate-x-1"
              }`}
            />
          </button>
        </div>
        {newEvent.recurring && (
          <div className="flex rounded-lg border overflow-hidden text-sm">
            {(["Daily", "Weekly", "Monthly"] as const).map((option) => (
              <button
                key={option}
                onClick={() => set({ recurringType: option })}
                className={`flex-1 py-1 ${
                  newEvent.recurringType === option
                    ? "bg-university-accent text-white"
                    : "text-university-accent"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Description */}
      <Input
        type="text"
        placeholder="Optional"
        value={newEvent.desc}
        onChange={(e) => set({ desc: e.target.value })}
        className="focus-visible:border-university-accent focus-visible:ring-university-accent/20"
      />

      {/* Tags */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Tags</label>

        {/* existing tags */}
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

        {/* tag creator */}
        <div className="border rounded-lg p-3 space-y-2 bg-red-50 border-university-accent">
          <input
            type="text"
            placeholder="Tag Name"
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
            className="w-full border rounded px-2 py-1 text-sm bg-white"
          />

          {/* color swatches + preview */}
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
      <div className="flex gap-2">
        <button
          onClick={onCancel}
          className="flex-1 py-2 bg-gray-100 text-sm rounded-lg"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="flex-1 py-2 bg-university-accent text-white text-sm rounded-lg"
        >
          Confirm
        </button>
      </div>
    </div>
  );
}
