/**
 * Route vocabulary of the internal portal modules.
 *
 * It is kept apart from the module registry so the screens that only need an
 * address (the event detail back link, for instance) do not pull in every
 * dashboard of the portal.
 *
 * The slugs are part of the shareable address of each module, so they are
 * stable: renaming one breaks every link that was already shared.
 */
export const HOME_BASE_PATH = "/Home";

export const EVENTS_MODULE_SLUG = "eventos";

export const buildHomeModulePath = (slug: string) => `${HOME_BASE_PATH}/${slug}`;
