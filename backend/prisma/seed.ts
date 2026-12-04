import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const user = await prisma.user.upsert({
    where: { email: "demo@linked.local" },
    update: {},
    create: {
      email: "demo@linked.local",
      password: "demo-password-not-hashed",
    },
  });

  const link = await prisma.link.upsert({
    where: { shortCode: "demo1234" },
    update: {},
    create: {
      originalUrl: "https://example.com/very/long/url/for/demo",
      shortCode: "demo1234",
      clicks: 3,
      userId: user.id,
    },
  });

  const today = new Date();
  const todayDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const yesterdayDate = new Date(todayDate);
  yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);

  await prisma.clickStat.upsert({
    where: { linkId_date: { linkId: link.id, date: yesterdayDate } },
    update: { count: 1 },
    create: { linkId: link.id, date: yesterdayDate, count: 1 },
  });

  await prisma.clickStat.upsert({
    where: { linkId_date: { linkId: link.id, date: todayDate } },
    update: { count: 2 },
    create: { linkId: link.id, date: todayDate, count: 2 },
  });

  console.log("Seeded:", { user: user.email, link: link.shortCode });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
