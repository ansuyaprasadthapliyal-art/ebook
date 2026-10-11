/**
 * Reader Interactive Touch, Pointer Drag & Gesture Engine
 * Handles fluid page-turning gestures, swipe detection, and text selection safety.
 */
import { state } from '../state.js';

let dragStartX = null;
let dragStartY = null;
let dragStartTime = 0;
let pointerMoved = false;
let dragAllowed = false;
let rawPointerDownX = null;
let rawPointerDownY = null;
let didDragPointer = false;

export function startInteractiveDrag(clientX, clientY, targetEl, isTouch) {
  if (!state.currentBook) return;
  rawPointerDownX = clientX;
  rawPointerDownY = clientY;
  didDragPointer = false;
  dragStartX = clientX;
  dragStartY = clientY;
  dragStartTime = performance.now();
  pointerMoved = false;

  if (isTouch) {
    dragAllowed = true;
    return;
  }

  const onEdgeBtn = Boolean(targetEl && targetEl.closest('.lirea-edge-zone'));
  const onTextNode = Boolean(
    targetEl &&
    targetEl.closest('.lirea-page-body, p, h1, h2, h3, blockquote, mark, span, em, strong, button, a')
  );
  dragAllowed = onEdgeBtn || !onTextNode;
}

export function resetDragState() {
  dragStartX = null;
  dragStartY = null;
  dragStartTime = 0;
  pointerMoved = false;
  dragAllowed = false;
  rawPointerDownX = null;
  rawPointerDownY = null;
  didDragPointer = false;
}
