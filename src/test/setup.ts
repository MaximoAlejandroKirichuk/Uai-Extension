import "@testing-library/jest-dom/vitest";

// Date formatting is timezone-sensitive: a date-only value such as
// "2026-12-10" prints as the day before in any zone west of UTC. Pin the
// suite to the zone the portal is read in so the expectations do not depend
// on the machine running them.
process.env.TZ = "America/Buenos_Aires";
