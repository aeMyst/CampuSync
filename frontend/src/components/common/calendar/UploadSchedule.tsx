import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { parseICS } from "@/utils/icsParser";
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

interface UploadScheduleProps {
  onUpload: (events: CalendarEvent[]) => void;
}

export default function UploadSchedule({ onUpload }: UploadScheduleProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [count, setCount] = useState(0);

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".ics")) {
      setStatus("error");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const events = parseICS(content);
        onUpload(events);
        setCount(events.length);
        setStatus("success");
        setTimeout(() => setStatus("idle"), 3000);
      } catch {
        setStatus("error");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".ics"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = ""; // reset so same file can be re-uploaded
        }}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1 px-3 py-1 rounded bg-white border border-university-accent text-university-accent text-sm cursor-pointer hover:bg-university-accent/10 transition-colors"
      >
        <Upload className="w-3 h-3" />
        Upload .ics
      </button>

      {status === "success" && (
        <p className="text-xs text-green-500 mt-1">
          ✓ {count} event{count !== 1 ? "s" : ""} added
        </p>
      )}
      {status === "error" && (
        <p className="text-xs text-red-400 mt-1">
          Invalid file. Please upload a .ics file.
        </p>
      )}
    </div>
  );
}
