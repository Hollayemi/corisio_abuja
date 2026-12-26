import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../config/axiosBaseQuery";

/**
 * The single RTK Query API. Feature files (authApi.ts, cartApi.ts, ...) add
 * their endpoints to it with injectEndpoints(), so there is one reducer and
 * one middleware in the store.
 */
const baseApi = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery(),
    tagTypes: [
    "Orders",
    "Product",
    "Category",
    "InventoryStats",
    "Cart",
    "DeliveryMethods",
    "User",
    "Auth",
    "StoreVerification",
    "Payouts",
    "PayoutSummary",
    "Earnings",
    "BankAccount",
    "SA_Payout",
    "SA_Refund",
      "SA_Dispatch",
    "Dispatch",
    "Riders",
    "SA_Verification",
    "Addresses",
    "Pickers",
    "Promotion",
    "PromotionStats",
    "AdminOrder",
    "AdminOrderStats",
    "AdminCustomer",
    "AdminCustomerStats",
    "MembershipPlan",
    "MembershipProtein",
    "MembershipOptions",
    "MySubscription",
    "AdminDelivery",
    "AdminOverview",
    "AdminTopProducts",
    "Stores",
    "SA_Overview",
    "SA_User",
    "SA_StoreOwner",
    "SA_Store",
    "SA_Product",
    "SA_Category",
    "SA_Order",
    "SA_Transaction",
    "SA_Settings",
    "SA_Activity"
  ],
  endpoints: () => ({}),
});

export default baseApi;
