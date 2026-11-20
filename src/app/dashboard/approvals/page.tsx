import { getApprovalWorkspaceData } from '@/app/actions/approvals';
import { ApprovalsView } from '@/components/dashboard/ApprovalsView';

export const dynamic = 'force-dynamic';

export default async function ApprovalsPage() {
  const data = await getApprovalWorkspaceData();

  return (
    <ApprovalsView
      initialQueue={data.pendingQueue}
      initialHistory={data.historyItems}
      workspaceName={data.workspaceName}
      reviewerEmail={data.reviewerEmail}
    />
  );
}
