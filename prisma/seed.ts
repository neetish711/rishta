/**
 * RISHTA — Development Seed Data
 * Creates demo accounts, communities, profiles, and test data.
 * NEVER use this in production. All data is clearly marked as SAMPLE.
 */

import { PrismaClient, RoleType, Gender, MaritalStatus, ProfileStatus, MatchmakerStatus, MembershipStatus, PlanType } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const DEMO_PASSWORD = "Admin@123";

async function main() {
  console.log("🌱 Starting seed...");

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  // ============================================================
  // PLATFORM ADMIN
  // ============================================================
  const admin = await db.user.upsert({
    where: { email: "admin@rishta.dev" },
    update: {},
    create: {
      email: "admin@rishta.dev",
      name: "Platform Admin",
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: admin.id, role: RoleType.PLATFORM_ADMIN } },
    update: {},
    create: { userId: admin.id, role: RoleType.PLATFORM_ADMIN },
  });

  // ============================================================
  // MATCHMAKERS
  // ============================================================
  const matchmaker1 = await db.user.upsert({
    where: { email: "matchmaker@rishta.dev" },
    update: {},
    create: {
      email: "matchmaker@rishta.dev",
      name: "Sunita Sharma",
      phone: "+919876543210",
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: matchmaker1.id, role: RoleType.MATCHMAKER } },
    update: {},
    create: { userId: matchmaker1.id, role: RoleType.MATCHMAKER },
  });
  await db.matchmakerProfile.upsert({
    where: { userId: matchmaker1.id },
    update: {},
    create: {
      userId: matchmaker1.id,
      displayName: "Sunita Sharma",
      businessName: "Sharma Rishta Seva",
      bio: "15 years of experience facilitating matrimonial matches for Himachali families across India and abroad. Specialised in Kangra and Shimla communities.",
      experience: "15 years",
      serviceAreas: JSON.stringify(["Himachal Pradesh", "Delhi NCR", "Punjab"]),
      specializations: JSON.stringify(["Himachali", "Kangra", "Shimla"]),
      languages: JSON.stringify(["Hindi", "Pahari", "English"]),
      status: MatchmakerStatus.ACTIVE,
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  const matchmaker2 = await db.user.upsert({
    where: { email: "matchmaker2@rishta.dev" },
    update: {},
    create: {
      email: "matchmaker2@rishta.dev",
      name: "Ramesh Thakur",
      phone: "+919876543211",
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: matchmaker2.id, role: RoleType.MATCHMAKER } },
    update: {},
    create: { userId: matchmaker2.id, role: RoleType.MATCHMAKER },
  });
  await db.matchmakerProfile.upsert({
    where: { userId: matchmaker2.id },
    update: {},
    create: {
      userId: matchmaker2.id,
      displayName: "Ramesh Thakur",
      businessName: "Thakur Vivah Seva",
      bio: "Specialised in Mandi and Kullu community matches. 10 years experience, over 200 successful introductions.",
      experience: "10 years",
      serviceAreas: JSON.stringify(["Himachal Pradesh", "Mumbai", "Chandigarh"]),
      specializations: JSON.stringify(["Himachali", "Mandi", "Kullu"]),
      languages: JSON.stringify(["Hindi", "Pahari"]),
      status: MatchmakerStatus.ACTIVE,
      isVerified: true,
      verifiedAt: new Date(),
    },
  });

  // ============================================================
  // REGULAR USERS
  // ============================================================
  const user1 = await db.user.upsert({
    where: { email: "user@rishta.dev" },
    update: {},
    create: {
      email: "user@rishta.dev",
      name: "Arjun Thakur",
      phone: "+919876543212",
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: user1.id, role: RoleType.INDIVIDUAL } },
    update: {},
    create: { userId: user1.id, role: RoleType.INDIVIDUAL },
  });

  const user2 = await db.user.upsert({
    where: { email: "user2@rishta.dev" },
    update: {},
    create: {
      email: "user2@rishta.dev",
      name: "Priya Verma",
      phone: "+919876543213",
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: user2.id, role: RoleType.INDIVIDUAL } },
    update: {},
    create: { userId: user2.id, role: RoleType.INDIVIDUAL },
  });

  const user3 = await db.user.upsert({
    where: { email: "user3@rishta.dev" },
    update: {},
    create: {
      email: "user3@rishta.dev",
      name: "Kavita Rana",
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: user3.id, role: RoleType.INDIVIDUAL } },
    update: {},
    create: { userId: user3.id, role: RoleType.INDIVIDUAL },
  });

  const familyUser = await db.user.upsert({
    where: { email: "family@rishta.dev" },
    update: {},
    create: {
      email: "family@rishta.dev",
      name: "Suresh Verma (Father)",
      passwordHash,
      emailVerified: new Date(),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: familyUser.id, role: RoleType.FAMILY_REPRESENTATIVE } },
    update: {},
    create: { userId: familyUser.id, role: RoleType.FAMILY_REPRESENTATIVE },
  });

  // ============================================================
  // COMMUNITIES (SAMPLE DATA)
  // ============================================================
  const himachaliCommunity = await db.community.upsert({
    where: { slug: "himachali" },
    update: {},
    create: {
      name: "Himachali Community",
      slug: "himachali",
      description: "SAMPLE DATA — The Himachali community for people from Himachal Pradesh and the Himachali diaspora across India and abroad.",
      region: "Himachal Pradesh",
      country: "IN",
      isActive: true,
      isVerified: true,
      verifiedAt: new Date(),
      membershipType: "OPEN",
    },
  });

  const kangraCommunity = await db.community.upsert({
    where: { slug: "kangra" },
    update: {},
    create: {
      name: "Kangra Community",
      slug: "kangra",
      description: "SAMPLE DATA — People from Kangra district, Himachal Pradesh.",
      region: "Kangra, Himachal Pradesh",
      country: "IN",
      isActive: true,
      isVerified: false,
      membershipType: "OPEN",
    },
  });

  await db.community.upsert({
    where: { slug: "mandi" },
    update: {},
    create: {
      name: "Mandi Community",
      slug: "mandi",
      description: "SAMPLE DATA — People from Mandi district, Himachal Pradesh.",
      region: "Mandi, Himachal Pradesh",
      country: "IN",
      isActive: true,
      isVerified: false,
      membershipType: "OPEN",
    },
  });

  // Admin of community
  await db.communityAdmin.upsert({
    where: { communityId_userId: { communityId: himachaliCommunity.id, userId: admin.id } },
    update: {},
    create: { communityId: himachaliCommunity.id, userId: admin.id, role: "ADMIN" },
  });

  // ============================================================
  // MATRIMONIAL PROFILES (SAMPLE DATA)
  // ============================================================

  // Profile 1: Male, managed by user1
  const profile1 = await db.matrimonialProfile.upsert({
    where: { id: "profile-seed-1" },
    update: {},
    create: {
      id: "profile-seed-1",
      ownerId: user1.id,
      communityId: himachaliCommunity.id,
      status: ProfileStatus.ACTIVE,
      displayName: "Arjun T.",
      dateOfBirth: new Date("1995-03-15"),
      gender: Gender.MALE,
      maritalStatus: MaritalStatus.NEVER_MARRIED,
      heightCm: 178,
      currentCity: "Shimla",
      currentState: "Himachal Pradesh",
      currentCountry: "IN",
      nativePlace: "Mandi",
      nativeDistrict: "Mandi",
      nativeState: "Himachal Pradesh",
      highestEducation: "Master's Degree",
      educationField: "Computer Science",
      occupation: "Software Engineer",
      employerType: "Private Sector",
      annualIncome: "10-15 LPA",
      religion: "Hindu",
      caste: "Rajput",
      motherTongue: "Pahari",
      languages: JSON.stringify(["Hindi", "English", "Pahari"]),
      diet: "NON_VEG",
      smoking: "NO",
      drinking: "OCCASIONALLY",
      familyType: "NUCLEAR",
      familyStatus: "MIDDLE_CLASS",
      aboutMe: "SAMPLE PROFILE — Software engineer based in Shimla, working with a leading IT company. I enjoy trekking, reading, and exploring Himachali culture. Looking for a partner who values family and shares an interest in the outdoors.",
      partnerPreferences: "Looking for an educated, independent woman aged 24-28 from Himachal Pradesh or willing to relocate. Family values and mutual respect are important.",
      consentGiven: true,
      consentGivenAt: new Date(),
      consentMethod: "DIGITAL",
      profileVisibility: "MEMBERS_ONLY",
      publishedAt: new Date(),
    },
  });

  await db.matchPreference.upsert({
    where: { profileId: profile1.id },
    update: {},
    create: {
      profileId: profile1.id,
      ageMin: 22,
      ageMax: 28,
      heightMinCm: 155,
      locations: JSON.stringify(["Himachal Pradesh", "Delhi", "Chandigarh"]),
      education: "Bachelor's Degree",
      communities: JSON.stringify(["Rajput", "Brahmin"]),
      diet: "NON_VEG",
      smoking: "NO",
    },
  });

  // Profile 2: Female, managed by user2
  const profile2 = await db.matrimonialProfile.upsert({
    where: { id: "profile-seed-2" },
    update: {},
    create: {
      id: "profile-seed-2",
      ownerId: user2.id,
      communityId: himachaliCommunity.id,
      status: ProfileStatus.ACTIVE,
      displayName: "Priya V.",
      dateOfBirth: new Date("1997-07-22"),
      gender: Gender.FEMALE,
      maritalStatus: MaritalStatus.NEVER_MARRIED,
      heightCm: 163,
      currentCity: "Chandigarh",
      currentState: "Punjab",
      currentCountry: "IN",
      nativePlace: "Kangra",
      nativeDistrict: "Kangra",
      nativeState: "Himachal Pradesh",
      highestEducation: "Master's Degree",
      educationField: "Business Administration",
      occupation: "Marketing Manager",
      employerType: "Private Sector",
      annualIncome: "8-12 LPA",
      religion: "Hindu",
      caste: "Brahmin",
      motherTongue: "Pahari",
      languages: JSON.stringify(["Hindi", "English", "Pahari", "Punjabi"]),
      diet: "VEG",
      smoking: "NO",
      drinking: "NO",
      familyType: "JOINT",
      familyStatus: "MIDDLE_CLASS",
      aboutMe: "SAMPLE PROFILE — Marketing professional based in Chandigarh, originally from Kangra. Passionate about Himachali culture, cooking, and sustainable living. Family-oriented and looking for a life partner who respects both tradition and modernity.",
      partnerPreferences: "Looking for a well-educated professional aged 26-32, ideally from HP or settled in North India. Preferably vegetarian or respectful of vegetarian lifestyle.",
      consentGiven: true,
      consentGivenAt: new Date(),
      consentMethod: "DIGITAL",
      profileVisibility: "MEMBERS_ONLY",
      publishedAt: new Date(),
    },
  });

  await db.matchPreference.upsert({
    where: { profileId: profile2.id },
    update: {},
    create: {
      profileId: profile2.id,
      ageMin: 26,
      ageMax: 32,
      locations: JSON.stringify(["Himachal Pradesh", "Delhi", "Chandigarh", "Punjab"]),
      education: "Bachelor's Degree",
      diet: "VEG",
      smoking: "NO",
    },
  });

  // Profile 3: Female — managed by family user (family-managed profile example)
  const profile3 = await db.matrimonialProfile.upsert({
    where: { id: "profile-seed-3" },
    update: {},
    create: {
      id: "profile-seed-3",
      ownerId: user3.id,
      communityId: kangraCommunity.id,
      status: ProfileStatus.ACTIVE,
      displayName: "Kavita R.",
      dateOfBirth: new Date("1998-11-05"),
      gender: Gender.FEMALE,
      maritalStatus: MaritalStatus.NEVER_MARRIED,
      heightCm: 157,
      currentCity: "Delhi",
      currentState: "Delhi",
      currentCountry: "IN",
      nativePlace: "Palampur",
      nativeDistrict: "Kangra",
      nativeState: "Himachal Pradesh",
      highestEducation: "Bachelor's Degree",
      educationField: "Commerce",
      occupation: "Chartered Accountant",
      employerType: "Self Employed / Business",
      annualIncome: "12-18 LPA",
      religion: "Hindu",
      caste: "Rajput",
      motherTongue: "Pahari",
      languages: JSON.stringify(["Hindi", "English", "Pahari"]),
      diet: "NON_VEG",
      smoking: "NO",
      drinking: "NO",
      familyType: "JOINT",
      familyStatus: "UPPER_MIDDLE",
      aboutMe: "SAMPLE PROFILE — CA based in Delhi, originally from Palampur. I value family deeply and enjoy travelling, classical music, and cooking. Looking for a partner who is ambitious, caring, and family-oriented.",
      partnerPreferences: "Looking for someone aged 27-33, professionally established, ideally from HP background.",
      consentGiven: true,
      consentGivenAt: new Date(),
      consentMethod: "DIGITAL",
      profileVisibility: "MEMBERS_ONLY",
      publishedAt: new Date(),
    },
  });

  // Family representative manages profile3
  const managerRecord = await db.profileManager.upsert({
    where: { profileId_managerId: { profileId: profile3.id, managerId: familyUser.id } },
    update: { isActive: true },
    create: {
      profileId: profile3.id,
      managerId: familyUser.id,
      invitedBy: user3.id,
      approvedAt: new Date(),
      isActive: true,
    },
  });

  // Grant family representative VIEW and EDIT permissions
  for (const perm of ["VIEW_PROFILE", "EDIT_PROFILE", "MANAGE_PREFERENCES"] as const) {
    await db.permissionGrant.upsert({
      where: { profileManagerId_permission: { profileManagerId: managerRecord.id, permission: perm } },
      update: {},
      create: { profileManagerId: managerRecord.id, permission: perm, grantedBy: user3.id, isActive: true },
    });
  }

  // Matchmaker1 manages profile1
  const matchmakerManager = await db.profileManager.upsert({
    where: { profileId_managerId: { profileId: profile1.id, managerId: matchmaker1.id } },
    update: { isActive: true },
    create: {
      profileId: profile1.id,
      managerId: matchmaker1.id,
      invitedBy: user1.id,
      approvedAt: new Date(),
      isActive: true,
    },
  });

  for (const perm of ["VIEW_PROFILE", "EDIT_PROFILE", "VIEW_MATCHES", "REQUEST_INTRODUCTIONS", "MANAGE_INTRODUCTIONS"] as const) {
    await db.permissionGrant.upsert({
      where: { profileManagerId_permission: { profileManagerId: matchmakerManager.id, permission: perm } },
      update: {},
      create: { profileManagerId: matchmakerManager.id, permission: perm, grantedBy: user1.id, isActive: true },
    });
  }

  // ============================================================
  // COMMUNITY MEMBERSHIPS
  // ============================================================
  for (const userId of [user1.id, user2.id, user3.id]) {
    await db.communityMembership.upsert({
      where: { communityId_userId: { communityId: himachaliCommunity.id, userId } },
      update: {},
      create: {
        communityId: himachaliCommunity.id,
        userId,
        status: MembershipStatus.APPROVED,
        reviewedAt: new Date(),
        reviewedBy: admin.id,
      },
    });
  }

  // ============================================================
  // SAMPLE INTRODUCTION
  // ============================================================
  await db.introduction.upsert({
    where: { seekerProfileId_targetProfileId: { seekerProfileId: profile1.id, targetProfileId: profile2.id } },
    update: {},
    create: {
      seekerProfileId: profile1.id,
      targetProfileId: profile2.id,
      initiatedBy: matchmaker1.id,
      status: "PENDING",
      message: "SAMPLE — Based on matching profiles and preferences, I believe you two may be compatible. This is a formal introduction request.",
    },
  });

  // ============================================================
  // SUBSCRIPTION PLANS
  // ============================================================
  const plans = [
    {
      name: "Free",
      type: PlanType.FREE,
      priceInr: 0,
      durationDays: 365,
      maxProfiles: 1,
      maxIntroductions: 3,
      features: JSON.stringify(["basic_profile", "limited_discovery", "3_introductions"]),
    },
    {
      name: "Individual Basic",
      type: PlanType.INDIVIDUAL_BASIC,
      priceInr: 29900,
      durationDays: 90,
      maxProfiles: 1,
      maxIntroductions: 20,
      features: JSON.stringify(["full_profile", "unlimited_discovery", "20_introductions", "shortlisting", "read_receipts"]),
    },
    {
      name: "Individual Premium",
      type: PlanType.INDIVIDUAL_PREMIUM,
      priceInr: 149900,
      durationDays: 365,
      maxProfiles: 1,
      maxIntroductions: 100,
      features: JSON.stringify(["full_profile", "unlimited_discovery", "100_introductions", "shortlisting", "read_receipts", "priority_support", "assisted_matching"]),
    },
    {
      name: "Matchmaker Basic",
      type: PlanType.MATCHMAKER_BASIC,
      priceInr: 99900,
      durationDays: 30,
      maxProfiles: 10,
      maxIntroductions: 50,
      features: JSON.stringify(["matchmaker_dashboard", "10_profiles", "50_introductions", "basic_tools"]),
    },
    {
      name: "Matchmaker Pro",
      type: PlanType.MATCHMAKER_PRO,
      priceInr: 349900,
      durationDays: 30,
      maxProfiles: 50,
      maxIntroductions: 200,
      features: JSON.stringify(["matchmaker_dashboard", "50_profiles", "200_introductions", "collaboration", "analytics", "priority_support", "verified_badge"]),
    },
  ];

  for (const plan of plans) {
    await db.plan.upsert({
      where: { id: `plan-${plan.type.toLowerCase()}` },
      update: {},
      create: { id: `plan-${plan.type.toLowerCase()}`, ...plan },
    });
  }

  // ============================================================
  // SAMPLE NOTIFICATIONS
  // ============================================================
  await db.notification.create({
    data: {
      userId: user1.id,
      type: "INTRODUCTION_REQUEST",
      title: "New introduction request",
      body: "Sunita Sharma has initiated an introduction on your behalf.",
      data: JSON.stringify({ introductionId: "intro-seed-1" }),
    },
  }).catch(() => {});

  await db.notification.create({
    data: {
      userId: user2.id,
      type: "INTRODUCTION_REQUEST",
      title: "Introduction request received",
      body: "You have a new introduction request from a Himachali community member.",
    },
  }).catch(() => {});

  // ============================================================
  // MATCHMAKER NOTES
  // ============================================================
  const mm1Profile = await db.matchmakerProfile.findUnique({ where: { userId: matchmaker1.id } });
  if (mm1Profile) {
    await db.matchmakerNote.upsert({
      where: { matchmakerId_profileId: { matchmakerId: mm1Profile.id, profileId: profile1.id } },
      update: {},
      create: {
        matchmakerId: mm1Profile.id,
        profileId: profile1.id,
        content: "PRIVATE NOTE (sample) — Good candidate. Well-settled family in Mandi. Preference for Kangra or Shimla girl. Parents are open-minded. Met in January 2026. Preference: vegetarian OK.",
      },
    });
  }

  console.log("✅ Seed complete!");
  console.log("\n📋 Demo credentials (development only):");
  console.log("  Admin:      admin@rishta.dev        / Admin@123");
  console.log("  Matchmaker: matchmaker@rishta.dev   / Admin@123");
  console.log("  Matchmaker: matchmaker2@rishta.dev  / Admin@123");
  console.log("  User:       user@rishta.dev          / Admin@123");
  console.log("  User:       user2@rishta.dev         / Admin@123");
  console.log("  User:       user3@rishta.dev         / Admin@123");
  console.log("  Family:     family@rishta.dev        / Admin@123");
  console.log("\n⚠️  All profiles and data are SAMPLE DATA for development only.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
