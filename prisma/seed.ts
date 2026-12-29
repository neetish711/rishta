/**
 * RISHTA — Development Seed Data
 * Creates demo accounts, communities, profiles, and test data.
 * NEVER use this in production. All data is clearly marked as SAMPLE.
 */

import {
  PrismaClient, RoleType, Gender, MaritalStatus, ProfileStatus,
  MatchmakerStatus, MembershipStatus, PlanType,
  CommunityCategory, CommunityPrivacy,
} from "@prisma/client";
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
      dateOfBirth: new Date("1980-01-01"),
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
      dateOfBirth: new Date("1975-04-10"),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: matchmaker1.id, role: RoleType.MATCHMAKER } },
    update: {},
    create: { userId: matchmaker1.id, role: RoleType.MATCHMAKER },
  });
  const mm1Profile = await db.matchmakerProfile.upsert({
    where: { userId: matchmaker1.id },
    update: {},
    create: {
      userId: matchmaker1.id,
      displayName: "Sunita Sharma",
      businessName: "Sharma Rishta Seva",
      bio: "15 years of experience facilitating matrimonial matches for Himachali families across India and abroad. Specialised in Kangra and Shimla communities.",
      experience: "15 years",
      yearsOfExperience: 15,
      serviceAreas: JSON.stringify(["Himachal Pradesh", "Delhi NCR", "Punjab"]),
      specializations: JSON.stringify(["Himachali", "Kangra", "Shimla"]),
      languages: JSON.stringify(["Hindi", "Pahari", "English"]),
      status: MatchmakerStatus.ACTIVE,
      isVerified: true,
      verifiedAt: new Date(),
      serviceStartingPriceInr: 500000,
      averageRating: 4.7,
      totalReviews: 23,
      totalCompletedRequests: 48,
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
      dateOfBirth: new Date("1978-09-20"),
    },
  });
  await db.userRole.upsert({
    where: { userId_role: { userId: matchmaker2.id, role: RoleType.MATCHMAKER } },
    update: {},
    create: { userId: matchmaker2.id, role: RoleType.MATCHMAKER },
  });
  const mm2Profile = await db.matchmakerProfile.upsert({
    where: { userId: matchmaker2.id },
    update: {},
    create: {
      userId: matchmaker2.id,
      displayName: "Ramesh Thakur",
      businessName: "Thakur Vivah Seva",
      bio: "Specialised in Mandi and Kullu community matches. 10 years experience, over 200 successful introductions.",
      experience: "10 years",
      yearsOfExperience: 10,
      serviceAreas: JSON.stringify(["Himachal Pradesh", "Mumbai", "Chandigarh"]),
      specializations: JSON.stringify(["Himachali", "Mandi", "Kullu"]),
      languages: JSON.stringify(["Hindi", "Pahari"]),
      status: MatchmakerStatus.ACTIVE,
      isVerified: true,
      verifiedAt: new Date(),
      serviceStartingPriceInr: 350000,
      averageRating: 4.4,
      totalReviews: 15,
      totalCompletedRequests: 31,
    },
  });

  // ============================================================
  // MATCHMAKER SERVICES
  // ============================================================
  await db.matchmakerService.upsert({
    where: { id: "svc-seed-1" },
    update: {},
    create: {
      id: "svc-seed-1",
      matchmakerId: mm1Profile.id,
      title: "Basic Matchmaking",
      description: "Up to 5 curated profile introductions within your community with detailed compatibility analysis.",
      priceInr: 500000,
      durationDays: 30,
      isActive: true,
    },
  });
  await db.matchmakerService.upsert({
    where: { id: "svc-seed-2" },
    update: {},
    create: {
      id: "svc-seed-2",
      matchmakerId: mm1Profile.id,
      title: "Premium Assisted Matchmaking",
      description: "Up to 15 introductions, family meetings coordination, background verification support, and 3-month follow-up.",
      priceInr: 1500000,
      durationDays: 90,
      isActive: true,
    },
  });
  await db.matchmakerService.upsert({
    where: { id: "svc-seed-3" },
    update: {},
    create: {
      id: "svc-seed-3",
      matchmakerId: mm2Profile.id,
      title: "Standard Matchmaking Package",
      description: "7 curated introductions for Mandi/Kullu community members with preference-based filtering.",
      priceInr: 350000,
      durationDays: 45,
      isActive: true,
    },
  });

  // ============================================================
  // MATCHMAKER SERVICE AREAS
  // ============================================================
  const mm1Areas = [
    { state: "Himachal Pradesh", district: "Kangra" },
    { state: "Himachal Pradesh", district: "Shimla" },
    { state: "Delhi", city: "New Delhi" },
    { state: "Punjab", city: "Chandigarh" },
  ];
  for (const area of mm1Areas) {
    await db.matchmakerServiceArea.create({
      data: { matchmakerId: mm1Profile.id, ...area },
    }).catch(() => {});
  }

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
      dateOfBirth: new Date("1995-03-15"),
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
      dateOfBirth: new Date("1997-07-22"),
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
      dateOfBirth: new Date("1998-11-05"),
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
      dateOfBirth: new Date("1965-06-15"),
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
      category: CommunityCategory.REGIONAL,
      privacy: CommunityPrivacy.PUBLIC,
      region: "Himachal Pradesh",
      country: "IN",
      isActive: true,
      isVerified: true,
      verifiedAt: new Date(),
      membershipType: "OPEN",
      guidelines: "Be respectful. Keep conversations relevant to Himachali culture and matrimonial matters.",
      contactEmail: "admin@rishta.dev",
      createdBy: admin.id,
    },
  });

  const kangraCommunity = await db.community.upsert({
    where: { slug: "kangra" },
    update: {},
    create: {
      name: "Kangra Community",
      slug: "kangra",
      description: "SAMPLE DATA — People from Kangra district, Himachal Pradesh.",
      category: CommunityCategory.REGIONAL,
      privacy: CommunityPrivacy.PUBLIC,
      region: "Kangra, Himachal Pradesh",
      country: "IN",
      isActive: true,
      isVerified: false,
      membershipType: "OPEN",
      createdBy: admin.id,
    },
  });

  await db.community.upsert({
    where: { slug: "mandi" },
    update: {},
    create: {
      name: "Mandi Community",
      slug: "mandi",
      description: "SAMPLE DATA — People from Mandi district, Himachal Pradesh.",
      category: CommunityCategory.REGIONAL,
      privacy: CommunityPrivacy.PUBLIC,
      region: "Mandi, Himachal Pradesh",
      country: "IN",
      isActive: true,
      isVerified: false,
      membershipType: "OPEN",
      createdBy: admin.id,
    },
  });

  await db.communityAdmin.upsert({
    where: { communityId_userId: { communityId: himachaliCommunity.id, userId: admin.id } },
    update: {},
    create: { communityId: himachaliCommunity.id, userId: admin.id, role: "ADMIN" },
  });

  // ============================================================
  // MATRIMONIAL PROFILES (SAMPLE DATA)
  // ============================================================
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

  for (const perm of ["VIEW_PROFILE", "EDIT_PROFILE", "MANAGE_PREFERENCES"] as const) {
    await db.permissionGrant.upsert({
      where: { profileManagerId_permission: { profileManagerId: managerRecord.id, permission: perm } },
      update: {},
      create: { profileManagerId: managerRecord.id, permission: perm, grantedBy: user3.id, isActive: true },
    });
  }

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
  // COMMUNITY POSTS (SAMPLE DATA)
  // ============================================================
  await db.communityPost.create({
    data: {
      communityId: himachaliCommunity.id,
      authorId: admin.id,
      type: "ANNOUNCEMENT",
      content: "Welcome to the Himachali Community on Rishta! 🎉 This is a safe space to connect with families, discuss matrimonial matters, and support each other. Please read our community guidelines before posting.",
      visibility: "COMMUNITY_MEMBERS",
      isPinned: true,
    },
  }).catch(() => {});

  await db.communityPost.create({
    data: {
      communityId: himachaliCommunity.id,
      authorId: user1.id,
      type: "TEXT",
      content: "SAMPLE POST — Looking for guidance from experienced families: what are the important things to consider when evaluating compatibility beyond the biodata? Would love to hear from people who have been through the process.",
      visibility: "COMMUNITY_MEMBERS",
    },
  }).catch(() => {});

  await db.communityPost.create({
    data: {
      communityId: himachaliCommunity.id,
      authorId: matchmaker1.id,
      type: "MATCHMAKING_REQUEST",
      content: "SAMPLE POST — Looking for a suitable match for a Kangra-based girl, 26 years, CA, currently in Delhi. Family background: Rajput, joint family, well-established. If you have a suitable proposal, please reach out through the platform.",
      visibility: "COMMUNITY_MEMBERS",
    },
  }).catch(() => {});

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
    { name: "Free", type: PlanType.FREE, priceInr: 0, durationDays: 365, maxProfiles: 1, maxIntroductions: 3, features: JSON.stringify(["basic_profile", "limited_discovery", "3_introductions"]) },
    { name: "Individual Basic", type: PlanType.INDIVIDUAL_BASIC, priceInr: 29900, durationDays: 90, maxProfiles: 1, maxIntroductions: 20, features: JSON.stringify(["full_profile", "unlimited_discovery", "20_introductions", "shortlisting", "read_receipts"]) },
    { name: "Individual Premium", type: PlanType.INDIVIDUAL_PREMIUM, priceInr: 149900, durationDays: 365, maxProfiles: 1, maxIntroductions: 100, features: JSON.stringify(["full_profile", "unlimited_discovery", "100_introductions", "shortlisting", "read_receipts", "priority_support", "assisted_matching"]) },
    { name: "Matchmaker Basic", type: PlanType.MATCHMAKER_BASIC, priceInr: 99900, durationDays: 30, maxProfiles: 10, maxIntroductions: 50, features: JSON.stringify(["matchmaker_dashboard", "10_profiles", "50_introductions", "basic_tools"]) },
    { name: "Matchmaker Pro", type: PlanType.MATCHMAKER_PRO, priceInr: 349900, durationDays: 30, maxProfiles: 50, maxIntroductions: 200, features: JSON.stringify(["matchmaker_dashboard", "50_profiles", "200_introductions", "collaboration", "analytics", "priority_support", "verified_badge"]) },
  ];

  for (const plan of plans) {
    await db.plan.upsert({
      where: { id: `plan-${plan.type.toLowerCase()}` },
      update: {},
      create: { id: `plan-${plan.type.toLowerCase()}`, ...plan },
    });
  }

  // ============================================================
  // PLATFORM COMMISSION CONFIGURATION
  // ============================================================
  const existingCommission = await db.platformCommissionConfig.findFirst({ where: { isActive: true } });
  if (!existingCommission) {
    await db.platformCommissionConfig.create({
      data: {
        rate: 20.0,
        minAmountInr: 100000,
        isActive: true,
        effectiveFrom: new Date(),
        createdBy: admin.id,
        note: "Default platform commission: 20% on all matchmaking service transactions. Minimum service amount: ₹1,000.",
      },
    });
  }

  // ============================================================
  // BIODATA TEMPLATES
  // ============================================================
  const biodataTemplates = [
    { id: "tmpl-traditional", code: "TRADITIONAL", name: "Traditional", description: "Classic matrimonial biodata format with family details prominently featured.", sortOrder: 1 },
    { id: "tmpl-modern", code: "MODERN", name: "Modern", description: "Contemporary, clean design that highlights career and personal attributes.", sortOrder: 2 },
    { id: "tmpl-minimal", code: "MINIMAL", name: "Minimal", description: "Simple, elegant one-page format focusing on key information.", sortOrder: 3 },
    { id: "tmpl-premium", code: "PREMIUM", name: "Premium", description: "Full-featured professional biodata with all details beautifully formatted.", sortOrder: 4 },
    { id: "tmpl-family", code: "FAMILY_ORIENTED", name: "Family Oriented", description: "Emphasises family background, values, and community ties.", sortOrder: 5 },
    { id: "tmpl-professional", code: "PROFESSIONAL", name: "Professional", description: "Career-first format suitable for highly educated professionals.", sortOrder: 6 },
  ];

  for (const tmpl of biodataTemplates) {
    await db.biodataTemplate.upsert({
      where: { code: tmpl.code },
      update: {},
      create: tmpl,
    });
  }

  // ============================================================
  // MASTER DATA — LOOKUP CATEGORIES AND VALUES
  // ============================================================

  // Religion
  const religionCat = await db.lookupCategory.upsert({
    where: { code: "RELIGION" },
    update: {},
    create: { code: "RELIGION", name: "Religion", description: "Religious affiliations", sortOrder: 1 },
  });
  const religions = [
    "Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Parsi", "Jewish", "No Religion", "Other"
  ];
  for (let i = 0; i < religions.length; i++) {
    const code = religions[i].toUpperCase().replace(/\s+/g, "_");
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: religionCat.id, code } },
      update: {},
      create: { categoryId: religionCat.id, code, label: religions[i], sortOrder: i + 1 },
    });
  }

  // Caste (Hindu)
  const casteCat = await db.lookupCategory.upsert({
    where: { code: "CASTE" },
    update: {},
    create: { code: "CASTE", name: "Caste / Community", description: "Caste or community groups", sortOrder: 2 },
  });
  const castes = [
    { label: "Brahmin", parent: "HINDU" },
    { label: "Rajput", parent: "HINDU" },
    { label: "Kshatriya", parent: "HINDU" },
    { label: "Vaishya", parent: "HINDU" },
    { label: "Kayastha", parent: "HINDU" },
    { label: "Jat", parent: "HINDU" },
    { label: "Khatri", parent: "HINDU" },
    { label: "Maratha", parent: "HINDU" },
    { label: "Nair", parent: "HINDU" },
    { label: "Reddy", parent: "HINDU" },
    { label: "Pillai", parent: "HINDU" },
    { label: "Mudaliar", parent: "HINDU" },
    { label: "Gounder", parent: "HINDU" },
    { label: "Thakur (HP)", parent: "HINDU" },
    { label: "Gaddi", parent: "HINDU" },
    { label: "Dogra", parent: "HINDU" },
    { label: "Sunni", parent: "MUSLIM" },
    { label: "Shia", parent: "MUSLIM" },
    { label: "Ahmadiyya", parent: "MUSLIM" },
    { label: "Catholic", parent: "CHRISTIAN" },
    { label: "Protestant", parent: "CHRISTIAN" },
    { label: "Jat Sikh", parent: "SIKH" },
    { label: "Khatri Sikh", parent: "SIKH" },
    { label: "Ramdasia Sikh", parent: "SIKH" },
    { label: "Digambar Jain", parent: "JAIN" },
    { label: "Shwetambar Jain", parent: "JAIN" },
    { label: "No Preference / Not Applicable", parent: null },
    { label: "Other", parent: null },
  ];
  for (let i = 0; i < castes.length; i++) {
    const { label, parent } = castes[i];
    const code = label.toUpperCase().replace(/[^A-Z0-9]/g, "_").replace(/_+/g, "_");
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: casteCat.id, code } },
      update: {},
      create: { categoryId: casteCat.id, code, label, parentCode: parent ?? undefined, sortOrder: i + 1 },
    });
  }

  // Mother Tongue / Language
  const languageCat = await db.lookupCategory.upsert({
    where: { code: "LANGUAGE" },
    update: {},
    create: { code: "LANGUAGE", name: "Mother Tongue / Language", sortOrder: 3 },
  });
  const languages = ["Hindi", "Pahari", "Punjabi", "Gujarati", "Marathi", "Tamil", "Telugu", "Kannada", "Malayalam", "Bengali", "Odia", "Assamese", "Urdu", "English", "Dogri", "Kashmiri", "Konkani", "Manipuri", "Nepali", "Sanskrit", "Sindhi", "Other"];
  for (let i = 0; i < languages.length; i++) {
    const code = languages[i].toUpperCase().replace(/\s+/g, "_");
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: languageCat.id, code } },
      update: {},
      create: { categoryId: languageCat.id, code, label: languages[i], sortOrder: i + 1 },
    });
  }

  // Education
  const educationCat = await db.lookupCategory.upsert({
    where: { code: "EDUCATION" },
    update: {},
    create: { code: "EDUCATION", name: "Highest Education", sortOrder: 4 },
  });
  const educations = ["Below 10th", "10th / SSC", "12th / HSC", "Diploma", "Bachelor's Degree", "Master's Degree", "MBA / PGDM", "PhD / Doctorate", "Post Doctoral", "Professional (CA/CS/ICWA)", "LLB / LLM", "Medical (MBBS/MD)", "Engineering (B.Tech/M.Tech)"];
  for (let i = 0; i < educations.length; i++) {
    const code = educations[i].toUpperCase().replace(/[^A-Z0-9]/g, "_").replace(/_+/g, "_");
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: educationCat.id, code } },
      update: {},
      create: { categoryId: educationCat.id, code, label: educations[i], sortOrder: i + 1 },
    });
  }

  // Occupation
  const occupationCat = await db.lookupCategory.upsert({
    where: { code: "OCCUPATION" },
    update: {},
    create: { code: "OCCUPATION", name: "Occupation Type", sortOrder: 5 },
  });
  const occupations = ["Government / PSU", "Private Sector", "Self Employed / Business", "Defense / Police / Paramilitary", "Medical / Healthcare", "Legal / Law", "Teaching / Education", "IT / Technology", "Agriculture / Farming", "Student", "Homemaker", "Not Working", "Retired"];
  for (let i = 0; i < occupations.length; i++) {
    const code = occupations[i].toUpperCase().replace(/[^A-Z0-9]/g, "_").replace(/_+/g, "_");
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: occupationCat.id, code } },
      update: {},
      create: { categoryId: occupationCat.id, code, label: occupations[i], sortOrder: i + 1 },
    });
  }

  // Annual Income
  const incomeCat = await db.lookupCategory.upsert({
    where: { code: "ANNUAL_INCOME" },
    update: {},
    create: { code: "ANNUAL_INCOME", name: "Annual Income Range", sortOrder: 6 },
  });
  const incomes = ["Below 2 LPA", "2-4 LPA", "4-6 LPA", "6-8 LPA", "8-12 LPA", "12-18 LPA", "18-25 LPA", "25-40 LPA", "40-60 LPA", "60-80 LPA", "80 LPA - 1 Crore", "Above 1 Crore", "Prefer Not to Disclose"];
  for (let i = 0; i < incomes.length; i++) {
    const code = incomes[i].toUpperCase().replace(/[^A-Z0-9]/g, "_").replace(/_+/g, "_");
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: incomeCat.id, code } },
      update: {},
      create: { categoryId: incomeCat.id, code, label: incomes[i], sortOrder: i + 1 },
    });
  }

  // Marital Status
  const maritalCat = await db.lookupCategory.upsert({
    where: { code: "MARITAL_STATUS" },
    update: {},
    create: { code: "MARITAL_STATUS", name: "Marital Status", sortOrder: 7 },
  });
  const maritalStatuses = [
    { code: "NEVER_MARRIED", label: "Never Married" },
    { code: "DIVORCED", label: "Divorced" },
    { code: "WIDOWED", label: "Widowed" },
    { code: "ANNULLED", label: "Annulled" },
  ];
  for (let i = 0; i < maritalStatuses.length; i++) {
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: maritalCat.id, code: maritalStatuses[i].code } },
      update: {},
      create: { categoryId: maritalCat.id, ...maritalStatuses[i], sortOrder: i + 1 },
    });
  }

  // Diet
  const dietCat = await db.lookupCategory.upsert({
    where: { code: "DIET" },
    update: {},
    create: { code: "DIET", name: "Diet / Food Habits", sortOrder: 8 },
  });
  const diets = [{ code: "VEG", label: "Vegetarian" }, { code: "NON_VEG", label: "Non-Vegetarian" }, { code: "JAIN", label: "Jain" }, { code: "VEGAN", label: "Vegan" }, { code: "EGGETARIAN", label: "Eggetarian" }];
  for (let i = 0; i < diets.length; i++) {
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: dietCat.id, code: diets[i].code } },
      update: {},
      create: { categoryId: dietCat.id, ...diets[i], sortOrder: i + 1 },
    });
  }

  // Family Type
  const familyTypeCat = await db.lookupCategory.upsert({
    where: { code: "FAMILY_TYPE" },
    update: {},
    create: { code: "FAMILY_TYPE", name: "Family Type", sortOrder: 9 },
  });
  const familyTypes = [{ code: "NUCLEAR", label: "Nuclear Family" }, { code: "JOINT", label: "Joint Family" }, { code: "EXTENDED", label: "Extended Family" }];
  for (let i = 0; i < familyTypes.length; i++) {
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: familyTypeCat.id, code: familyTypes[i].code } },
      update: {},
      create: { categoryId: familyTypeCat.id, ...familyTypes[i], sortOrder: i + 1 },
    });
  }

  // Family Status
  const familyStatusCat = await db.lookupCategory.upsert({
    where: { code: "FAMILY_STATUS" },
    update: {},
    create: { code: "FAMILY_STATUS", name: "Family Status", sortOrder: 10 },
  });
  const familyStatuses = [{ code: "LOWER_MIDDLE_CLASS", label: "Lower Middle Class" }, { code: "MIDDLE_CLASS", label: "Middle Class" }, { code: "UPPER_MIDDLE", label: "Upper Middle Class" }, { code: "AFFLUENT", label: "Affluent" }, { code: "HIGH_NET_WORTH", label: "High Net Worth" }];
  for (let i = 0; i < familyStatuses.length; i++) {
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: familyStatusCat.id, code: familyStatuses[i].code } },
      update: {},
      create: { categoryId: familyStatusCat.id, ...familyStatuses[i], sortOrder: i + 1 },
    });
  }

  // Community Category Labels
  const communityCatLookup = await db.lookupCategory.upsert({
    where: { code: "COMMUNITY_CATEGORY" },
    update: {},
    create: { code: "COMMUNITY_CATEGORY", name: "Community Category", sortOrder: 11 },
  });
  const communityCategories = [
    { code: "CASTE_BASED", label: "Caste Based" }, { code: "RELIGION_BASED", label: "Religion Based" },
    { code: "REGIONAL", label: "Regional" }, { code: "PROFESSIONAL", label: "Professional" },
    { code: "CITY_BASED", label: "City Based" }, { code: "CULTURAL", label: "Cultural" },
    { code: "INTEREST_BASED", label: "Interest Based" }, { code: "FAMILY_SOCIAL", label: "Family & Social Network" },
    { code: "OTHER", label: "Other" },
  ];
  for (let i = 0; i < communityCategories.length; i++) {
    await db.lookupValue.upsert({
      where: { categoryId_code: { categoryId: communityCatLookup.id, code: communityCategories[i].code } },
      update: {},
      create: { categoryId: communityCatLookup.id, ...communityCategories[i], sortOrder: i + 1 },
    });
  }

  // ============================================================
  // NOTIFICATIONS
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
  await db.matchmakerNote.upsert({
    where: { matchmakerId_profileId: { matchmakerId: mm1Profile.id, profileId: profile1.id } },
    update: {},
    create: {
      matchmakerId: mm1Profile.id,
      profileId: profile1.id,
      content: "PRIVATE NOTE (sample) — Good candidate. Well-settled family in Mandi. Preference for Kangra or Shimla girl. Parents are open-minded. Met in January 2026. Preference: vegetarian OK.",
    },
  });

  // ============================================================
  // PLATFORM SETTINGS — DEFAULT SINGLETON
  // ============================================================
  await db.platformSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      appName: "Rishta",
      appTagline: "A consent-first matrimonial platform",
      appDescription: "Trusted matchmaking. Connected families. Empowered matchmakers.",
      supportEmail: "support@rishta.dev",
      heroBadge: "Himachali Community — Launching 2026",
      heroHeading: "Trusted matchmaking. Connected families. Empowered matchmakers.",
      heroTagline: "A consent-first matrimonial platform where you control your profile, your privacy, and who helps you in your search.",
      heroCTAPrimary: "Create Your Profile",
      heroCTASecondary: "For Matchmakers",
      heroSubtext: "Free to register. No profile published without your consent.",
      ctaHeading: "Ready to start your search?",
      ctaBody: "Join the platform that respects your privacy, empowers your matchmaker, and puts your community at the centre.",
      enableRegistration: true,
      enablePayments: false,
      enableMessaging: true,
      enableCommunities: true,
      maintenanceMode: false,
      introductionExpiryDays: 30,
    },
  });

  // ============================================================
  // SITE CONTENT — DEFAULT CMS PAGES
  // ============================================================
  const cmsPages = [
    {
      slug: "about",
      title: "About Rishta",
      body: `<h2>Our Mission</h2>
<p>Rishta was built to bridge the gap between modern privacy expectations and the deep community tradition of matchmaking in Indian communities. We believe that technology should serve people, not replace the nuanced human judgment that makes matchmaking meaningful.</p>
<p>We started with Himachali communities because we understand them — the gotra traditions, the district-based networks, the role of experienced matchmakers who know families across generations. But the platform is designed from the ground up to serve any community.</p>
<h2>Platform Values</h2>
<ul>
  <li><strong>Consent First</strong> — Profiles are never published without the individual's explicit consent.</li>
  <li><strong>Privacy by Design</strong> — Contact details are protected and shared only when both parties agree.</li>
  <li><strong>Matchmaker Respect</strong> — Matchmakers collaborate, not compete. Notes are private.</li>
  <li><strong>Community First</strong> — Platform configured around communities, not imposed on them.</li>
</ul>
<h2>Legal &amp; Compliance Notice</h2>
<p>Rishta is built with awareness of India's Digital Personal Data Protection (DPDP) Act 2023. Formal legal review under DPDP and other applicable laws is required before a public launch. This platform is currently in beta.</p>`,
      metaTitle: "About Us",
      metaDesc: "Learn about Rishta — a consent-first matrimonial platform built for Indian communities.",
    },
    {
      slug: "privacy",
      title: "Privacy Policy",
      body: `<p class="text-muted-foreground text-sm">Last updated: December 2024 — Beta version. Subject to revision before public launch.</p>
<div class="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
  <p class="text-sm text-amber-800"><strong>Beta Notice:</strong> Formal legal review under India's DPDP Act 2023 is required before public launch.</p>
</div>
<h2>What data we collect</h2>
<ul>
  <li><strong>Account data:</strong> Name, email address, phone number, password (hashed)</li>
  <li><strong>Profile data:</strong> Personal, educational, and family information you choose to provide</li>
  <li><strong>Interaction data:</strong> Introductions, shortlists, messages, notifications</li>
  <li><strong>Consent records:</strong> When and how you consented to publishing your profile</li>
  <li><strong>Audit logs:</strong> Actions taken on your account for security and dispute resolution</li>
</ul>
<h2>How we use your data</h2>
<ul>
  <li>To provide matching and introduction services</li>
  <li>To allow matchmakers you authorise to manage your profile</li>
  <li>To send notifications about introductions and account activity</li>
  <li>To investigate reports and resolve disputes</li>
  <li>To comply with applicable legal obligations</li>
</ul>
<h2>Your consent and control</h2>
<p>Your matrimonial profile is never shown to other users until you explicitly consent to publishing it. You can withdraw consent at any time.</p>
<h2>Data sharing</h2>
<p>We do not sell your data. We share it only with matchmakers you explicitly authorise, service providers necessary to operate the platform, and law enforcement when legally required.</p>
<h2>Contact</h2>
<p>For privacy inquiries: privacy@rishta.dev</p>`,
      metaTitle: "Privacy Policy",
      metaDesc: "How Rishta collects, uses, and protects your personal data.",
    },
    {
      slug: "terms",
      title: "Terms of Service",
      body: `<p class="text-muted-foreground text-sm">Last updated: December 2024 — Beta version.</p>
<div class="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
  <p class="text-sm text-amber-800"><strong>Beta Notice:</strong> These terms will be revised and legally reviewed before public launch.</p>
</div>
<h2>Acceptance</h2>
<p>By using Rishta, you agree to these terms. If you do not agree, do not use the platform.</p>
<h2>Eligibility</h2>
<ul>
  <li>You must be at least 21 years old</li>
  <li>You must provide accurate information</li>
  <li>You must be legally eligible to marry under applicable law</li>
  <li>You may not create accounts on behalf of others without their consent</li>
</ul>
<h2>Prohibited conduct</h2>
<ul>
  <li>Providing false or misleading information</li>
  <li>Harassment, abuse, or threatening other users</li>
  <li>Scraping, copying, or misusing platform data</li>
  <li>Creating accounts to circumvent suspensions</li>
</ul>
<h2>No guarantees</h2>
<p>Rishta does not guarantee matches, relationships, or marriages. We are a technology platform, not a marriage bureau.</p>
<h2>Contact</h2>
<p>For questions about these terms: legal@rishta.dev</p>`,
      metaTitle: "Terms of Service",
      metaDesc: "Terms and conditions for using the Rishta matrimonial platform.",
    },
    {
      slug: "faq",
      title: "Frequently Asked Questions",
      body: `<h2>General</h2>
<h3>What is Rishta?</h3>
<p>Rishta is a consent-first matrimonial platform built for Indian communities. It allows individuals, families, and professional matchmakers to collaborate in the search for a suitable match, with privacy and consent built into every step.</p>
<h3>Is Rishta free to use?</h3>
<p>Basic registration and profile creation is free. Premium plans are available for enhanced features. See our pricing page for details.</p>
<h2>Privacy</h2>
<h3>Who can see my profile?</h3>
<p>Your profile is in draft until you explicitly give consent to publish it. Even after publishing, your contact details are never visible unless both parties have accepted an introduction.</p>
<h3>Can I delete my account?</h3>
<p>Yes. You can request account deletion from your Settings page. All personal data will be deleted within 30 days.</p>
<h2>Matchmakers</h2>
<h3>How does the matchmaker system work?</h3>
<p>You can invite a professional matchmaker to manage your profile. They can search for matches, request introductions, and coordinate on your behalf — but only within the permissions you grant them. You can revoke access at any time.</p>`,
      metaTitle: "FAQ",
      metaDesc: "Answers to common questions about using the Rishta matrimonial platform.",
    },
  ];

  for (const page of cmsPages) {
    await db.siteContent.upsert({
      where: { slug: page.slug },
      update: {},
      create: { ...page, isPublished: true },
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
