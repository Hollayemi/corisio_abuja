import baseApi from "./baseApi";
import type { ApiSuccess } from "@/redux/types";
import type { AppNotification } from "@/redux/types/notifications";

const api = baseApi.enhanceEndpoints({ addTagTypes: ["Notifications"] });

export const notificationsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    listNotifications: builder.query<ApiSuccess<{ items: AppNotification[] }>, void>({
      query: () => ({ url: "/notifications" }),
      providesTags: ["Notifications"],
    }),
    unreadNotifications: builder.query<ApiSuccess<{ count: number }>, void>({
      query: () => ({ url: "/notifications/unread-count" }),
      providesTags: ["Notifications"],
    }),
    openNotification: builder.mutation<ApiSuccess<unknown>, string>({
      query: (id) => ({ url: `/notifications/${id}/opened`, method: "POST" }),
      invalidatesTags: ["Notifications"],
    }),
    openAllNotifications: builder.mutation<ApiSuccess<null>, void>({
      query: () => ({ url: "/notifications/mark-all-opened", method: "POST" }),
      invalidatesTags: ["Notifications"],
    }),
    pushPublicKey: builder.query<ApiSuccess<{ publicKey: string | null }>, void>({
      query: () => ({ url: "/notifications/push/public-key" }),
    }),
    subscribePush: builder.mutation<ApiSuccess<null>, { endpoint: string; keys: { p256dh: string; auth: string } }>({
      query: (body) => ({ url: "/notifications/push/subscribe", method: "POST", data: body }),
    }),
    unsubscribePush: builder.mutation<ApiSuccess<null>, { endpoint: string }>({
      query: (body) => ({ url: "/notifications/push/unsubscribe", method: "POST", data: body }),
    }),
  }),
});

export const {
  useListNotificationsQuery,
  useUnreadNotificationsQuery,
  useOpenNotificationMutation,
  useOpenAllNotificationsMutation,
  usePushPublicKeyQuery,
  useSubscribePushMutation,
  useUnsubscribePushMutation,
} = notificationsApi;
