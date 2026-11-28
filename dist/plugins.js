import { readFileSync as e } from "node:fs";
import { load as t } from "js-yaml";
// src/plugins/vite_yaml.ts
var n = () => ({
	name: "vite-yaml",
	transform: {
		filter: { id: /\.ya?ml$/ },
		handler(n, r) {
			if (!r.endsWith(".yaml") && !r.endsWith(".yml")) return null;
			let i = e(r, "utf-8");
			if (i.length > 1e4) {
				let e = JSON.stringify(t(i));
				return {
					code: `export default JSON.parse(${JSON.stringify(e)});`,
					map: null
				};
			}
			return {
				code: `export default ${JSON.stringify(t(i))};`,
				map: null
			};
		}
	}
});
export { n as t };
