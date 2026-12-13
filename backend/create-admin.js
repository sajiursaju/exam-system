const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();
async function main() {
  const hash = await bcrypt.hash("Admin123", 10);
  const admin = await prisma.admin.create({
    data: { name: "Admin", email: "admin@test.com", passwordHash: hash, status: "ACTIVE" },
  });
  console.log("Created admin:", admin.email);
}
main().catch((e) => console.log("Error:", e.message)).finally(() => prisma.$disconnect());
