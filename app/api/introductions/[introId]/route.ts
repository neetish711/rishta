import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createAuditLog } from "@/lib/permissions";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

const respondSchema = z.object({
  action: z.enum(["accept", "decline", "withdraw", "share_contact"]),
});

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ introId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { introId } = await params;

  const intro = await db.introduction.findUnique({
    where: { id: introId },
    include: {
      seekerProfile: { select: { id: true, displayName: true, ownerId: true, currentCity: true, currentState: true } },
      targetProfile: { select: { id: true, displayName: true, ownerId: true, currentCity: true, currentState: true } },
    },
  });

  if (!intro) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const isInvolved =
    intro.seekerProfile.ownerId === session.user.id ||
    intro.targetProfile.ownerId === session.user.id ||
    intro.initiatedBy === session.user.id;

  if (!isInvolved) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  return NextResponse.json({ introduction: intro });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ introId: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });

  const { introId } = await params;
  const body = await req.json();
  const { action } = respondSchema.parse(body);

  const intro = await db.introduction.findUnique({
    where: { id: introId },
    include: {
      seekerProfile: { select: { id: true, ownerId: true, displayName: true } },
      targetProfile: { select: { id: true, ownerId: true, displayName: true } },
    },
  });

  if (!intro) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // share_contact is allowed on BOTH_APPROVED and CONTACT_SHARED; other actions require PENDING
  if (action !== "share_contact" && intro.status !== "PENDING") {
    return NextResponse.json({ error: "Introduction is no longer pending" }, { status: 400 });
  }

  if (action === "accept") {
    // Only the target profile owner can accept
    if (intro.targetProfile.ownerId !== session.user.id) {
      return NextResponse.json({ error: "Only the target can accept" }, { status: 403 });
    }

    const updated = await db.introduction.update({
      where: { id: introId },
      data: {
        targetApproved: true,
        targetApprovedAt: new Date(),
        status: "BOTH_APPROVED",
      },
    });

    await createNotification({
      userId: intro.seekerProfile.ownerId,
      type: "INTRODUCTION_APPROVED",
      title: "Introduction accepted!",
      body: `${intro.targetProfile.displayName} has accepted your introduction request.`,
      data: { introductionId: introId },
    });

    await createAuditLog({
      userId: session.user.id,
      action: "INTRODUCTION_ACCEPTED",
      entityType: "Introduction",
      entityId: introId,
      ipAddress: req.headers.get("x-forwarded-for") ?? undefined,
    });

    return NextResponse.json({ introduction: updated });
  }

  if (action === "decline") {
    if (intro.targetProfile.ownerId !== session.user.id) {
      return NextResponse.json({ error: "Only the target can decline" }, { status: 403 });
    }

    const updated = await db.introduction.update({
      where: { id: introId },
      data: { status: "DECLINED" },
    });

    await createNotification({
      userId: intro.seekerProfile.ownerId,
      type: "INTRODUCTION_DECLINED",
      title: "Introduction declined",
      body: `${intro.targetProfile.displayName} has declined your introduction request.`,
      data: { introductionId: introId },
    });

    return NextResponse.json({ introduction: updated });
  }

  if (action === "withdraw") {
    const canWithdraw =
      intro.seekerProfile.ownerId === session.user.id || intro.initiatedBy === session.user.id;
    if (!canWithdraw) {
      return NextResponse.json({ error: "Only the seeker can withdraw" }, { status: 403 });
    }

    const updated = await db.introduction.update({
      where: { id: introId },
      data: { status: "WITHDRAWN" },
    });

    return NextResponse.json({ introduction: updated });
  }

  if (action === "share_contact") {
    const isParty =
      intro.seekerProfile.ownerId === session.user.id ||
      intro.targetProfile.ownerId === session.user.id;
    if (!isParty) {
      return NextResponse.json({ error: "Only a party to the introduction can share contact" }, { status: 403 });
    }

    if (!["BOTH_APPROVED", "CONTACT_SHARED"].includes(intro.status)) {
      return NextResponse.json({ error: "Contact can only be shared after both parties approve" }, { status: 400 });
    }

    // Fetch contact details for both parties (email + phone, never expose to third parties)
    const [seekerUser, targetUser] = await Promise.all([
      db.user.findUnique({
        where: { id: intro.seekerProfile.ownerId },
        select: { id: true, name: true, email: true, phone: true },
      }),
      db.user.findUnique({
        where: { id: intro.targetProfile.ownerId },
        select: { id: true, name: true, email: true, phone: true },
      }),
    ]);

    if (intro.status === "BOTH_APPROVED") {
      await db.introduction.update({
        where: { id: introId },
        data: { status: "CONTACT_SHARED", contactSharedAt: new Date() },
      });

      // Notify both parties
      await createNotification({
        userId: intro.seekerProfile.ownerId,
        type: "INTRODUCTION_APPROVED",
        title: "Contact details shared",
        body: `Contact details have been shared for your introduction with ${intro.targetProfile.displayName}.`,
        data: { introductionId: introId },
      });
      await createNotification({
        userId: intro.targetProfile.ownerId,
        type: "INTRODUCTION_APPROVED",
        title: "Contact details shared",
        body: `Contact details have been shared for your introduction with ${intro.seekerProfile.displayName}.`,
        data: { introductionId: introId },
      });
    }

    // Only return contact of the OTHER party to the requesting user
    const isSeeker = intro.seekerProfile.ownerId === session.user.id;
    const otherContact = isSeeker ? targetUser : seekerUser;

    return NextResponse.json({
      status: "CONTACT_SHARED",
      contact: { name: otherContact?.name, email: otherContact?.email, phone: otherContact?.phone ?? null },
    });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
