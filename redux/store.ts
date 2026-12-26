import { configureStore } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import baseApi from "./slices/baseApi";
import cartReducer from "./slices/cartSlice";

/**
 * A new store is created per browser session by <ReduxProvider />
 * (the pattern recommended for the Next.js App Router), never a shared global.
 */
export const makeStore = () => {
  const store = configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      cart: cartReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(baseApi.middleware),
  });
  // Lets screens refetch when someone comes back to the tab.
  if (typeof window !== "undefined") setupListeners(store.dispatch);
  return store;
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];