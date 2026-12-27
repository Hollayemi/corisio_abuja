import type { NewStaff } from "../types/dispatch";
import { API_ROUTES } from "../config/apiRoutes";
import type {
  ApiSuccess,
  Paginated,
  SAActivityLog,
  SADispatchAccount,
  SADispatchCompany,
  SAPayout,
  SARefund,
  SAPayoutSummary,
  SAStoreOwnerDetail,
  SACategory,
  SACategoryInput,
  SAListParams,
  SAOrderSummary,
  SAOverview,
  SAOverviewParams,
  SAProductSummary,
  SAReasonRequest,
  SASettings,
  SAStatusRequest,
  SAStoreDetail,
  SAStoreOwnerSummary,
  SAStoreSummary,
  SATransaction,
  SAUserDetail,
  SAUserSummary,
} from "../types";
import baseApi from "./baseApi";

const R = API_ROUTES.superAdmin;

type List<T> = ApiSuccess<Paginated<T>>;

/**
 * Platform admin API (/super-admin/*). Every endpoint is permission-checked by
 * the backend; this file only describes the calls.
 *
 * Status changes that hurt someone (suspend, block, reject) always carry a
 * `reason`, which the backend stores in the audit log and shows to the person.
 */
export const superAdminApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    /* Overview */
    getSAOverview: b.query<ApiSuccess<SAOverview>, SAOverviewParams>({
      query: (params) => ({ url: R.overview, params }),
      providesTags: ["SA_Overview"],
    }),

    /* Users */
    listSAUsers: b.query<List<SAUserSummary>, SAListParams | void>({
      query: (params) => ({ url: R.users, params: params ?? undefined }),
      providesTags: ["SA_User"],
    }),
    getSAUser: b.query<ApiSuccess<SAUserDetail>, string>({
      query: (id) => ({ url: R.user(id) }),
      providesTags: (_r, _e, id) => [{ type: "SA_User", id }],
    }),
    setSAUserStatus: b.mutation<ApiSuccess<SAUserDetail>, SAStatusRequest>({
      query: ({ id, ...data }) => ({ url: R.userStatus(id), method: "PATCH", data }),
      invalidatesTags: ["SA_User", "SA_Overview", "SA_Activity"],
    }),

    /* Store owners */
    listSAStoreOwners: b.query<List<SAStoreOwnerSummary>, SAListParams | void>({
      query: (params) => ({ url: R.storeOwners, params: params ?? undefined }),
      providesTags: ["SA_StoreOwner"],
    }),
    setSAStoreOwnerStatus: b.mutation<ApiSuccess<SAStoreOwnerSummary>, SAStatusRequest>({
      query: ({ id, ...data }) => ({ url: R.storeOwnerStatus(id), method: "PATCH", data }),
      invalidatesTags: ["SA_StoreOwner", "SA_Store", "SA_Overview", "SA_Activity"],
    }),

    getSAStoreOwner: b.query<ApiSuccess<SAStoreOwnerDetail>, string>({
      query: (id) => ({ url: R.storeOwner(id) }),
      providesTags: (_r, _e, id) => [{ type: "SA_StoreOwner", id }],
    }),

    /* Stores */
    listSAStores: b.query<List<SAStoreSummary>, SAListParams | void>({
      query: (params) => ({ url: R.stores, params: params ?? undefined }),
      providesTags: ["SA_Store"],
    }),
    getSAStore: b.query<ApiSuccess<SAStoreDetail>, string>({
      query: (id) => ({ url: R.store(id) }),
      providesTags: (_r, _e, id) => [{ type: "SA_Store", id }],
    }),
    approveSAStore: b.mutation<ApiSuccess<SAStoreDetail>, { id: string }>({
      query: ({ id }) => ({ url: R.storeApprove(id), method: "POST" }),
      invalidatesTags: ["SA_Store", "SA_Overview", "SA_Activity"],
    }),
    rejectSAStore: b.mutation<ApiSuccess<SAStoreDetail>, SAReasonRequest>({
      query: ({ id, ...data }) => ({ url: R.storeReject(id), method: "POST", data }),
      invalidatesTags: ["SA_Store", "SA_Overview", "SA_Activity"],
    }),
    setSAStoreStatus: b.mutation<ApiSuccess<SAStoreDetail>, SAStatusRequest>({
      query: ({ id, ...data }) => ({ url: R.storeStatus(id), method: "PATCH", data }),
      invalidatesTags: ["SA_Store", "SA_Product", "SA_Overview", "SA_Activity"],
    }),

    /** Approve a document, or send it back with what to fix. The owner is only emailed when you request-info. */
    reviewSAStoreDocument: b.mutation<
      ApiSuccess<SAStoreDetail>,
      { id: string; type: string; decision: "approved" | "changes_requested"; note?: string }
    >({
      query: ({ id, type, ...data }) => ({ url: R.storeReviewDocument(id, type), method: "POST", data }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "SA_Store", id }, "SA_Verification", "SA_Activity"],
    }),
    /** Sends the owner everything flagged so far, and the note, and puts the store back in "needs changes". */
    requestSAStoreInfo: b.mutation<ApiSuccess<SAStoreDetail>, { id: string; note: string }>({
      query: ({ id, ...data }) => ({ url: R.storeRequestInfo(id), method: "POST", data }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "SA_Store", id }, "SA_Store", "SA_Overview", "SA_Activity"],
    }),
    /** percent null = go back to the platform rate */
    setSAStoreCommission: b.mutation<ApiSuccess<SAStoreDetail>, { id: string; percent: number | null; reason: string }>({
      query: ({ id, ...data }) => ({ url: R.storeCommission(id), method: "PATCH", data }),
      invalidatesTags: (_r, _e, { id }) => [{ type: "SA_Store", id }, "SA_Activity"],
    }),

    /* Refunds */
    listSARefunds: b.query<List<SARefund>, SAListParams | void>({
      query: (params) => ({ url: R.refunds, params: params ?? undefined }),
      providesTags: ["SA_Refund"],
    }),
    approveSARefund: b.mutation<ApiSuccess<SARefund>, { id: string }>({
      query: ({ id }) => ({ url: R.refundApprove(id), method: "POST" }),
      invalidatesTags: ["SA_Refund", "SA_Transaction", "SA_Activity"],
    }),
    rejectSARefund: b.mutation<ApiSuccess<SARefund>, SAReasonRequest>({
      query: ({ id, ...data }) => ({ url: R.refundReject(id), method: "POST", data }),
      invalidatesTags: ["SA_Refund", "SA_Activity"],
    }),

    /* Payouts */
    getSAPayoutSummary: b.query<ApiSuccess<SAPayoutSummary>, void>({
      query: () => ({ url: R.payoutsSummary }),
      providesTags: ["SA_Payout"],
    }),
    listSAPayouts: b.query<List<SAPayout>, SAListParams | void>({
      query: (params) => ({ url: R.payouts, params: params ?? undefined }),
      providesTags: ["SA_Payout"],
    }),
    /** The only call that returns the full account number (the server logs who looked). */
    getSAPayout: b.query<ApiSuccess<SAPayout>, string>({
      query: (id) => ({ url: R.payout(id) }),
      keepUnusedDataFor: 0,
    }),
    approveSAPayout: b.mutation<ApiSuccess<SAPayout>, { id: string }>({
      query: ({ id }) => ({ url: R.payoutApprove(id), method: "POST" }),
      invalidatesTags: ["SA_Payout", "SA_Overview", "SA_Activity"],
    }),
    rejectSAPayout: b.mutation<ApiSuccess<SAPayout>, SAReasonRequest>({
      query: ({ id, ...data }) => ({ url: R.payoutReject(id), method: "POST", data }),
      invalidatesTags: ["SA_Payout", "SA_Overview", "SA_Activity"],
    }),
    markSAPayoutPaid: b.mutation<ApiSuccess<SAPayout>, { id: string; transferReference: string }>({
      query: ({ id, ...data }) => ({ url: R.payoutPaid(id), method: "POST", data }),
      invalidatesTags: ["SA_Payout", "SA_Overview", "SA_Activity"],
    }),
    markSAPayoutFailed: b.mutation<ApiSuccess<SAPayout>, SAReasonRequest>({
      query: ({ id, ...data }) => ({ url: R.payoutFailed(id), method: "POST", data }),
      invalidatesTags: ["SA_Payout", "SA_Overview", "SA_Activity"],
    }),

    /* Dispatch company: accounts and withdrawals (same shapes as store payouts) */
    listSADispatchAccounts: b.query<ApiSuccess<SADispatchAccount[]>, void>({
      query: () => ({ url: R.dispatchAccounts }),
      providesTags: ["SA_Dispatch"],
    }),
    createSADispatchAccount: b.mutation<ApiSuccess<SADispatchAccount[]>, NewStaff & { companyId: string; owner?: boolean }>({
      query: (data) => ({ url: R.dispatchAccounts, method: "POST", data }),
      invalidatesTags: ["SA_Dispatch", "SA_Activity"],
    }),
    updateSADispatchAccount: b.mutation<ApiSuccess<SADispatchAccount[]>, { id: string; isActive?: boolean; owner?: boolean }>({
      query: ({ id, ...data }) => ({ url: R.dispatchAccount(id), method: "PATCH", data }),
      invalidatesTags: ["SA_Dispatch", "SA_Activity"],
    }),
    listSADispatchCompanies: b.query<ApiSuccess<SADispatchCompany[]>, void>({
      query: () => ({ url: R.dispatchCompanies }),
      providesTags: ["SA_Dispatch", "SA_Payout"],
    }),
    createSADispatchCompany: b.mutation<ApiSuccess<null>, NewStaff & { companyName: string }>({
      query: (data) => ({ url: R.dispatchCompanies, method: "POST", data }),
      invalidatesTags: ["SA_Dispatch", "SA_Activity"],
    }),
    updateSADispatchCompany: b.mutation<ApiSuccess<null>, { id: string; isActive?: boolean }>({
      query: ({ id, ...data }) => ({ url: R.dispatchCompany(id), method: "PATCH", data }),
      invalidatesTags: ["SA_Dispatch", "SA_Activity"],
    }),
    getSADispatchPayoutSummary: b.query<ApiSuccess<SAPayoutSummary>, void>({
      query: () => ({ url: R.dispatchPayoutsSummary }),
      providesTags: ["SA_Payout"],
    }),
    listSADispatchPayouts: b.query<List<SAPayout>, SAListParams | void>({
      query: (params) => ({ url: R.dispatchPayouts, params: params ?? undefined }),
      providesTags: ["SA_Payout"],
    }),
    getSADispatchPayout: b.query<ApiSuccess<SAPayout>, string>({
      query: (id) => ({ url: R.dispatchPayout(id) }),
      keepUnusedDataFor: 0,
    }),
    approveSADispatchPayout: b.mutation<ApiSuccess<SAPayout>, { id: string }>({
      query: ({ id }) => ({ url: R.dispatchPayoutAction(id, "approve"), method: "POST" }),
      invalidatesTags: ["SA_Payout", "SA_Activity"],
    }),
    rejectSADispatchPayout: b.mutation<ApiSuccess<SAPayout>, SAReasonRequest>({
      query: ({ id, ...data }) => ({ url: R.dispatchPayoutAction(id, "reject"), method: "POST", data }),
      invalidatesTags: ["SA_Payout", "SA_Activity"],
    }),
    markSADispatchPayoutPaid: b.mutation<ApiSuccess<SAPayout>, { id: string; transferReference: string }>({
      query: ({ id, ...data }) => ({ url: R.dispatchPayoutAction(id, "mark-paid"), method: "POST", data }),
      invalidatesTags: ["SA_Payout", "SA_Activity"],
    }),
    markSADispatchPayoutFailed: b.mutation<ApiSuccess<SAPayout>, SAReasonRequest>({
      query: ({ id, ...data }) => ({ url: R.dispatchPayoutAction(id, "mark-failed"), method: "POST", data }),
      invalidatesTags: ["SA_Payout", "SA_Activity"],
    }),

    /* Products and categories */
    listSAProducts: b.query<List<SAProductSummary>, SAListParams | void>({
      query: (params) => ({ url: R.products, params: params ?? undefined }),
      providesTags: ["SA_Product"],
    }),
    approveSAProduct: b.mutation<ApiSuccess<SAProductSummary>, { id: string }>({
      query: ({ id }) => ({ url: R.productApprove(id), method: "POST" }),
      invalidatesTags: ["SA_Product", "SA_Overview", "SA_Activity"],
    }),
    rejectSAProduct: b.mutation<ApiSuccess<SAProductSummary>, SAReasonRequest>({
      query: ({ id, ...data }) => ({ url: R.productReject(id), method: "POST", data }),
      invalidatesTags: ["SA_Product", "SA_Overview", "SA_Activity"],
    }),
    setSAProductStatus: b.mutation<ApiSuccess<SAProductSummary>, SAStatusRequest>({
      query: ({ id, ...data }) => ({ url: R.productStatus(id), method: "PATCH", data }),
      invalidatesTags: ["SA_Product", "SA_Overview", "SA_Activity"],
    }),
    listSACategories: b.query<ApiSuccess<SACategory[]>, void>({
      query: () => ({ url: R.categories }),
      providesTags: ["SA_Category"],
    }),
    createSACategory: b.mutation<ApiSuccess<SACategory>, SACategoryInput>({
      query: (data) => ({ url: R.categories, method: "POST", data }),
      invalidatesTags: ["SA_Category", "SA_Activity"],
    }),
    deleteSACategory: b.mutation<ApiSuccess<{ id: string }>, string>({
      query: (id) => ({ url: R.category(id), method: "DELETE" }),
      invalidatesTags: ["SA_Category", "SA_Activity"],
    }),
    uploadSAImage: b.mutation<ApiSuccess<{ url: string }>, File>({
      query: (file) => {
        const form = new FormData();
        form.append("file", file);
        return { url: "/upload", method: "POST", data: form };
      },
    }),
    updateSACategory: b.mutation<ApiSuccess<SACategory>, SACategoryInput & { id: string }>({
      query: ({ id, ...data }) => ({ url: R.category(id), method: "PATCH", data }),
      invalidatesTags: ["SA_Category", "SA_Activity"],
    }),

    /* Orders and payments */
    listSAOrders: b.query<List<SAOrderSummary>, SAListParams | void>({
      query: (params) => ({ url: R.orders, params: params ?? undefined }),
      providesTags: ["SA_Order"],
    }),
    listSATransactions: b.query<List<SATransaction>, SAListParams | void>({
      query: (params) => ({ url: R.transactions, params: params ?? undefined }),
      providesTags: ["SA_Transaction"],
    }),
    /** Asks the BACKEND to re-check with the provider. The browser never sets a payment status. */
    verifySATransaction: b.mutation<ApiSuccess<SATransaction>, { id: string }>({
      query: ({ id }) => ({ url: R.transactionVerify(id), method: "POST" }),
      invalidatesTags: ["SA_Transaction", "SA_Order", "SA_Overview", "SA_Activity"],
    }),

    /* Settings and audit */
    getSASettings: b.query<ApiSuccess<SASettings>, void>({
      query: () => ({ url: R.settings }),
      providesTags: ["SA_Settings"],
    }),
    updateSASettings: b.mutation<ApiSuccess<SASettings>, Partial<SASettings> & { reason: string }>({
      query: (data) => ({ url: R.settings, method: "PATCH", data }),
      invalidatesTags: ["SA_Settings", "SA_Activity"],
    }),
    listSAActivityLogs: b.query<List<SAActivityLog>, SAListParams | void>({
      query: (params) => ({ url: R.activityLogs, params: params ?? undefined }),
      providesTags: ["SA_Activity"],
    }),
  }),
});

