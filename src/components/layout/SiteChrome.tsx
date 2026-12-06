"use client";

import { usePathname } from "next/navigation";

/** Pages that run full screen on their own, without the church header and footer. */
const STANDALONE = ["/allabouttfc"];

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  if (STANDALONE.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return null;
  return <>{children}</>;
}
