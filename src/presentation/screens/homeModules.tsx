import type { ReactNode } from "react";
import { DashboardUniversidades } from "../components/DashboardUniversidades/DasboardUniversidades";
import { ButtonAdd } from "../components/ButtonAdd/ButtonAdd";
import { DashboardCrowfunding } from "../components/DashboardCrowfunding/DashboardCrowfunding";
import { ButtonAddCrowfunding } from "../components/ButtonAddCrowfunding/ButtonAddCrowfunding";
import { DashboardCapitalVentures } from "../components/DashboardCapitalVentures/DashboardCapitalVentures";
import { ButtonAddCapitalVentures } from "../components/ButtonAddCV/ButtonAddCapitalVenture";
import { DashboardPlataformas } from "../components/DashboardPlataformas/DashboardPlataformas";
import { ButtonAddPlataformas } from "../components/ButtonAddPlataformas/ButtonAddPlataformas";
import { DashboardOrganismos } from "../components/DashboardOrganismosEstados/DasboardOrganismosEstados";
import { ButtonAddOrganismoEstado } from "../components/ButtonAddOrganismos/ButtonAddOrganismos";
import { DashboardIncubadoras } from "../components/DashboardIncubadoras/DashboardIncubadoras";
import { DashboardEventos } from "../components/DashboardEventos/DashboardEventos";
import { DashboardFondosPrivateEquity } from "../components/DashboardFondosPrivateEquity/DashboardFondosPrivateEquity";
import { DashboardProveedoresServicios } from "../components/DashboardProveedoresServicios/DashboardProveedoresServicios";
import { DashboardApoyoEmprendedor } from "../components/DashboardApoyoEmprendedor/DashboardApoyoEmprendedor";
import { EVENTS_MODULE_SLUG, buildHomeModulePath } from "./homeModuleRoutes";

export interface HomeModule {
  /** URL segment of the module under `/Home`. See `homeModuleRoutes`. */
  slug: string;
  label: string;
  render: (canWrite: boolean) => ReactNode;
}

export const HOME_MODULES: HomeModule[] = [
  {
    slug: "universidades",
    label: "Universidades",
    render: (canWrite) => (
      <>
        <DashboardUniversidades canWrite={canWrite} />
        <ButtonAdd canWrite={canWrite} />
      </>
    ),
  },
  {
    slug: "financiamiento-colectivo",
    label: "Financiamiento colectivo",
    render: (canWrite) => (
      <>
        <DashboardCrowfunding canWrite={canWrite} />
        <ButtonAddCrowfunding canWrite={canWrite} />
      </>
    ),
  },
  {
    slug: "capital-de-riesgo",
    label: "Capital de riesgo",
    render: (canWrite) => (
      <>
        <DashboardCapitalVentures canWrite={canWrite} />
        <ButtonAddCapitalVentures canWrite={canWrite} />
      </>
    ),
  },
  {
    slug: "plataformas",
    label: "Plataformas",
    render: (canWrite) => (
      <>
        <DashboardPlataformas canWrite={canWrite} />
        <ButtonAddPlataformas canWrite={canWrite} />
      </>
    ),
  },
  {
    slug: "organismos-estatales",
    label: "Organismos estatales",
    render: (canWrite) => (
      <>
        <DashboardOrganismos canWrite={canWrite} />
        <ButtonAddOrganismoEstado canWrite={canWrite} />
      </>
    ),
  },
  {
    slug: "private-equity",
    label: "Private equity y otros vehiculos",
    render: () => <DashboardFondosPrivateEquity />,
  },
  {
    slug: "apoyo-emprendedor",
    label: "Apoyo al emprendedor",
    render: () => <DashboardApoyoEmprendedor />,
  },
  {
    slug: "proveedores-servicios",
    label: "Proveedores de servicios",
    render: () => <DashboardProveedoresServicios />,
  },
  {
    slug: "incubadoras",
    label: "Incubadoras",
    render: () => <DashboardIncubadoras />,
  },
  {
    slug: EVENTS_MODULE_SLUG,
    label: "Eventos",
    render: () => <DashboardEventos />,
  },
];

export const DEFAULT_HOME_MODULE = HOME_MODULES[0];

export const DEFAULT_HOME_MODULE_PATH = buildHomeModulePath(DEFAULT_HOME_MODULE.slug);

export const findHomeModule = (slug: string | undefined): HomeModule | undefined =>
  HOME_MODULES.find((module) => module.slug === slug);
