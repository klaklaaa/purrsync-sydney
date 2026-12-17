export function resolveCatImageSrc(url?: string | null): string {
  if (!url) return "/images/default-cat-placeholder.png";
  if (url.startsWith("/")) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return `/api/image-proxy?url=${encodeURIComponent(url)}`;
  }
  return "/images/default-cat-placeholder.png";
}
