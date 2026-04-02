import axios from "axios";

// Extracts a human-readable error string from an unknown thrown value.
// Priority order: plain string body → structured { message } → structured { error }
// → first validation field error → axios network message → generic fallback.
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (typeof data === "string" && data.trim()) {
      return data;
    }
    if (data && typeof data === "object") {
      const msg = (data as { message?: unknown; error?: unknown }).message ?? (data as { error?: unknown }).error;
      if (typeof msg === "string" && msg.trim()) {
        return msg;
      }
      const errors = (data as { errors?: Record<string, string> }).errors;
      if (errors && typeof errors === "object") {
        const first = Object.values(errors)[0];
        if (typeof first === "string" && first.trim()) {
          return first;
        }
      }
    }
    if (error.message) {
      return error.message;
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}
