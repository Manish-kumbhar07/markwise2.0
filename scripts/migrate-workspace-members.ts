import 'dotenv/config';
import { prisma } from '../src/lib/prisma';

async function main() {
  const workspaces = await prisma.workspace.findMany({
    include: {
      users: {
        select: { id: true, email: true },
        orderBy: { id: 'asc' },
      },
      members: {
        select: { id: true, userId: true, role: true },
      },
    },
  });

  let createdCount = 0;

  for (const workspace of workspaces) {
    if (workspace.members.length > 0) {
      continue;
    }

    const ownerUser = workspace.users[0];
    if (!ownerUser) {
      console.log(
        `[migrate-workspace-members] Skipped workspace ${workspace.id} (${workspace.name}): no linked users found.`
      );
      continue;
    }

    const created = await prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId: ownerUser.id,
        role: 'OWNER',
        acceptedAt: new Date(),
      },
    });

    createdCount += 1;
    console.log(
      `[migrate-workspace-members] Created OWNER member ${created.id} for workspace ${workspace.id} (${workspace.name}), userId=${ownerUser.id} (${ownerUser.email})`
    );
  }

  console.log(
    `[migrate-workspace-members] Complete. Processed ${workspaces.length} workspaces, created ${createdCount} OWNER memberships.`
  );
}

main()
  .catch((err) => {
    console.error('[migrate-workspace-members] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
