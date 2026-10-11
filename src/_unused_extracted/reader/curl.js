/**
 * 3D Cylindrical Page Curl & Animation Engine
 * Google Play Books inspired realistic 3D cylinder roll and shader lighting.
 */
import { state } from '../state.js';

export let activeCurlDirection = null;
export let activeCurlProgress = 0;
export let isAnimatingPageTurn = false;
export let preparedTurnDirection = null;
export let preparedTargetPage = null;

export function isPhysicsEnabled() {
  if (state.readerSettings.physics === 'off') return false;
  if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  return true;
}

export function clearPageCurlStyles() {
  const readerContentEl = document.getElementById('reader-content');
  const underlaySpread = document.getElementById('gpb-underlay-spread');
  const leftPageEl = document.getElementById('reader-page-left');
  const rightPageEl = document.getElementById('reader-page-right');
  const peelingLeaf = document.getElementById('lirea-peeling-leaf');
  const cylinderClone = document.getElementById('lirea-leaf-content-clone');
  const curlShadow = document.getElementById('lirea-curl-shadow');

  if (readerContentEl) {
    readerContentEl.style.clipPath = '';
    readerContentEl.style.transform = '';
  }
  if (underlaySpread) {
    underlaySpread.classList.remove('is-active');
    underlaySpread.style.transform = '';
  }
  if (leftPageEl) {
    leftPageEl.style.clipPath = '';
    leftPageEl.classList.remove('page-settling');
  }
  if (rightPageEl) {
    rightPageEl.style.clipPath = '';
    rightPageEl.classList.remove('page-settling');
  }
  if (peelingLeaf) {
    peelingLeaf.classList.remove('is-active', 'is-settling');
    peelingLeaf.style.opacity = '';
    peelingLeaf.style.left = '';
    peelingLeaf.style.width = '';
    peelingLeaf.style.transform = '';
    peelingLeaf.style.background = '';
    peelingLeaf.style.boxShadow = '';
  }
  if (cylinderClone) {
    cylinderClone.style.transform = '';
    cylinderClone.style.left = '';
    cylinderClone.style.width = '';
  }
  if (curlShadow) {
    curlShadow.classList.remove('is-active', 'is-settling');
    curlShadow.style.opacity = '';
    curlShadow.style.left = '';
    curlShadow.style.width = '';
    curlShadow.style.background = '';
  }
  activeCurlDirection = null;
  activeCurlProgress = 0;
  preparedTurnDirection = null;
  preparedTargetPage = null;
}
