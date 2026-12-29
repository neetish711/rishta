import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { MatchesClient } from "./client";

export default async function MatchesPage() {
  const session = await auth();
  if (!session) return null;

  const myProfile = await db.matrimonialProfile.findFirst({
    where: { ownerId: session.user.id, status: "ACTIVE" },
    select: { id: true, gender: true },
  });

  // Get user's shortlist IDs for initial render
  const shortlistItems = await db.shortlist.findMany({
    where: { userId: session.user.id },
    select: { profileId: true },
  });
  const shortlistedIds = shortlistItems.map((s) => s.profileId);

  return (
    <MatchesClient
      hasProfile={!!myProfile}
      initialShortlistedIds={shortlistedIds}
    />
  );
}
