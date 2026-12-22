import { toFormData } from "@/app/utils/to-form-data";
import type { ApiSuccess } from "../types/api";
import type { StoreVerification, UploadDocumentRequest, DocumentType } from "../types/storeReview";
import baseApi from "./baseApi";

export const STORE_REVIEW_ROUTES = {
  verification: (storeId: string) => `/stores/${storeId}/verification`,
  documents: (storeId: string) => `/stores/${storeId}/verification/documents`,
  document: (storeId: string, type: DocumentType) => `/stores/${storeId}/verification/documents/${type}`,
  submit: (storeId: string) => `/stores/${storeId}/verification/submit`,
} as const;

/**
 * Store verification (what the owner sees).
 *  ── GET    /stores/:storeId/verification                      getStoreVerification
 *  ── POST   /stores/:storeId/verification/documents (multipart) uploadVerificationDocument
 *  ── DELETE /stores/:storeId/verification/documents/:type       removeVerificationDocument
 *  ── POST   /stores/:storeId/verification/submit                submitVerification
 */
export const storeReviewApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getStoreVerification: b.query<ApiSuccess<StoreVerification>, string>({
      query: (storeId) => ({ url: STORE_REVIEW_ROUTES.verification(storeId) }),
      providesTags: (_r, _e, storeId) => [{ type: "StoreVerification", id: storeId }],
    }),
    uploadVerificationDocument: b.mutation<ApiSuccess<StoreVerification>, UploadDocumentRequest>({
      query: ({ storeId, type, file }) => ({
        url: STORE_REVIEW_ROUTES.documents(storeId),
        method: "POST",
        data: toFormData({ type, file }),
      }),
      invalidatesTags: (_r, _e, { storeId }) => [{ type: "StoreVerification", id: storeId }],
    }),
    removeVerificationDocument: b.mutation<ApiSuccess<StoreVerification>, { storeId: string; type: DocumentType }>({
      query: ({ storeId, type }) => ({ url: STORE_REVIEW_ROUTES.document(storeId, type), method: "DELETE" }),
      invalidatesTags: (_r, _e, { storeId }) => [{ type: "StoreVerification", id: storeId }],
    }),
    submitVerification: b.mutation<ApiSuccess<StoreVerification>, string>({
      query: (storeId) => ({ url: STORE_REVIEW_ROUTES.submit(storeId), method: "POST" }),
      invalidatesTags: (_r, _e, storeId) => [{ type: "StoreVerification", id: storeId }, "Auth"],
    }),
  }),
});

export const {
  useGetStoreVerificationQuery,
  useUploadVerificationDocumentMutation,
  useRemoveVerificationDocumentMutation,
  useSubmitVerificationMutation,
} = storeReviewApi;
