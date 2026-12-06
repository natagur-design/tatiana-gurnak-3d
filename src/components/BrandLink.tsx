"use client";

import { Link, usePathname } from "@/i18n/navigation";

type Props = {
  className?: string;
  children: React.ReactNode;
};

// A link home that always lands on the first screen (the name in the header).
export default function BrandLink({ className, children }: Props) {
  const pathname = usePathname();

  const onClick = (event: React.MouseEvent) => {
    // Cmd, Ctrl or Shift: leave it to the browser (open in a new tab or window).
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;

    if (pathname !== "/") {
      // From another page: start at the top, or the home page opens as far down
      // as this one was scrolled.
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    // Already home, where the link would change nothing: scroll up (smoothly,
    // unless the visitor asked for less motion, see globals.css).
    event.preventDefault();
    // Drop a left-over "#about" and the like from the address.
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0 });
  };

  return (
    <Link href="/" className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
