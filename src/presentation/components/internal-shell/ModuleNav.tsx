import { NavLink } from "react-router-dom";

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
  return (
    <nav aria-label="Módulos internos">
      <ul className="scroll-strip -mx-4 flex snap-x gap-2 overflow-x-auto px-4 lg:mx-0 lg:snap-none lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
        {modules.map((module) => (
          <li key={module.slug} className="shrink-0 snap-start lg:shrink">
            <NavLink
              to={`${basePath}/${module.slug}`}
              end
              className={({ isActive }) =>
                `flex min-h-11 items-center rounded-full px-4 py-2.5 text-sm font-medium whitespace-nowrap transition lg:w-full lg:whitespace-normal lg:rounded-xl lg:py-2 ${FOCUS_RING} ${
                  isActive
                    ? "bg-[var(--color-brand)] text-[color:var(--color-brand-contrast)]"
                    : "text-[color:var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[color:var(--color-text)]"
                }`
              }
            >
              {module.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
};
