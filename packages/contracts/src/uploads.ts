// Its own file, without Zod, so pages can read the switch and stay small.

/**
 * Resume and LinkedIn uploads. Off: the API refuses new uploads, the web app disables the controls,
 * and new interviews are built from GitHub only. Anything already saved is kept. Set to true to bring them back.
 */
export const UPLOADS_ENABLED: boolean = false;
