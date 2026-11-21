import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { analyzeEvidenceFreshness } from '@/lib/evidence-freshness';
import { FactsView } from '@/components/dashboard/FactsView';

export const dynamic = 'force-dynamic';

export default async function FactsPage() {
  const { workspaceId } = await requireUserWorkspace();

  const [facts, drafts] = await Promise.all([
    prisma.fact.findMany({
      where: { workspaceId },
      orderBy: { id: 'desc' },
    }),
    prisma.content.findMany({
      where: { workspaceId },
      select: {
        id: true,
        title: true,
        bodyText: true,
        status: true,
      },
      orderBy: { id: 'desc' },
      take: 40,
    }),
  ]);

  const freshnessSummary = analyzeEvidenceFreshness(facts, drafts);

  return (
    <FactsView
      initialFacts={freshnessSummary.enrichedFacts}
      initialDrafts={drafts}
    />
  );
}
