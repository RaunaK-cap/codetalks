/* Public origin of the web app. Override per environment with NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://codetalks.raunakk.xyz").replace(/\/$/, "");

export const SITE_NAME = "CodeTalk";
export const SITE_TITLE = "CodeTalk: mock interviews about your own code";
export const SITE_DESCRIPTION =
  "A five-minute voice mock interview built from your GitHub and LinkedIn. The questions cite your files. The report quotes your answers.";
