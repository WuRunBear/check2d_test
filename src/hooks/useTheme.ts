import { computed, ref, watchEffect } from "vue";

type Theme = "light" | "dark";

const theme = ref<Theme>("dark");

function initTheme() {
  const savedTheme = localStorage.getItem("theme") as Theme | null;
  if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

theme.value = initTheme();

watchEffect(() => {
  document.documentElement.classList.remove("light", "dark");
  document.documentElement.classList.add(theme.value);
  localStorage.setItem("theme", theme.value);
});

export function useTheme() {
  const isDark = computed(() => theme.value === "dark");

  const toggleTheme = () => {
    theme.value = theme.value === "dark" ? "light" : "dark";
  };

  return { theme, toggleTheme, isDark };
}
