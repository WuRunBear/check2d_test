import { NavLink } from "react-router-dom";
import { BookOpen, Compass, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/useTheme";

export function TopNav() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="flex h-14 items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-4 backdrop-blur">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900">
          <Compass className="h-5 w-5 text-cyan-300" />
        </div>
        <div className="leading-tight">
          <div className="font-semibold tracking-tight">Check2D Lab</div>
          <div className="text-xs text-zinc-400">碰撞检测学习实验室</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <NavLink
          to="/"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
              isActive ? "bg-zinc-900 text-zinc-100" : "text-zinc-300 hover:bg-zinc-900/60 hover:text-zinc-100",
            )
          }
        >
          <Compass className="h-4 w-4" />
          实验台
        </NavLink>
        <NavLink
          to="/cheatsheet"
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
              isActive ? "bg-zinc-900 text-zinc-100" : "text-zinc-300 hover:bg-zinc-900/60 hover:text-zinc-100",
            )
          }
        >
          <BookOpen className="h-4 w-4" />
          速查
        </NavLink>

        <button
          type="button"
          onClick={toggleTheme}
          className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

