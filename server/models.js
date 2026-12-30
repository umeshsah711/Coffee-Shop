import mongoose from "mongoose";
const menuSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        category: { type: String, default: "Other" },
        description: String,
        price: { type: Number, min: 0, required: true },
        available: { type: Boolean, default: true },
    },
    { timestamps: true },
);
const orderSchema = new mongoose.Schema(
    {
        customerName: { type: String, default: "Walk-in" },
        customerPhone: String,
        items: [
            {
                menuItem: mongoose.Schema.Types.ObjectId,
                name: String,
                price: Number,
                quantity: Number,
            },
        ],
        total: Number,
        status: {
            type: String,
            default: "New",
            enum: ["New", "Preparing", "Ready", "Completed", "Cancelled"],
        },
    },
    { timestamps: true },
);
const expenseSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        amount: { type: Number, min: 0, required: true },
        spentOn: { type: Date, default: Date.now },
    },
    { timestamps: true },
);
export const Menu = mongoose.model("MenuItem", menuSchema);
export const Order = mongoose.model("Order", orderSchema);
export const Expense = mongoose.model("Expense", expenseSchema);
