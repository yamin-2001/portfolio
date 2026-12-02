import '@testing-library/jest-dom/vitest';

// jsdom does not implement the <dialog> modal API. The lightbox uses a
// native <dialog> so it gets focus trapping and Escape-to-close for free, so
// the tests need a stand-in for showModal()/close().
if (typeof HTMLDialogElement !== 'undefined') {
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.open = true;
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  }
}

// jsdom has no IntersectionObserver either. The `useInView` hook falls back
// to "always visible" when the API is missing, which schedules a state
// update outside `act()` and leaves the tests noisy. A stand-in that never
// reports an intersection keeps the hook's real code path — the observer
// branch — and the diagrams stay hidden, exactly as they are on a page that
// has not been scrolled to yet.
if (typeof globalThis.IntersectionObserver === 'undefined') {
  class NoIntersectionObserver implements IntersectionObserver {
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds = [0];
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }
  globalThis.IntersectionObserver =
    NoIntersectionObserver as unknown as typeof IntersectionObserver;
}
