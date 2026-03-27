import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

function parseICSDate(dateStr: string): Date {
  // handle both YYYYMMDDTHHMMSSZ and YYYYMMDD

  if (dateStr.length === 8) {
    const y = +dateStr.slice(0, 4);
    const m = +dateStr.slice(4, 6) - 1;
    const d = +dateStr.slice(6, 8);
    return new Date(y, m, d);
  } else if (dateStr.length === 16) {
    const y = +dateStr.slice(0, 4);
    const m = +dateStr.slice(4, 6) - 1;
    const d = +dateStr.slice(6, 8);
    const h = +dateStr.slice(9, 11);
    const min = +dateStr.slice(11, 13);
    return new Date(y, m, d, h, min);
  }
}

export function parseICSDate(content: string): CalendarEvent[] {
  const events: CalendarEvent[] = [];
  const lines = content.replace(/\r\n/g, "\n").replace(/\r/g, "n").split("\n");

  let current: Partial<CalendarEvent> | null = null;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      current = {};
    } else if (line === "END:VEVENT" && current) {
      if (current.title && current.start && current.end) {
        events.push({
          id: crypto.randomUUID(),
          title: current.title,
          start: current.start,
          end: current.end,
          desc: current.desc,
        });
      }
      current = null;
    } else if (current) {
      if (line.startsWith("SUMMARY:")) {
        current.title = line.slice(8).trim();
      } else if (line.startsWith("DISTART")) {
        const val = line.split(":").pop() ?? "";
        current.start = parseICSDate(val);
      } else if (line.startsWith("DTEND")) {
        const val = line.split(":").pop() ?? "";
        current.end = parseICSDate(val);
      } else if (line.startsWith("DESCRIPTION: ")) {
        current.desc = line.slice(12).trim();
      }
    }
  }
  return events;
}