export const {
  useGetSAOverviewQuery,
  useListSAUsersQuery,
  useGetSAUserQuery,
  useSetSAUserStatusMutation,
  useListSAStoreOwnersQuery,
  useGetSAStoreOwnerQuery,
  useReviewSAStoreDocumentMutation,
  useRequestSAStoreInfoMutation,
  useSetSAStoreCommissionMutation,
  useListSARefundsQuery,
  useApproveSARefundMutation,
  useRejectSARefundMutation,
  useListSADispatchAccountsQuery,
  useCreateSADispatchAccountMutation,
  useUpdateSADispatchAccountMutation,
  useListSADispatchCompaniesQuery,
  useCreateSADispatchCompanyMutation,
  useUpdateSADispatchCompanyMutation,
  useGetSADispatchPayoutSummaryQuery,
  useListSADispatchPayoutsQuery,
  useGetSADispatchPayoutQuery,
  useApproveSADispatchPayoutMutation,
  useRejectSADispatchPayoutMutation,
  useMarkSADispatchPayoutPaidMutation,
  useMarkSADispatchPayoutFailedMutation,
  useGetSAPayoutSummaryQuery,
  useListSAPayoutsQuery,
  useGetSAPayoutQuery,
  useApproveSAPayoutMutation,
  useRejectSAPayoutMutation,
  useMarkSAPayoutPaidMutation,
  useMarkSAPayoutFailedMutation,
  useSetSAStoreOwnerStatusMutation,
  useListSAStoresQuery,
  useGetSAStoreQuery,
  useApproveSAStoreMutation,
  useRejectSAStoreMutation,
  useSetSAStoreStatusMutation,
  useListSAProductsQuery,
  useApproveSAProductMutation,
  useRejectSAProductMutation,
  useSetSAProductStatusMutation,
  useListSACategoriesQuery,
  useCreateSACategoryMutation,
  useUpdateSACategoryMutation,
  useDeleteSACategoryMutation,
  useUploadSAImageMutation,
  useListSAOrdersQuery,
  useListSATransactionsQuery,
  useVerifySATransactionMutation,
  useGetSASettingsQuery,
  useUpdateSASettingsMutation,
  useListSAActivityLogsQuery,
} = superAdminApi;
