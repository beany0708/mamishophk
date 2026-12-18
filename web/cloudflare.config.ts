import { defineConfig } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .env, .env.example. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "spring-bush-aab2",
		compatibilityDate: "2026-12-18",
		assets: {
			notFoundHandling: "404-page",
		},
	},
});
