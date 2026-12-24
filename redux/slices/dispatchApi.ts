import type { ApiSuccess } from "../types/api";
import type { DispatchBoard, DispatchOrder, Dispatcher, DispatchView, NewStaff, Rider } from "../types/dispatch";
import baseApi from "./baseApi";

type Order = ApiSuccess<DispatchOrder>;

export type DeskAction =
  | { id: string; action: "assign"; riderId: string }
  | { id: string; action: "unassign" | "pickup" }
  | { id: string; action: "failed" | "deliver-without-code"; reason: string };

export type RiderAction =
  | { id: string; action: "pickup" }
  | { id: string; action: "deliver"; code: string }
  | { id: string; action: "failed"; reason: string };

/** Big Energy Logistics: the dispatch desk (/dispatch/*) and the rider's own list. */
export const dispatchApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getDispatchBoard: b.query<ApiSuccess<DispatchBoard>, { view: DispatchView; search?: string }>({
      query: (params) => ({ url: "/dispatch/orders", params }),
      providesTags: ["Dispatch"],
    }),
    deskAction: b.mutation<Order, DeskAction>({
      query: (a) => {
        if (a.action === "assign") return { url: `/dispatch/orders/${a.id}/assign`, method: "POST", data: { riderId: a.riderId } };
        if (a.action === "unassign") return { url: `/dispatch/orders/${a.id}/assign`, method: "DELETE" };
        return { url: `/dispatch/orders/${a.id}/${a.action}`, method: "POST", data: "reason" in a ? { reason: a.reason } : undefined };
      },
      // Also refetch after a refusal: someone else has probably moved the order.
      invalidatesTags: ["Dispatch", "Riders"],
    }),
    listRiders: b.query<ApiSuccess<Rider[]>, void>({
      query: () => ({ url: "/dispatch/riders" }),
      providesTags: ["Riders"],
    }),
    createRider: b.mutation<ApiSuccess<Rider[]>, NewStaff>({
      query: (data) => ({ url: "/dispatch/riders", method: "POST", data }),
      invalidatesTags: ["Riders"],
    }),
    setRiderActive: b.mutation<ApiSuccess<Rider[]>, { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({ url: `/dispatch/riders/${id}`, method: "PATCH", data: { isActive } }),
      invalidatesTags: ["Riders", "Dispatch"],
    }),
    createDispatcher: b.mutation<ApiSuccess<{ id: string }>, Omit<NewStaff, "vehicle">>({
      query: (data) => ({ url: "/dispatch/dispatchers", method: "POST", data }),
      invalidatesTags: ["Riders"],
    }),
    listDispatchers: b.query<ApiSuccess<Dispatcher[]>, void>({
      query: () => ({ url: "/dispatch/dispatchers" }),
      providesTags: ["Riders"],
    }),
    setDispatcherActive: b.mutation<ApiSuccess<Dispatcher[]>, { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({ url: `/dispatch/dispatchers/${id}`, method: "PATCH", data: { isActive } }),
      invalidatesTags: ["Riders"],
    }),
    getRiderOrders: b.query<ApiSuccess<DispatchOrder[]>, void>({
      query: () => ({ url: "/dispatch/rider/orders" }),
      providesTags: ["Dispatch"],
    }),
    riderAction: b.mutation<Order, RiderAction>({
      query: (a) => ({
        url: `/dispatch/rider/orders/${a.id}/${a.action}`,
        method: "POST",
        data: a.action === "deliver" ? { code: a.code } : a.action === "failed" ? { reason: a.reason } : undefined,
      }),
      invalidatesTags: ["Dispatch"],
    }),
  }),
});

export const {
  useGetDispatchBoardQuery,
  useDeskActionMutation,
  useListRidersQuery,
  useCreateRiderMutation,
  useSetRiderActiveMutation,
  useCreateDispatcherMutation,
  useListDispatchersQuery,
  useSetDispatcherActiveMutation,
  useGetRiderOrdersQuery,
  useRiderActionMutation,
} = dispatchApi;
