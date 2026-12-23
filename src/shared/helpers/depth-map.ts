/** Depth map of a photo: same file name, in /images/depth. */
const depthMapOf = (image: string): string => {
  const name = image.split('/').pop()?.replace(/\.\w+$/, '');
  return `/images/depth/${name}.webp`;
};

export { depthMapOf };
