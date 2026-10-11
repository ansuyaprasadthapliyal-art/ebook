/**
 * Layout and container query responsive engine for Liréa Reader.
 * Decides single vs two-page spread purely by container dimensions and aspect ratio.
 * Zero user-agent or device sniffing.
 */

export function computeResponsiveLayout(containerWidth, containerHeight, userScrollMode = false) {
  const width = Math.max(1, containerWidth || (typeof window !== 'undefined' ? window.innerWidth : 1024));
  const height = Math.max(1, containerHeight || (typeof window !== 'undefined' ? window.innerHeight : 768));
  const aspectRatio = width / height;

  if (userScrollMode) {
    return {
      spreadLayout: 'single',
      readerMode: 'scroll',
      isTwoPage: false,
      aspectRatio,
      width,
      height,
      maxContentWidth: Math.min(840, width - 32)
    };
  }

  // Pure container geometry rules:
  // 1. Phone portrait & landscape (width < 760) -> Single page
  // 2. Tablet portrait (aspect ratio < 1.15) -> Single page
  // 3. Tablet landscape & Desktop (width >= 760 && aspect >= 1.15) -> Two-page spread
  // 4. Ultra-wide screens (width > 1600) -> Two-page spread, centered with capped max width (1440px)
  const isTwoPage = width >= 760 && aspectRatio >= 1.15;
  const spreadLayout = isTwoPage ? 'spread' : 'single';

  const maxContentWidth = isTwoPage
    ? Math.min(1440, width - 48) // Cap ultra-wide spread width to 1440px
    : Math.min(760, width - 32);  // Cap single page width to 760px

  return {
    spreadLayout,
    readerMode: 'paginated',
    isTwoPage,
    aspectRatio,
    width,
    height,
    maxContentWidth
  };
}

export function applyLayoutToDOM(elements, layoutState) {
  const { readerModal, spreadStage, scrollArea } = elements;
  if (!readerModal) return;

  readerModal.dataset.spreadLayout = layoutState.spreadLayout;
  readerModal.dataset.readerMode = layoutState.readerMode;

  if (spreadStage) {
    spreadStage.dataset.spreadLayout = layoutState.spreadLayout;
    spreadStage.style.maxWidth = `${layoutState.maxContentWidth}px`;
  }

  if (scrollArea) {
    scrollArea.dataset.readerMode = layoutState.readerMode;
  }
}
