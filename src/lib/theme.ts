export const THEME_STORAGE_KEY = "lenshub-theme";
export type Theme = "light" | "dark";

// Runs before first paint so a dark-mode visitor never sees a light flash.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){}})()`;
