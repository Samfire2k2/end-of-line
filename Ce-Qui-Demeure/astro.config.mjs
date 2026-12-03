import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://samfire2k2.github.io",
  base: "/end-of-line/Ce-Qui-Demeure",
  integrations: [mdx()],
  devToolbar: { enabled: false },
  output: "static",
  trailingSlash: "always"
});
