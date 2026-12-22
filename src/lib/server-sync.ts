import { prisma } from "./db";
import { shouldRestrictBorrower } from "./rules";

// Sync overdue borrow records, send one-time return reminders, and enforce restriction rules
export async function syncOverdueAndRestrictions(): Promise<void> {
  const now = new Date();

  const expiredBorrows = await prisma.borrowRecord.findMany({
    where: {
      status: "BORROWED",
      dueTime: { lt: now },
    },
    include: {
      equipment: { select: { name: true, code: true } },
      borrower: { select: { id: true, name: true } },
    },
  });

  if (expiredBorrows.length === 0) return;

  const affectedBorrowerIds = new Set<string>();

  for (const record of expiredBorrows) {
    affectedBorrowerIds.add(record.borrowerId);

    await prisma.borrowRecord.update({
      where: { id: record.id },
      data: {
        status: "OVERDUE",
        reminderSent: true,
      },
    });

    if (!record.reminderSent) {
      await prisma.notification.create({
        data: {
          userId: record.borrowerId,
          type: "OVERDUE_REMINDER",
          title: `Overdue Return: ${record.equipment.name}`,
          message: `Asset ${record.equipment.code} was due at ${record.dueTime.toLocaleString()}. Please return it immediately to clear your borrow status.`,
          link: "/borrows",
        },
      });
    }
  }

  // Evaluate borrow restriction for each borrower with newly overdue items
  for (const borrowerId of affectedBorrowerIds) {
    const activeOverdueCount = await prisma.borrowRecord.count({
      where: { borrowerId, status: "OVERDUE" },
    });
    const historicalLateCount = await prisma.borrowRecord.count({
      where: {
        borrowerId,
        status: "RETURNED",
        returnTime: { not: null },
      },
    });

    const evalResult = shouldRestrictBorrower({
      activeOverdueCount,
      historicalLateCount: 0, // Active overdue alone triggers immediate block until cleared
    });

    if (evalResult.restricted) {
      await prisma.user.update({
        where: { id: borrowerId },
        data: {
          borrowRestricted: true,
          restrictionReason: evalResult.reason,
        },
      });
    } else if (historicalLateCount >= 2) {
      // Check actual late return count where returnTime > dueTime
      const returnedRecords = await prisma.borrowRecord.findMany({
        where: { borrowerId, status: "RETURNED", returnTime: { not: null } },
        select: { returnTime: true, dueTime: true },
      });
      const lateReturns = returnedRecords.filter(
        (r) => r.returnTime && r.returnTime > r.dueTime
      ).length;
      const lateEval = shouldRestrictBorrower({
        activeOverdueCount: 0,
        historicalLateCount: lateReturns,
      });
      if (lateEval.restricted) {
        await prisma.user.update({
          where: { id: borrowerId },
          data: {
            borrowRestricted: true,
            restrictionReason: lateEval.reason,
          },
        });
      }
    }
  }
}

// Broadcast a notification to all users matching specific roles (e.g., COACH, ADMIN)
export async function notifyRoles(params: {
  roles: string[];
  type: string;
  title: string;
  message: string;
  link?: string;
}) {
  const recipients = await prisma.user.findMany({
    where: { role: { in: params.roles } },
    select: { id: true },
  });

  if (recipients.length === 0) return;

  await prisma.notification.createMany({
    data: recipients.map((r) => ({
      userId: r.id,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link ?? null,
    })),
  });
}
