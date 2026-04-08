import axios, { type InternalAxiosRequestConfig } from "axios";

// import wherever you read/write the token (login, logout, etc.)
export const AUTH_TOKEN_STORAGE_KEY = "campusync.auth.token";

// True when the API rejected the request due to missing/invalid credentials
export function isUnauthorizedError(error: unknown): boolean {
	return axios.isAxiosError(error) && error.response?.status === 401;
}

// parallel 401s should not queue multiple redirects
let isRedirectingToLogin = false;

// login path including vite `base` — use for full-page redirects (e.g. logout)
export function getAppLoginPath(): string {
	const base = import.meta.env.BASE_URL;
	const trimmed = base.endsWith("/") ? base.slice(0, -1) : base;
	if (trimmed === "" || trimmed === "/") {
		return "/login";
	}
	return `${trimmed}/login`;
}

function isLoginRoute(pathname: string): boolean {
	const normalized = pathname.replace(/\/$/, "") || "/";
	const login = getAppLoginPath().replace(/\/$/, "") || "/login";
	return normalized === login;
}

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || "/api",
});

// add bearer token to each request
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
	const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
	if (token) {
		config.headers.set("Authorization", `Bearer ${token}`);
	}
	return config;
});

api.interceptors.response.use(
	(response) => response,
	(error: unknown) => {
		if (!axios.isAxiosError(error) || error.response?.status !== 401) {
			return Promise.reject(error);
		}

		localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);

		// e.g. wrong password
		if (isLoginRoute(window.location.pathname)) {
			return Promise.reject(error);
		}

		if (!isRedirectingToLogin) {
			isRedirectingToLogin = true;
			window.location.assign(getAppLoginPath());
		}

		return Promise.reject(error);
	}
);

export default api;
