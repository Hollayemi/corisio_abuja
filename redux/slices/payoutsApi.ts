import type { ApiSuccess } from "../types/api";
import type { Paginated } from "../types/inventory";
import type {
  Bank,
  BankAccount,
  EarningLine,
  EarningsParams,
  Payout,
  PayoutListParams,
  PayoutSummary,
  RequestPayoutRequest,
  ResolveBankAccountRequest,
  ResolvedBankAccount,
  SaveBankAccountRequest,
} from "../types/storeReview";
import baseApi from "./baseApi";

export const PAYOUT_ROUTES = {
  summary: (storeId: string) => `/stores/${storeId}/payouts/summary`,
  list: (storeId: string) => `/stores/${storeId}/payouts`,
  earnings: (storeId: string) => `/stores/${storeId}/payouts/earnings`,
  bankAccount: (storeId: string) => `/stores/${storeId}/payouts/bank-account`,
  resolveAccount: (storeId: string) => `/stores/${storeId}/payouts/bank-account/resolve`,
  banks: "/payouts/banks",
} as const;

/**
 * Earnings and withdrawals (what the store owner sees).
 *  ── GET  /stores/:storeId/payouts/summary       getPayoutSummary
 *  ── GET  /stores/:storeId/payouts               listPayouts        (withdrawals)
 *  ── POST /stores/:storeId/payouts               requestPayout
 *  ── GET  /stores/:storeId/payouts/earnings      listEarnings       (money per order)
 *  ── POST /stores/:storeId/payouts/bank-account/resolve  resolveBankAccount (looks up the holder's name, saves nothing)
 *  ── PUT  /stores/:storeId/payouts/bank-account  saveBankAccount    (server re-resolves the name itself)
 *  ── GET  /payouts/banks                         listBanks
 */
export const payoutsApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getPayoutSummary: b.query<ApiSuccess<PayoutSummary>, string>({
      query: (storeId) => ({ url: PAYOUT_ROUTES.summary(storeId) }),
      providesTags: (_r, _e, storeId) => [{ type: "PayoutSummary", id: storeId }],
    }),
    listPayouts: b.query<ApiSuccess<Paginated<Payout>>, PayoutListParams>({
      query: ({ storeId, ...params }) => ({ url: PAYOUT_ROUTES.list(storeId), params }),
      providesTags: ["Payouts"],
    }),
    listEarnings: b.query<ApiSuccess<Paginated<EarningLine>>, EarningsParams>({
      query: ({ storeId, ...params }) => ({ url: PAYOUT_ROUTES.earnings(storeId), params }),
      providesTags: ["Earnings"],
    }),
    requestPayout: b.mutation<ApiSuccess<Payout>, RequestPayoutRequest>({
      query: ({ storeId, ...data }) => ({ url: PAYOUT_ROUTES.list(storeId), method: "POST", data }),
      invalidatesTags: (_r, _e, { storeId }) => ["Payouts", { type: "PayoutSummary", id: storeId }],
    }),
    saveBankAccount: b.mutation<ApiSuccess<BankAccount>, SaveBankAccountRequest>({
      query: ({ storeId, ...data }) => ({ url: PAYOUT_ROUTES.bankAccount(storeId), method: "PUT", data }),
      invalidatesTags: (_r, _e, { storeId }) => [{ type: "PayoutSummary", id: storeId }],
    }),
    resolveBankAccount: b.mutation<ApiSuccess<ResolvedBankAccount>, ResolveBankAccountRequest>({
      query: ({ storeId, ...data }) => ({ url: PAYOUT_ROUTES.resolveAccount(storeId), method: "POST", data }),
    }),
    listBanks: b.query<ApiSuccess<Bank[]>, void>({
      query: () => ({ url: PAYOUT_ROUTES.banks }),
    }),
  }),
});

export const {
  useGetPayoutSummaryQuery,
  useListPayoutsQuery,
  useListEarningsQuery,
  useRequestPayoutMutation,
  useSaveBankAccountMutation,
  useResolveBankAccountMutation,
  useListBanksQuery,
} = payoutsApi;
