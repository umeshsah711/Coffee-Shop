import nodemailer from "nodemailer";
export async function notify(order) {
    const currency = process.env.CURRENCY || "NPR";
    const body = `New order #${order._id}\n${process.env.SHOP_NAME}\nCustomer: ${order.customerName}\nPhone: ${order.customerPhone || "-"}\n${order.items.map((i) => `${i.name} x${i.quantity} = ${currency} ${(i.price * i.quantity).toFixed(2)}`).join("\n")}\nTotal: ${currency} ${order.total.toFixed(2)}`;
    if (
        process.env.WHATSAPP_PHONE_NUMBER_ID &&
        process.env.WHATSAPP_ACCESS_TOKEN &&
        process.env.WHATSAPP_OWNER_NUMBER
    ) {
        try {
            const r = await fetch(
                `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        messaging_product: "whatsapp",
                        to: process.env.WHATSAPP_OWNER_NUMBER,
                        type: "text",
                        text: { body },
                    }),
                },
            );
            if (!r.ok) console.error("WhatsApp notification failed", await r.text());
        } catch (e) {
            console.error(e.message);
        }
    }
    if (
        process.env.SMTP_HOST &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASS &&
        process.env.ORDER_EMAIL_TO
    ) {
        try {
            const t = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: +(process.env.SMTP_PORT || 465),
                secure: process.env.SMTP_SECURE !== "false",
                auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
            });
            await t.sendMail({
                from: process.env.SMTP_USER,
                to: process.env.ORDER_EMAIL_TO,
                subject: `New order - ${process.env.SHOP_NAME}`,
                text: body,
            });
        } catch (e) {
            console.error(e.message);
        }
    }
}
