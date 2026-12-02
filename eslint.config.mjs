import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

const config = [
  { ignores: [".next/**", "node_modules/**", "public/**", "scripts/**"] },
  ...compat.extends("next/core-web-vitals"),
  {
    rules: {
      // Images are pre-compressed WebP and Next image optimisation is switched
      // off on purpose (Vercel usage), so plain <img> is intended.
      "@next/next/no-img-element": "off",
    },
  },
];

export default config;
