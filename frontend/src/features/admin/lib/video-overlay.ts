export type RenderedVideoRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/**
 * Computes the part of the video element actually covered by the video content.
 * The camera view uses object-contain, so letterboxing must be mirrored on the canvas.
 */
export function getRenderedVideoRect(video: HTMLVideoElement): RenderedVideoRect {
  const videoWidth = video.videoWidth;
  const videoHeight = video.videoHeight;
  const elementWidth = video.clientWidth;
  const elementHeight = video.clientHeight;

  if (!videoWidth || !videoHeight || !elementWidth || !elementHeight) {
    return { x: 0, y: 0, width: elementWidth, height: elementHeight };
  }

  const videoRatio = videoWidth / videoHeight;
  const elementRatio = elementWidth / elementHeight;

  let width = elementWidth;
  let height = elementHeight;
  let x = 0;
  let y = 0;

  if (elementRatio > videoRatio) {
    height = elementHeight;
    width = height * videoRatio;
    x = (elementWidth - width) / 2;
  } else {
    width = elementWidth;
    height = width / videoRatio;
    y = (elementHeight - height) / 2;
  }

  return { x, y, width, height };
}
