// Fixtures are opt-in so a missing session cannot silently enable a dashboard.
export const demoMode = import.meta.env.DEV && import.meta.env["VITE_DEMO_MODE"] === "true";
