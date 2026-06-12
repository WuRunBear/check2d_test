import { createRouter, createWebHistory } from "vue-router";
import PlaygroundView from "@/pages/PlaygroundView.vue";
import CheatsheetView from "@/pages/CheatsheetView.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "playground", component: PlaygroundView },
    { path: "/cheatsheet", name: "cheatsheet", component: CheatsheetView },
  ],
});

export default router;

