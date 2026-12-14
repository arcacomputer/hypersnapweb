type Action = "command_copied" | "node_info_analyzed";
type Client = typeof import("posthog-js/dist/module.no-external").default;

export function createTracker(
  token: string | undefined,
  host: string | undefined,
  load = async () => (await import("posthog-js/dist/module.no-external")).default,
) {
  let ready: Promise<Client> | undefined;
  return (event: Action): void => {
    if (!token?.trim() || !host || typeof window === "undefined") return;
    if (navigator.doNotTrack === "1" ||
        ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true)) return;
    if (!/^https:\/\/(us|eu)\.i\.posthog\.com\/?$/.test(host)) return;

    // An analytics failure must never change clipboard or input handling.
    ready ??= load().then((client) => {
      client.init(token, {
        api_host: host,
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_exceptions: false,
        disable_session_recording: true,
        disable_surveys: true,
        persistence: "memory",
        person_profiles: "never",
        respect_dnt: true,
      });
      return client;
    });
    void ready.then((client) => client.capture(event)).catch(() => {
      ready = undefined;
    });
  };
}
