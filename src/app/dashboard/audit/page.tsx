import { prisma } from '@/lib/prisma';
import { requireUserWorkspace } from '@/lib/workspace';
import { AuditLogView, type AuditLogRow } from '@/components/dashboard/AuditLogView';

export const dynamic = 'force-dynamic';

interface AuditPageProps {
  searchParams?: Promise<{ contentId?: string }> | { contentId?: string };
}

export default async function AuditLogPage({ searchParams }: AuditPageProps) {
  const { workspaceId, workspaceName } = await requireUserWorkspace();
  const params = searchParams ? await Promise.resolve(searchParams) : {};
  const requestedContentId = params?.contentId?.trim() || undefined;

  const [wsContents, wsRules, wsFacts, wsMembers] = await Promise.all([
    prisma.content.findMany({
      where: { workspaceId },
      select: { id: true },
    }),
    prisma.rule.findMany({
      where: { workspaceId },
      select: { id: true },
    }),
    prisma.fact.findMany({
      where: { workspaceId },
      select: { id: true },
    }),
    prisma.workspaceMember.findMany({
      where: { workspaceId },
      select: { id: true, userId: true },
    }),
  ]);

  const contentIds = wsContents.map((c) => c.id);
  const entityIds = [
    workspaceId,
    ...contentIds,
    ...wsRules.map((r) => r.id),
    ...wsFacts.map((f) => f.id),
    ...wsMembers.map((m) => m.id),
  ];
  const actorIds = wsMembers
    .map((m) => m.userId)
    .filter((id): id is string => Boolean(id));

  let rawEvents = [] as Awaited<ReturnType<typeof prisma.auditEvent.findMany>>;

  if (requestedContentId) {
    if (contentIds.includes(requestedContentId)) {
      rawEvents = await prisma.auditEvent.findMany({
        where: {
          entityType: 'CONTENT',
          entityId: requestedContentId,
        },
        orderBy: { createdAt: 'desc' },
        take: 250,
      });
    }
  } else {
    rawEvents = await prisma.auditEvent.findMany({
      where: {
        OR: [
          { entityId: { in: entityIds } },
          ...(actorIds.length > 0 ? [{ actorId: { in: actorIds } }] : []),
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: 250,
    });
  }

  const eventActorIds = Array.from(
    new Set(rawEvents.map((e) => e.actorId).filter(Boolean))
  );
  const users = eventActorIds.length
    ? await prisma.user.findMany({
        where: { id: { in: eventActorIds } },
        select: { id: true, email: true },
      })
    : [];
  const userMap = new Map(users.map((u) => [u.id, u.email]));

  const rows: AuditLogRow[] = rawEvents.map((ev) => {
    const email = userMap.get(ev.actorId) || 'system@markwise.app';
    const name = email.split('@')[0] || email;
    return {
      id: ev.id,
      createdAt: ev.createdAt.toISOString(),
      actorId: ev.actorId,
      actorName: name,
      actorEmail: email,
      action: ev.action,
      entityType: ev.entityType,
      entityId: ev.entityId,
      metadataText: JSON.stringify(ev.metadata ?? {}),
    };
  });

  return (
    <AuditLogView
      events={rows}
      workspaceName={workspaceName}
      initialContentId={requestedContentId}
    />
  );
}
