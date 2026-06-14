"use client";

import Link from "next/link";
import { Image, LayoutTemplate, WandSparkles } from "lucide-react";

const tools = [
  { href: "/", label: "Thumbnail", icon: LayoutTemplate },
  { href: "/convert", label: "Convert", icon: WandSparkles },
  { href: "/background", label: "Background", icon: Image },
];

export default function ToolNav({ active = "/" }) {
  return (
    <nav className="flex flex-wrap gap-2">
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isActive = active === tool.href;

        return (
          <Link
            key={tool.href}
            href={tool.href}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-bold transition ${
              isActive
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            <Icon size={16} />
            {tool.label}
          </Link>
        );
      })}
    </nav>
  );
}
