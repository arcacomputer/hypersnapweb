import { createTracker } from "./track-action";

export const trackAction = createTracker(
  import.meta.env.PUBLIC_POSTHOG_PROJECT_TOKEN,
  import.meta.env.PUBLIC_POSTHOG_HOST,
);
