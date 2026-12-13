const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();
async function main() {
  const hash = await bcrypt.hash("Admin123", 10);
  const admin = await prisma.admin.upsert({
    where: { email: "admin@test.com" },
    update: { passwordHash: hash, status: "ACTIVE" },
    create: { name: "Admin", email: "admin@test.com", passwordHash: hash, status: "ACTIVE" },
  });
  console.log("Reset done for:", admin.email, "status:", admin.status);
  const all = await prisma.admin.findMany({ select: { email: true, status: true } });
  console.log("All admins:", all);
}
main().catch((e) => console.log("Error:", e.message)).finally(() => prisma.$disconnect());
