"use client";

import type { ReactNode } from "react";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { useAuth } from "@/lib/auth/hooks";
import { googleDirectionsUrl, osmDirectionsUrl, USE_GOOGLE_MAPS, type Destination } from "@/lib/maps/config";
import { RouteDialog } from "./RouteDialog";

/**
 * Signed-in people see the route here; everyone else gets a plain link to Google Maps,
 * which costs nothing. With Google switched off, the link goes to OpenStreetMap.
 */
export function DirectionsLink({ destination, label, className, children }: {
  destination: Destination;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const { openDialog } = useDialog();
  const { isAuthenticated } = useAuth();
  return (
    <a
      href={USE_GOOGLE_MAPS ? googleDirectionsUrl(destination) : osmDirectionsUrl(destination)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e) => {
        // Ctrl/cmd-click still opens Google Maps in a new tab
        if (!USE_GOOGLE_MAPS || !isAuthenticated || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        openDialog(({ close }) => <RouteDialog destination={destination} label={label} close={close} />, {
          title: `Directions to ${label}`,
          side: "center",
          width: "lg",
        });
      }}
    >
      {children}
    </a>
  );
}
