const photoPrefix = "/media/team-photo/";

export const teamPhotoPathPattern = /^\/media\/team-photo\/team\/[A-Za-z0-9._~-]+$/;
export const teamBlobPathPattern = /^team\/[A-Za-z0-9._~-]+$/;

export function teamPhotoPath(pathname: string) {
  return `${photoPrefix}${pathname.replace(/^\/+/, "")}`;
}

/** Turn a stored photo reference into a URL the browser can load. */
export function teamPhotoSrc(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith(photoPrefix)) return url;
  try {
    const parsed = new URL(url);
    const pathname = parsed.pathname.replace(/^\/+/, "");
    if (parsed.hostname.endsWith(".blob.vercel-storage.com") && pathname.startsWith("team/")) {
      return `${photoPrefix}${pathname}`;
    }
  } catch {
    return url;
  }
  return url;
}
