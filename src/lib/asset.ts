/** Resolves a file from /public against the build's base path. */
const env = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env) ?? {};
export const asset = (path: string) => path.startsWith('data:') ? path : `${(env.BASE_URL ?? '/').replace(/\/$/, '')}${path}`;
