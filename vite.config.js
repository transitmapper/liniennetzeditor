/* Vite configuration file */
import {defineConfig} from "vite"; 
import react from "@vitejs/plugin-react";
import {readFileSync} from "node:fs";
const {version}=JSON.parse(readFileSync("package.json","utf8"));
export default defineConfig({
  define:{__APP_VERSION__:JSON.stringify(version)},
  plugins:[react()],
  base:"./",
  build:{rollupOptions:{input:{app:"app/index.html",appEn:"en/app/index.html"}}}
});