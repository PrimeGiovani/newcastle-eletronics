/** YouTube links stored alongside product images (product_images.url) become video slides in the gallery. */
const YT = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;

/** The 11-character video id, or null if the link isn't a YouTube video. */
export const youTubeId = (url: string): string | null => url.match(YT)?.[1] ?? null;
export const isVideoUrl = (url: string) => youTubeId(url) !== null;
/** Canonical form we store, whatever link was pasted (share link, Shorts, embed…). */
export const youTubeWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const youTubeThumb = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
/** Muted, looping autoplay without the YouTube branding overlay; plays inline on iPhones. */
export const youTubeEmbed = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&playsinline=1&rel=0&modestbranding=1`;

/** Splits stored media into photos and video links. */
export function splitMedia(urls: string[]) {
  const images: string[] = [],
    videos: string[] = [];
  for (const u of urls) (isVideoUrl(u) ? videos : images).push(u);
  return { images, videos };
}
