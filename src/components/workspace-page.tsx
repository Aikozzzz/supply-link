import { loadWorkspace } from "@/lib/workspace";
import { canAccess } from "@/lib/domain";
import { redirect, notFound } from "next/navigation";
import { Workspace } from "./workspace";
import { WorkspaceQueryProvider } from "./workspace-query-provider";
import { portalHome } from "@/lib/portals";
import type { Role } from "@/lib/domain";
export async function WorkspacePage({
  section,
  role,
  requiredRole,
  branchId,
  restoreOrderId,
  planningBranchId,
  historyView = false,
}: {
  section: string;
  role?: string;
  requiredRole?: Role;
  branchId?: string;
  restoreOrderId?: string;
  planningBranchId?: string;
  historyView?: boolean;
}) {
  const result = await loadWorkspace(
    role,
    requiredRole,
    historyView
      ? { status: "Done" }
      : restoreOrderId
        ? { orderId: restoreOrderId }
        : undefined,
  );
  if (restoreOrderId && !result.data.selectedOrder) notFound();
  if (!canAccess(result.viewer.role, section))
    redirect(portalHome(result.viewer.role));
  if (branchId && !result.data.branches.some((b) => b.id === branchId))
    notFound();
  if (
    planningBranchId &&
    !result.data.branches.some((b) => b.id === planningBranchId)
  )
    notFound();
  return (
    <WorkspaceQueryProvider
      key={`${result.viewer.id}:${result.viewer.role}:${result.demo}`}
    >
      <Workspace
        key={branchId ?? `${section}:${historyView}:${restoreOrderId ?? ""}`}
        {...result}
        section={section}
        historyView={historyView}
        branchId={branchId}
        restoreOrderId={restoreOrderId}
        planningBranchId={planningBranchId}
      />
    </WorkspaceQueryProvider>
  );
}
