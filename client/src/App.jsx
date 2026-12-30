import { useEffect, useMemo, useState } from "react";
import { Coffee, Plus, Minus, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import api from "./api";
const money = (n, c) => `${c} ${Number(n || 0).toFixed(2)}`;
export default function App() {
    const [cfg, setCfg] = useState({
        shopName: "Umesh Coffee House",
        currency: "NPR",
    }),
        [menu, setMenu] = useState([]),
        [cart, setCart] = useState({}),
        [name, setName] = useState(""),
        [phone, setPhone] = useState(""),
        [msg, setMsg] = useState("");
    useEffect(() => {
        Promise.all([api.get("/config"), api.get("/menu")])
            .then(([a, b]) => {
                setCfg(a.data);
                setMenu(b.data);
            })
            .catch(() => setMsg("Menu unavailable. Check backend and MongoDB."));
    }, []);
    const chosen = useMemo(() => menu.filter((x) => cart[x._id]), [menu, cart]),
        total = chosen.reduce((s, x) => s + x.price * cart[x._id], 0);
    function qty(id, n) {
        setCart((p) => ({ ...p, [id]: Math.max(0, (p[id] || 0) + n) }));
    }
    async function order() {
        if (!chosen.length) return setMsg("Add an item first.");
        try {
            const r = await api.post("/orders", {
                customerName: name,
                customerPhone: phone,
                items: chosen.map((x) => ({
                    menuItemId: x._id,
                    quantity: cart[x._id],
                })),
            });
            setMsg(
                `Order received! Reference ${r.data.orderId.slice(-6).toUpperCase()}.`,
            );
            setCart({});
            setName("");
            setPhone("");
        } catch (e) {
            setMsg(e.response?.data?.message || "Order failed");
        }
    }
    return (
        <div>
            <header className="hero">
                <nav className="topnav">
                    <Link to="/owner">Owner Login</Link>
                </nav>
                <div className="brand">
                    <Coffee /> FRESHLY BREWED · KATHMANDU
                </div>
                <h1>{cfg.shopName}</h1>
                <p>Good coffee, good company, something delicious.</p>
                <a href="#menu">Explore our menu ↓</a>
            </header>
            <main className="layout">
                <section id="menu">
                    <small>MADE FRESH FOR YOU</small>
                    <h2>Find your favourite</h2>
                    <div className="grid">
                        {menu.map((x) => (
                            <article className="item" key={x._id}>
                                <div className="cup">
                                    <Coffee />
                                </div>
                                <small>{x.category}</small>
                                <h3>{x.name}</h3>
                                <p>{x.description || "Freshly prepared for you."}</p>
                                <div className="itembottom">
                                    <b>{money(x.price, cfg.currency)}</b>
                                    <button onClick={() => qty(x._id, 1)}>
                                        <Plus size={16} />
                                    </button>
                                </div>
                                {cart[x._id] > 0 && (
                                    <div className="qty">
                                        <button onClick={() => qty(x._id, -1)}>
                                            <Minus size={14} />
                                        </button>
                                        {cart[x._id]}
                                        <button onClick={() => qty(x._id, 1)}>
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
                <aside className="cart">
                    <ShoppingBag />
                    <h2>Your order</h2>
                    <label>
                        Your name
                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Name"
                        />
                    </label>
                    <label>
                        Phone
                        <input
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="98XXXXXXXX"
                        />
                    </label>
                    <div className="cartitems">
                        {chosen.length ? (
                            chosen.map((x) => (
                                <p key={x._id}>
                                    {x.name} × {cart[x._id]}{" "}
                                    <b>{money(x.price * cart[x._id], cfg.currency)}</b>
                                </p>
                            ))
                        ) : (
                            <p>Your cart is empty.</p>
                        )}
                    </div>
                    <h3 className="total">
                        Total <b>{money(total, cfg.currency)}</b>
                    </h3>
                    <button
                        className="checkout"
                        disabled={!chosen.length}
                        onClick={order}
                    >
                        Place order →
                    </button>
                    {msg && <p className="message">{msg}</p>}
                    <p className="note">Your order is sent to our team.</p>
                </aside>
            </main>
            <footer>
                © {new Date().getFullYear()} {cfg.shopName} · Kathmandu, Nepal ·{" "}
                {/* <Link to="/owner">Owner login</Link> */}
            </footer>
        </div>
    );
}
