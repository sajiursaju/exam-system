const db = require("./src/lib/prisma");

async function reset() {
    console.log("Resetting book orders...");

    // 1. Get all orders to return PHYSICAL stock back
    const orders = await db.bookOrder.findMany({
        include: { items: true },
    });

    // 2. Return stock for PHYSICAL items (if order was not CANCELLED)
    for (const order of orders) {
        for (const item of order.items) {
            if (item.type === "PHYSICAL" && order.status !== "CANCELLED") {
                await db.book.update({
                    where: { id: item.bookId },
                    data: { stock: { increment: item.qty || 1 } },
                });
                console.log(`Stock returned: Book ${item.bookId} +${item.qty}`);
            }
        }
    }

    // 3. Delete items first, then orders (foreign key)
    await db.bookOrderItem.deleteMany({});
    await db.bookOrder.deleteMany({});

    console.log("✅ All book orders deleted. Now you can test fresh.");
    await db.$disconnect();
}

reset().catch((e) => {
    console.error(e);
    process.exit(1);
});