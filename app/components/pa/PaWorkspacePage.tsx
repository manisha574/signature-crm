import DashboardShell from "../DashboardShell";
import NoAccess from "../NoAccess";
import PaWorkspace from "./PaWorkspace";
import { getPaDashboardConfig } from "../../lib/pa-access";
import { paWorkspace } from "../../lib/pa-workspace-data";

export default async function PaWorkspacePage({ pageKey }: { pageKey: string }) {
  const config = await getPaDashboardConfig();
  if (!config) return <NoAccess />;
  const page = paWorkspace[pageKey];
  if (!page) return <NoAccess />;
  const pageConfig = { ...config, topbar: { ...config.topbar, title: page.title } };
  return <DashboardShell config={pageConfig}><PaWorkspace pageKey={pageKey} config={pageConfig} /></DashboardShell>;
}
