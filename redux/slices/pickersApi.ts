import { API_ROUTES } from "../config/apiRoutes";
import type { ApiSuccess, Picker, PickerDraft, SetOrderPickerRequest } from "../types";
import baseApi from "./baseApi";

export const pickersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listPickers: builder.query<ApiSuccess<Picker[]>, void>({
      query: () => ({ url: API_ROUTES.users.pickers, method: "GET" }),
      providesTags: ["Pickers"],
    }),
    addPicker: builder.mutation<ApiSuccess<Picker>, PickerDraft>({
      query: (body) => ({ url: API_ROUTES.users.pickers, method: "POST", data: body }),
      invalidatesTags: ["Pickers"],
    }),
    updatePicker: builder.mutation<ApiSuccess<Picker>, Picker>({
      query: ({ id, ...body }) => ({ url: API_ROUTES.users.picker(id), method: "PATCH", data: body }),
      invalidatesTags: ["Pickers"],
    }),
    deletePicker: builder.mutation<ApiSuccess<{ id: string }>, string>({
      query: (id) => ({ url: API_ROUTES.users.picker(id), method: "DELETE" }),
      invalidatesTags: ["Pickers"],
    }),
    setOrderPicker: builder.mutation<ApiSuccess<unknown>, SetOrderPickerRequest>({
      query: ({ orderId, pickerId }) => ({
        url: API_ROUTES.orders.picker(orderId),
        method: "PUT",
        data: { pickerId },
      }),
      invalidatesTags: ["Orders"],
    }),
  }),
});

export const {
  useListPickersQuery,
  useAddPickerMutation,
  useUpdatePickerMutation,
  useDeletePickerMutation,
  useSetOrderPickerMutation,
} = pickersApi;
