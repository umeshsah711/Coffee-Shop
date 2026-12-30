import jwt from "jsonwebtoken";
export function auth(req, res, next) {
    try {
        const t = (req.headers.authorization || "").replace(/^Bearer /, "");
        if (!t) throw Error();
        req.owner = jwt.verify(t, process.env.JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ message: "Please log in again" });
    }
}
