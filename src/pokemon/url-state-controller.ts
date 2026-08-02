import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { DEFAULT_CATALOG_STATE, parseSearchParams, serializeSearchParams, type CatalogState } from './url-state';

export interface UrlStateHost extends ReactiveControllerHost {
  onUrlStateChange(state: CatalogState): void;
}

/**
 * Thin glue between the pure functions in url-state.ts and the browser:
 * reads the current location on connect/popstate and calls back into the
 * host; pushes new state into the URL without a full navigation. All the
 * actual parse/serialize logic is unit-tested separately, without a DOM.
 */
export class UrlStateController implements ReactiveController {
  #host: UrlStateHost;

  constructor(host: UrlStateHost) {
    this.#host = host;
    host.addController(this);
  }

  hostConnected() {
    window.addEventListener('popstate', this.#onPopState);
  }

  hostDisconnected() {
    window.removeEventListener('popstate', this.#onPopState);
  }

  #onPopState = () => {
    this.#host.onUrlStateChange(this.read());
  };

  read(): CatalogState {
    if (typeof window === 'undefined') return DEFAULT_CATALOG_STATE;
    return parseSearchParams(new URLSearchParams(window.location.search));
  }

  /** Pushes a new history entry so back/forward and deep links both work. */
  push(state: CatalogState) {
    const params = serializeSearchParams(state);
    const search = params.toString();
    const url = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;
    window.history.pushState(state, '', url);
  }
}
