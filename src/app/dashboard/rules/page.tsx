import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { extractFlaggedPhraseFromExplanation } from '@/lib/redline';
import {
  RuleList,
  type CorrectionMemoryItem,
  type RuleItem,
} from '@/components/dashboard/RuleList';

export const dynamic = 'force-dynamic';

export default async function RulesPage() {
  const { workspaceId } = await requireUserWorkspace();

  const [rules, acceptedIssues] = await Promise.all([
    prisma.rule.findMany({
      where: { workspaceId },
      include: {
        versions: {
          orderBy: { version: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.issue.findMany({
      where: {
        content: { workspaceId },
        status: { in: ['ACCEPTED', 'RULE_CREATED'] },
      },
      include: {
        content: { select: { id: true, title: true } },
        rule: { select: { id: true, title: true, version: true } },
      },
      orderBy: { id: 'desc' },
      take: 40,
    }),
  ]);

  const serializedRules: RuleItem[] = rules.map((r) => ({
    id: r.id,
    workspaceId: r.workspaceId,
    title: r.title,
    severity: r.severity,
    type: r.type,
    definition: r.definition,
    version: r.version,
    currentVersion: r.currentVersion,
    createdAt: r.createdAt.toISOString(),
    versions: r.versions.map((v) => ({
      id: v.id,
      version: v.version,
      title: v.title,
      definition: v.definition,
      severity: v.severity,
      createdAt: v.createdAt.toISOString(),
      createdBy: v.createdBy,
      changeReason: v.changeReason,
    })),
  }));

  const correctionMemory: CorrectionMemoryItem[] = acceptedIssues.map((iss) => ({
    id: iss.id,
    contentId: iss.contentId,
    draftTitle: iss.content?.title || 'Untitled Draft',
    flaggedPhrase: extractFlaggedPhraseFromExplanation(iss.explanation),
    explanation: iss.explanation,
    suggestedFix: iss.suggestedFix,
    severity: iss.severity,
    status: iss.status,
    linkedRuleId: iss.rule?.id || null,
    linkedRuleTitle: iss.rule?.title || null,
    linkedRuleVersion: iss.rule?.version ?? null,
  }));

  return (
    <RuleList
      initialRules={serializedRules}
      initialCorrections={correctionMemory}
    />
  );
}
