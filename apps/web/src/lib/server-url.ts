import { ENV } from "../env";

export function getServerUrl() {
	const processEnv = typeof process === "undefined" ? undefined : process.env;
	const configuredUrl =
		typeof window === "undefined" && processEnv?.SERVER_URL
			? processEnv.SERVER_URL
			: ENV.VITE_SERVER_URL;

	return configuredUrl.endsWith("/")
		? configuredUrl.slice(0, -1)
		: configuredUrl;
}
