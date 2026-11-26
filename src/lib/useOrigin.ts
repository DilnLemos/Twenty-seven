import { useSyncExternalStore } from 'react';
import { site } from '../config/site';

const noop = () => () => {};

/** Origen para enlaces en mensajes: el del navegador tras hidratar, el del sitio en el servidor. */
export function useOrigin(): string {
  return useSyncExternalStore(noop, () => window.location.origin, () => site.url);
}
