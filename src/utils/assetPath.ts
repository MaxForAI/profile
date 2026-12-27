// The document base points at the site root on both home and detail pages.
export const assetPath = (path: string) => './' + path.replace(/^\/+/, '');
