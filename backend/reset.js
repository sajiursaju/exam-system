const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
async function main() {
    await prisma.$executeRawUnsafe(`SET FOREIGN_KEY_CHECKS=0`);
    await prisma.bookOrderItem.deleteMany({});
    await prisma.bookOrder.deleteMany({});
    await prisma.book.deleteMany({});
    await prisma.$executeRawUnsafe(`ALTER TABLE book_order_items AUTO_INCREMENT=1`);
    await prisma.$executeRawUnsafe(`ALTER TABLE book_orders AUTO_INCREMENT=1`);
    await prisma.$executeRawUnsafe(`ALTER TABLE books AUTO_INCREMENT=1`);
    await prisma.$executeRawUnsafe(`SET FOREIGN_KEY_CHECKS=1`);
    console.log("DONE - Books: 0, Orders: 0");
    await prisma.$disconnect();
}
main();