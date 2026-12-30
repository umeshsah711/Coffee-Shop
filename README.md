# Umesh Coffee House — MERN

QR-based customer menu and ordering, owner dashboard, order status management, daily item sales, revenue, expenses, estimated profit, CSV export, QR generation, optional WhatsApp and email notifications.

## Stack
MongoDB, Express, React (Vite), Node.js.

## Run in VS Code
1. Install Node.js 18+ and MongoDB (local) or create a MongoDB Atlas database.
2. Extract this ZIP and open this folder in VS Code.
3. In the project root terminal run: `npm install` then `npm run install:all`.
4. Copy `server/.env.example` to `server/.env`.
5. Set `MONGO_URI`, `JWT_SECRET`, and a strong `OWNER_PASSWORD`.
6. Run `npm run dev`.
7. Customer menu: http://localhost:5173
8. Owner dashboard: http://localhost:5173/owner

Default owner username is `owner`; set your own password in `server/.env` before use.

## Shop settings
Preconfigured for Umesh Coffee House, Kathmandu, Nepal; phone +977 9845495242; email umeshsah7171@gmail.com; currency NPR.

## Notifications
WhatsApp automatic alerts require Meta WhatsApp Business Cloud API credentials (`WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_OWNER_NUMBER=9779845495242`). Email alerts require SMTP credentials. For Gmail use an App Password. If credentials are empty, orders still save but notifications are skipped.

## QR / production
Backend QR endpoint: `/api/qr`. Set `PUBLIC_BASE_URL` to the deployed public HTTPS frontend URL before printing the QR. A localhost QR is not usable by customers outside your network. Set `CLIENT_ORIGIN` to your deployed frontend URL on the backend.

Orders, menu items and expenses are stored in MongoDB. Estimated profit is recorded revenue minus entered expenses, not full inventory accounting. Back up the database and test before live business use.


## Deploy with MongoDB Atlas
See [DEPLOYMENT-ATLAS.md](./DEPLOYMENT-ATLAS.md) for the complete Atlas + Render backend + Vercel frontend setup. The backend already connects through `MONGO_URI`; set that environment variable in Render rather than committing a real `.env` file.
