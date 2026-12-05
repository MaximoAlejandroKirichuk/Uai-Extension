import { useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { scrollIntoViewWithMotionPreference } from "./scrollMotion";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]";

export interface ModuleNavItem {
  slug: string;
  label: string;
}

interface ModuleNavProps {
  modules: ModuleNavItem[];
  /** Absolute path the module slugs are appended to, without a trailing slash. */
  basePath: string;
}

/**
 * Module navigation for the internal portal. The modules are links so the
 * active one lives in the URL: it can be shared, reloaded and walked with the
 * browser history, and the current item is announced with `aria-current`.
 *
 * Below `lg` the list is a horizontal touch strip so the records stay close to
 * the top of the viewport; from `lg` it is a persistent side column.
 */
export const ModuleNav = ({ modules, basePath }: ModuleNavProps) => {
  const { pathname } = useLocation();
  const stripRef = useRef<HTMLUListElement>(null);

  // Nine of the ten modules start off-screen on a phone, so the chip of the
  // module that is open has to be brought back into the strip: opening one from
  // the far end otherwise leaves the reader looking at a strip that shows no
  // active chip at all. `block: "nearest"` keeps this to the horizontal axis,
  // so bringing a chip back never scrolls the page away from the records.
  useEffect(() => {
    const activeChip = stripRef.current?.querySelector('[aria-current="page"]');

    scrollIntoViewWithMotionPreference(activeChip, {
      inline: "center",
      block: "nearest",
    });
  }, [pathname]);

  return (
    <nav aria-label="Módulos internos">
      <ul
        ref={stripRef}
        className="scroll-strip -mx-4 flex snap-x gap-2 overflow-x-auto px-4 lg:mx-0 lg:snap-none lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0"
      >
        {modules.map((module) => (
          <li key={module.slug} className="shrink-0 snap-start lg:shrink">
            <NavLink
              to={`${basePath}/${module.slug}`}
              end
              className={({ isActive }) =>
                `flex min-h-11 items-center rounded-full px-4 py-2.5 text-sm whitespace-nowrap transition lg:w-full lg:whitespace-normal lg:rounded-xl lg:py-2 ${FOCUS_RING} ${
                  isActive
                    ? "font-semibold bg-[var(--color-brand)] text-[color:var(--color-brand-contrast)]"
                    : "font-medium text-[color:var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[color:var(--color-text)]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* The brand fill is the obvious mark of the open module, but
                      it is the only one: a dot and a heavier label keep the
                      chip readable where the fill is not, on a monochrome
                      screen or for a reader who cannot separate the two
                      colours. */}
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="mr-2 size-1.5 shrink-0 rounded-full bg-current"
                    />
                  ) : null}
                  {module.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
