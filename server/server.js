import "dotenv/config";
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import QRCode from "qrcode";
import connectDB from "./config/db.js";
import { Menu, Order, Expense } from "./models.js";
import { auth } from "./auth.js";
import { notify } from "./notify.js";
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());
const shop = () => process.env.SHOP_NAME || "Umesh Coffee House";
app.get("/api/config", (q, s) =>
    s.json({ shopName: shop(), currency: process.env.CURRENCY || "NPR" }),
);
app.get("/api/health", (q, s) => s.json({ status: "ok" }));
app.get("/api/qr", async (q, s, n) => {
    try {
        s.type("png").send(
            await QRCode.toBuffer(
                (process.env.PUBLIC_BASE_URL || "http://localhost:5173").replace(
                    /\/$/,
                    "",
                ) + "/",
                { width: 420 },
            ),
        );
    } catch (e) {
        n(e);
    }
});
app.post("/api/auth/login", (q, s) => {
    if (
        q.body.username !== process.env.OWNER_USERNAME ||
        q.body.password !== process.env.OWNER_PASSWORD
    )
        return s.status(401).json({ message: "Invalid username or password" });
    s.json({
        token: jwt.sign({ username: q.body.username }, process.env.JWT_SECRET, {
            expiresIn: "12h",
        }),
    });
});
app.get("/api/menu", async (q, s, n) => {
    try {
        s.json(await Menu.find({ available: true }).sort({ category: 1, name: 1 }));
    } catch (e) {
        n(e);
    }
});
app.get("/api/menu/all", auth, async (q, s, n) => {
    try {
        s.json(await Menu.find().sort({ name: 1 }));
    } catch (e) {
        n(e);
    }
});
app.post("/api/menu", auth, async (q, s, n) => {
    try {
        const { name, category, description, price } = q.body;
        if (!name || !Number.isFinite(+price) || +price < 0)
            return s.status(400).json({ message: "Enter valid item details" });
        s.status(201).json(
            await Menu.create({ name, category, description, price: +price }),
        );
    } catch (e) {
        n(e);
    }
});
app.patch("/api/menu/:id", auth, async (q, s, n) => {
    try {
        const x = await Menu.findByIdAndUpdate(q.params.id, q.body, {
            new: true,
            runValidators: true,
        });
        if (!x) return s.status(404).json({ message: "Item not found" });
        s.json(x);
    } catch (e) {
        n(e);
    }
});
app.post("/api/orders", async (q, s, n) => {
    try {
        if (!Array.isArray(q.body.items) || !q.body.items.length)
            return s.status(400).json({ message: "Cart is empty" });
        const items = [];
        for (const row of q.body.items) {
            const m = await Menu.findOne({ _id: row.menuItemId, available: true });
            if (!m)
                return s
                    .status(400)
                    .json({ message: "Menu item unavailable; refresh menu" });
            items.push({
                menuItem: m._id,
                name: m.name,
                price: m.price,
                quantity: Math.max(1, Math.min(50, +row.quantity || 1)),
            });
        }
        const total = items.reduce((a, i) => a + i.price * i.quantity, 0);
        const o = await Order.create({
            customerName: String(q.body.customerName || "Walk-in").slice(0, 80),
            customerPhone: q.body.customerPhone,
            items,
            total,
        });
        notify(o).catch((e) => console.error(e));
        s.status(201).json({ orderId: o._id, total });
    } catch (e) {
        n(e);
    }
});
app.get("/api/orders", auth, async (q, s, n) => {
    try {
        const d = q.query.date || new Date().toISOString().slice(0, 10),
            a = new Date(d + "T00:00:00"),
            b = new Date(d + "T23:59:59.999");
        s.json(
            await Order.find({ createdAt: { $gte: a, $lte: b } }).sort({
                createdAt: -1,
            }),
        );
    } catch (e) {
        n(e);
    }
});
app.patch("/api/orders/:id/status", auth, async (q, s, n) => {
    try {
        const o = await Order.findByIdAndUpdate(
            q.params.id,
            { status: q.body.status },
            { new: true },
        );
        if (!o) return s.status(404).json({ message: "Order not found" });
        s.json(o);
    } catch (e) {
        n(e);
    }
});
app.get("/api/expenses", auth, async (q, s, n) => {
    try {
        const d = q.query.date || new Date().toISOString().slice(0, 10),
            a = new Date(d + "T00:00:00"),
            b = new Date(d + "T23:59:59.999");
        s.json(
            await Expense.find({ spentOn: { $gte: a, $lte: b } }).sort({
                createdAt: -1,
            }),
        );
    } catch (e) {
        n(e);
    }
});
app.post("/api/expenses", auth, async (q, s, n) => {
    try {
        const { title, amount, spentOn } = q.body;
        if (!title || !Number.isFinite(+amount) || +amount < 0)
            return s.status(400).json({ message: "Enter valid expense details" });
        s.status(201).json(
            await Expense.create({
                title,
                amount: +amount,
                spentOn: spentOn ? new Date(spentOn + "T12:00:00") : new Date(),
            }),
        );
    } catch (e) {
        n(e);
    }
});
app.get("/api/dashboard/summary", auth, async (q, s, n) => {
    try {
        const d = q.query.date || new Date().toISOString().slice(0, 10),
            a = new Date(d + "T00:00:00"),
            b = new Date(d + "T23:59:59.999");
        const [orders, expenses] = await Promise.all([
            Order.find({ createdAt: { $gte: a, $lte: b } }).sort({ createdAt: -1 }),
            Expense.find({ spentOn: { $gte: a, $lte: b } }),
        ]);
        const valid = orders.filter((o) => o.status !== "Cancelled"),
            revenue = valid.reduce((x, o) => x + o.total, 0),
            expenseTotal = expenses.reduce((x, e) => x + e.amount, 0),
            sold = {};
        valid.forEach((o) =>
            o.items.forEach((i) => (sold[i.name] = (sold[i.name] || 0) + i.quantity)),
        );
        s.json({
            orders,
            expenses,
            revenue,
            expenseTotal,
            estimatedProfit: revenue - expenseTotal,
            sold,
        });
    } catch (e) {
        n(e);
    }
});
app.get("/api/dashboard/export", auth, async (q, s, n) => {
    try {
        const d = q.query.date || new Date().toISOString().slice(0, 10),
            a = new Date(d + "T00:00:00"),
            b = new Date(d + "T23:59:59.999"),
            orders = await Order.find({ createdAt: { $gte: a, $lte: b } });
        const esc = (x) => `"${String(x ?? "").replaceAll('"', '""')}"`;
        const lines = [
            "Order,Customer,Phone,Items,Total,Status,Created",
            ...orders.map((o) =>
                [
                    o._id,
                    o.customerName,
                    o.customerPhone,
                    o.items.map((i) => `${i.name} x${i.quantity}`).join("; "),
                    o.total,
                    o.status,
                    o.createdAt.toISOString(),
                ]
                    .map(esc)
                    .join(","),
            ),
        ];
        s.setHeader("Content-Disposition", `attachment; filename=sales-${d}.csv`);
        s.type("text/csv").send(lines.join("\n"));
    } catch (e) {
        n(e);
    }
});
app.use((e, q, s, n) => {
    console.error(e);
    s.status(500).json({ message: e.message || "Server error" });
});
const port = process.env.PORT || 5000;
connectDB()
    .then(async () => {
        if (!(await Menu.countDocuments()))
            await Menu.insertMany([
                { name: "Espresso", category: "Coffee", price: 150 },
                { name: "Americano", category: "Coffee", price: 180 },
                { name: "Cappuccino", category: "Coffee", price: 220 },
                { name: "Milk Tea", category: "Tea", price: 80 },
                { name: "Cold Coffee", category: "Cold Drinks", price: 250 },
                { name: "Chocolate Muffin", category: "Snacks", price: 130 },
            ]);
        app.listen(port, () => console.log(`API running on ${port}`));
    })
    .catch((e) => {
        console.error(e.message);
        process.exit(1);
    });
