import type { ReactNode } from "react";
import { DirectionsLink } from "@/app/components/maps/DirectionsLink";
import type { DispatchOrder, DispatchPlace } from "@/redux/types/dispatch";

export const fieldClass =
  "h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm focus:border-corisio-blue focus:outline-none focus:ring-4 focus:ring-corisio-blue/10";
export const primaryButton =
  "h-11 rounded-xl bg-corisio-blue px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50";
export const plainButton =
  "h-11 rounded-xl border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-900 hover:bg-neutral-50 disabled:opacity-50";

function Place({ label, place }: { label: string; place: DispatchPlace }) {
  const hasPlace = (place.latitude !== null && place.longitude !== null) || !!place.address;
  return (
    <div className="min-w-0 text-sm">
      <p className="text-xs font-medium text-neutral-500">{label}</p>
      <p className="font-semibold text-neutral-900">{place.name}</p>
      <p className="text-neutral-600">{place.address ?? "No address on file"}</p>
      <p className="mt-1 flex gap-4">
        <a href={`tel:${place.phone}`} className="font-medium text-corisio-blue">{place.phone}</a>
        {hasPlace && (
          <DirectionsLink destination={{ lat: place.latitude, lng: place.longitude, address: place.address }} label={place.name} className="font-medium text-corisio-blue">
            Route
          </DirectionsLink>
        )}
      </p>
    </div>
  );
}

const STATUS = {
  pending: "Store is preparing",
  processing: "Ready for pickup",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
} as const;

export default function DeliveryCard({ order, children }: { order: DispatchOrder; children?: ReactNode }) {
  return (
    <article className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-neutral-900">{order.orderNumber}</h2>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${order.readyForPickup ? "bg-emerald-50 text-emerald-700" : "bg-neutral-100 text-neutral-700"}`}>
          {STATUS[order.status]}
        </span>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Place label="Pick up from" place={order.store} />
        {order.receiver ? (
          <Place label="Deliver to" place={order.receiver} />
        ) : (
          <div className="min-w-0 text-sm">
            <p className="text-xs font-medium text-neutral-500">Deliver to</p>
            <p className="font-semibold text-neutral-900">{order.area ?? "Area not given"}</p>
            <p className="text-neutral-600">Name, phone and address show once you assign a rider.</p>
          </div>
        )}
      </div>
      <p className="mt-4 text-sm text-neutral-600">
        {order.items.map((i) => `${i.quantity} × ${i.name}`).join(", ")}
      </p>
      {order.rider && <p className="mt-2 text-sm text-neutral-600">Rider: <span className="font-medium text-neutral-900">{order.rider.name}</span></p>}
      {order.failureReason && <p className="mt-2 text-sm text-amber-700">Last attempt failed: {order.failureReason}</p>}
      {order.codeLocked && order.status === "out_for_delivery" && (
        <p className="mt-2 text-sm text-red-600">The delivery code is locked after too many wrong tries.</p>
      )}
      {children && <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-4">{children}</div>}
    </article>
  );
}
