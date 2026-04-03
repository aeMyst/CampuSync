import axios from "axios";

// keys we don't show on frontend (Spring error JSON, ProblemDetail, etc.)
const META_KEYS = new Set([
	"status",
	"type",
	"instance",
	"timestamp",
	"path",
	"trace",
	"title",
]);

function isTechnicalAxiosMessage(msg: string): boolean {
	const t = msg.trim();
	return (
		/^Request failed with status code \d+$/i.test(t) ||
		/^Network Error$/i.test(t)
	);
}

// fallback message when the body has no usable message (avoid showing status codes / HTTP reason phrases)
function fallbackForHttpStatus(status: number | undefined): string {
	switch (status) {
		case 400:
			return "Please check your input and try again.";
		case 401:
			return "Sign in failed. Please try again.";
		case 403:
			return "You don't have permission to do that.";
		case 404:
			return "That could not be found.";
		case 409:
			return "That conflicts with existing data. Please try again.";
		case 422:
			return "Please check your input and try again.";
		case 502:
		case 503:
		case 504:
			return "The service is temporarily unavailable. Please try again.";
		default:
			return "Something went wrong. Please try again.";
	}
}

// raw nginx/Spring error pages are often returned as HTML; never surface them in alerts
function stringOrNullIfNotHtml(s: string): string | null {
	const t = s.trim();
	if (!t) return null;
	if (t.startsWith("<")) return null;
	return t;
}

function firstStringField(
	obj: Record<string, unknown>,
	skipKeys: Set<string>
): string | null {
	for (const [k, v] of Object.entries(obj)) {
		if (skipKeys.has(k)) continue;
		if (typeof v === "string" && v.trim()) {
			const out = stringOrNullIfNotHtml(v);
			if (out) return out;
		}
	}
	return null;
}

// pulls user-facing text from API JSON (message, error, detail, validation maps, flat field errors)
export function extractMessageFromResponseData(data: unknown): string | null {
	if (typeof data === "string") {
		return stringOrNullIfNotHtml(data);
	}
	if (!data || typeof data !== "object" || Array.isArray(data)) {
		return null;
	}
	const o = data as Record<string, unknown>;

	const errors = o.errors;
	if (errors && typeof errors === "object" && !Array.isArray(errors)) {
		for (const x of Object.values(errors as Record<string, unknown>)) {
			if (typeof x === "string" && x.trim()) {
				const out = stringOrNullIfNotHtml(x);
				if (out) return out;
			}
		}
	}

	for (const key of ["message", "detail", "error", "title"]) {
		const v = o[key];
		if (typeof v === "string" && v.trim()) {
			const out = stringOrNullIfNotHtml(v);
			if (out) return out;
		}
	}

	// Flat validation / GlobalExceptionHandler: { "email": "must be valid" }
	const flat = firstStringField(o, META_KEYS);
	if (flat) return flat;

	return null;
}

// json:`{ message }` or validation `{ message, errors: { field: msg } }`
export function getApiErrorMessage(error: unknown): string {
	if (axios.isAxiosError(error)) {
		const status = error.response?.status;
		const fromBody = extractMessageFromResponseData(error.response?.data);
		if (fromBody) {
			return fromBody;
		}
		if (error.message && !isTechnicalAxiosMessage(error.message)) {
			return error.message;
		}
		return fallbackForHttpStatus(status);
	}
	if (error instanceof Error && error.message && !isTechnicalAxiosMessage(error.message)) {
		return error.message;
	}
	return "Something went wrong. Please try again.";
}

const GENERIC_AUTH_FAILURE = /^(Unauthorized|Forbidden|Bad Request|Not Found|Conflict)$/i;

// Login page: never show HTTP status lines or generic servlet reason phrases for failed sign-in
export function getLoginErrorMessage(error: unknown): string {
	const msg = getApiErrorMessage(error);
	if (!axios.isAxiosError(error)) {
		return msg;
	}
	const status = error.response?.status;
	if (status === 401) {
		if (GENERIC_AUTH_FAILURE.test(msg) || isTechnicalAxiosMessage(msg)) {
			return "Invalid email or password. Please try again.";
		}
		return msg;
	}
	return msg;
}
