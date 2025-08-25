import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create test plans
  const starterPlan = await prisma.plan.upsert({
    where: { id: "starter" },
    update: {},
    create: {
      id: "starter",
      name: "Starter",
      description: "Perfect for small groups of friends",
      priceMonthly: 999, // $9.99
      memory: 2048, // 2GB RAM
      maxPlayers: 10,
      diskSpace: 5, // 5GB storage
      stripePriceId: "price_starter_test",
    },
  });

  const proPlan = await prisma.plan.upsert({
    where: { id: "professional" },
    update: {},
    create: {
      id: "professional", 
      name: "Professional",
      description: "Great for larger communities",
      priceMonthly: 1999, // $19.99
      memory: 4096, // 4GB RAM
      maxPlayers: 50,
      diskSpace: 20, // 20GB storage
      stripePriceId: "price_pro_test",
    },
  });

  const enterprisePlan = await prisma.plan.upsert({
    where: { id: "enterprise" },
    update: {},
    create: {
      id: "enterprise",
      name: "Enterprise",
      description: "For serious server communities", 
      priceMonthly: 3999, // $39.99
      memory: 8192, // 8GB RAM
      maxPlayers: 100,
      diskSpace: 50, // 50GB storage
      stripePriceId: "price_enterprise_test",
    },
  });

  // Create a test user
  const testUser = await prisma.user.upsert({
    where: { email: "test@example.com" },
    update: {},
    create: {
      email: "test@example.com",
      name: "Test User",
      stripeCustomerId: "cus_test_user",
    },
  });

  // Create a test subscription
  await prisma.subscription.upsert({
    where: { stripeSubId: "sub_test_123" },
    update: {},
    create: {
      stripeSubId: "sub_test_123",
      userId: testUser.id,
      planId: starterPlan.id,
      status: "ACTIVE",
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    },
  });

  // Create a test Minecraft server
  await prisma.minecraftServer.upsert({
    where: { id: "test-server-1" },
    update: {},
    create: {
      id: "test-server-1",
      name: "My Test Server",
      userId: testUser.id,
      planId: starterPlan.id,
      status: "STOPPED",
      version: "1.20.1",
      port: 25565,
    },
  });

  console.log("✅ Database seeded successfully!");
  console.log("📊 Created:");
  console.log("  - 3 hosting plans (Starter, Professional, Enterprise)");
  console.log("  - 1 test user (test@example.com)");
  console.log("  - 1 test subscription");
  console.log("  - 1 test Minecraft server");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });