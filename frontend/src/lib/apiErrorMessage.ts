import axios from "axios";

// json:`{ message }` or validation `{ message, errors: { field: msg } }`
export function getApiErrorMessage(error: unknown): string {
	if (axios.isAxiosError(error)) {
		const data = error.response?.data;
		if (typeof data === "string" && data.trim()) {
			return data;
		}
		if (data && typeof data === "object") {
			const msg = (data as { message?: unknown }).message;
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
