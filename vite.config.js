/* Vite configuration file */
import {defineConfig} from "vite"; 
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins:[react()],
  base:"./",
  build:{rollupOptions:{input:{app:"app/index.html",appEn:"en/app/index.html"}}}
});