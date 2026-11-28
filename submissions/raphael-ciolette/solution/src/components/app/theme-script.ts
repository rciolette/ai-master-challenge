// Tema claro / escuro / sistema. Este arquivo não é "use client": o layout (servidor) injeta THEME_SCRIPT no <head>
// para aplicar o tema antes da primeira pintura (sem piscar).
export type ThemePref = "light" | "dark" | "system";

export const THEME_KEY = "lead-scorer:theme:v1";

export const THEME_SCRIPT = `(function(){try{var p=localStorage.getItem("${THEME_KEY}");if(p!=="light"&&p!=="dark")p="system";var d=p==="dark"||(p==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.theme=d?"dark":"light";r.dataset.themePref=p;}catch(e){}})();`;
