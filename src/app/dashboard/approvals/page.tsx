import { getApprovalWorkspaceData } from '@/app/actions/approvals';
import { ApprovalsView } from '@/components/dashboard/ApprovalsView';
import { requireUserWorkspace } from '@/lib/workspace';
import { canApproveContent } from '@/lib/roles';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface ApprovalsPageProps {
  searchParams?: Promise<{ contentId?: string }> | { contentId?: string };
}

export default async function ApprovalsPage({ searchParams }: ApprovalsPageProps) {
  const context = await requireUserWorkspace();
  if (!canApproveContent(context.role)) redirect('/dashboard');
  const params = searchParams ? await Promise.resolve(searchParams) : {};
  const data = await getApprovalWorkspaceData();
  const initialQueue = params.contentId
    ? data.pendingQueue.filter((item) => item.id === params.contentId)
    : data.pendingQueue;

  return (
    <ApprovalsView
      initialQueue={initialQueue}
      initialHistory={data.historyItems}
      workspaceName={data.workspaceName}
      reviewerEmail={data.reviewerEmail}
      currentUserId={context.userId}
    />
  );
}
