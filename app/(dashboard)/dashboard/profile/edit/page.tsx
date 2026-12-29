import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { ProfileEditClient } from "./client";

export default async function ProfileEditPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const profile = await db.matrimonialProfile.findFirst({
    where: { ownerId: session.user.id },
    include: { preferences: true },
  });

  if (!profile) redirect("/dashboard/profile/create");

  return <ProfileEditClient profile={profile} />;
}
