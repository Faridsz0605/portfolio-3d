import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False while rendering the static HTML and hydrating it, true afterwards. */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
