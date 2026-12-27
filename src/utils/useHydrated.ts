import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// The first render must match the static page, even on a reload with history state.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
