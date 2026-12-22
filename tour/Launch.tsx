import { Link, useLocation } from "react-router-dom";
import { Box, Images } from "lucide-react";
import { base, unitPath } from "./data";
export function Launch({
  project = "horizon",
  slug = "",
  className = "",
}: {
  project?: string;
  slug?: string;
  className?: string;
}) {
  const loc = useLocation();
  const grove = project === "grove";
  if (!grove && project !== "horizon") return null;
  const target = grove
    ? "/tour/grove"
    : slug
      ? unitPath("B", 8, slug === "sunset-home" ? 2 : 1)
      : base;
  return (
    <Link
      className={"tourLaunch " + className}
      to={target}
      state={{
        origin: loc.pathname + loc.search,
        previous: loc.state?.listing,
      }}
      onClick={(e) => {
        if (!e.ctrlKey && !e.metaKey) sessionScroll(loc.pathname + loc.search);
      }}
    >
      {grove ? <Images size={17} /> : <Box size={18} />}
      {grove ? "Photo tour" : "Virtual tour"}
    </Link>
  );
}
export function sessionScroll(key: string) {
  try {
    sessionStorage.setItem("avara-return:" + key, String(window.scrollY));
  } catch {}
}
