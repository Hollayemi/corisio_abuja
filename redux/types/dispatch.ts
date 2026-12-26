export type DispatchView = "open" | "to_assign" | "assigned" | "out" | "delivered";

export type DispatchPlace = {
  name: string;
  phone: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type DispatchOrder = {
  id: string;
  orderNumber: string;
  status: "pending" | "processing" | "out_for_delivery" | "delivered";
  readyForPickup: boolean;
  placedAt: string;
  pickedUpAt: string | null;
  deliveredAt: string | null;
  store: DispatchPlace;
  /** Null while the order is open: who it is for comes with taking it. */
  receiver: DispatchPlace | null;
  area: string | null;
  items: { name: string; quantity: number }[];
  rider: { id: string; name: string; phone: string | null } | null;
  failureReason: string | null;
  codeLocked: boolean;
};

export type DispatchBoard = { orders: DispatchOrder[]; counts: Record<DispatchView, number> };

export type Rider = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  vehicle: string | null;
  isActive: boolean;
  openDeliveries: number;
};

export type DispatchOverview = { company: string; open: number; toAssign: number; assigned: number; out: number; deliveredToday: number; activeRiders: number };

export type NewStaff = { name: string; email: string; phone: string; password: string; vehicle?: string };
