"use client";

import { trackEvent } from "@/lib/track";

export function TrackedLink({
  identityId,
  eventType,
  href,
  className,
  children,
  target,
}: {
  identityId: string;
  eventType: string;
  href: string;
  className?: string;
  children: React.ReactNode;
  target?: string;
}) {
  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const url = href;

    // Fire the analytics event (fire-and-forget)
    trackEvent({
      identityId,
      eventType,
      path: url,
    });

    // Brief delay so the request has a chance to fire
    setTimeout(() => {
      if (target === "_blank") {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = url;
      }
    }, 50);
  };

  return (
    <a href={href} target={target} className={className} onClick={handleClick}>
      {children}
    </a>
  );
}