export const SITEMAP_BATCH_SIZE: 5000;
export function getSitemapPath(path: string): string;
export function generateSitemap(_req: any, start?: number, size?: number, path?: string): Buffer | any;
export function generateSitemapIndex(_req: any, gzip?: boolean, path?: string): string | Buffer | any;
