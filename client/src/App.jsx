import { useEffect, useMemo, useState } from "react";
import { Coffee, Plus, Minus, ShoppingBag, MapPin, Phone, Instagram, Facebook, Leaf } from "lucide-react";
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
        [msg, setMsg] = useState(""),
        [selectedCategory, setSelectedCategory] = useState("All");
    useEffect(() => {
        Promise.all([api.get("/config"), api.get("/menu")])
            .then(([a, b]) => {
                setCfg(a.data);
                setMenu(b.data);
            })
            .catch(() => setMsg("Menu unavailable. Check backend and MongoDB."));
    }, []);
    const visibleMenu = useMemo(
        () => selectedCategory === "All" ? menu : menu.filter((x) => String(x.category || "").toLowerCase().includes(selectedCategory.toLowerCase())),
        [menu, selectedCategory]
    );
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
                <nav className="topnav"><Link to="/owner">Owner Login</Link></nav>
                <div className="hero-content">
                    <div className="brand"><Coffee size={17} /> FRESHLY BREWED · BALKUMARI</div>
                    <p className="hero-kicker">A LITTLE MOMENT OF HAPPINESS</p>
                    <h1>{cfg.shopName}</h1>
                    <p className="hero-subtitle">Good coffee, good company, something delicious.</p>
                    <a href="#menu">Explore our menu <span>↓</span></a>
                </div>
                <div className="hero-bottom"><span>CRAFTED WITH CARE</span><span>MADE FOR YOUR EVERYDAY</span></div>
            </header>
            <main className="layout">
                <section id="menu">
                    <small>MADE FRESH FOR YOU</small>
                    <h2>Find your favourite</h2>
                    <p className="section-intro">Choose your mood. We’ll make it fresh.</p>
                    <div className="category-tiles">
                        <button className={`category-tile coffee-tile ${selectedCategory === "Coffee" ? "active" : ""}`} onClick={() => setSelectedCategory(selectedCategory === "Coffee" ? "All" : "Coffee")}>
                            <span className="tile-eyebrow">RICH · BOLD · SMOOTH</span><strong>Coffee</strong><span className="tile-cta">Explore coffee ↗</span>
                        </button>
                        <button className={`category-tile tea-tile ${selectedCategory === "Tea" ? "active" : ""}`} onClick={() => setSelectedCategory(selectedCategory === "Tea" ? "All" : "Tea")}>
                            <span className="tile-eyebrow">FRESH · CALM · COMFORTING</span><strong>Tea</strong><span className="tile-cta">Explore tea ↗</span>
                        </button>
                    </div>
                    <div className="menu-heading"><div><small>OUR SELECTION</small><h3>{selectedCategory === "All" ? "The menu" : `${selectedCategory} menu`}</h3></div>{selectedCategory !== "All" && <button className="show-all" onClick={() => setSelectedCategory("All")}>Show all</button>}</div>
                    <div className="grid">
                        {visibleMenu.map((x) => (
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
            <footer className="site-footer">
                <div className="footer-inner">
                    <div className="footer-brand"><div className="footer-logo"><Coffee size={25} /></div><h2>{cfg.shopName}</h2><p>Good things happen over a great cup.</p>
                        <div className="social-links"><a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={17} /></a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a></div>
                    </div>
                    <div className="footer-column"><h3>Visit us</h3><p><MapPin size={16} /> Balkumari, Nepal</p><p><Phone size={16} /> +977 9801001010</p></div>
                    <div className="footer-column"><h3>Our services</h3><p><Coffee size={16} /> Freshly brewed coffee & tea</p><p><ShoppingBag size={16} /> Easy online ordering</p><p><Leaf size={16} /> Made fresh with care</p></div>
                </div>
                <div className="footer-bottom"><span>© {new Date().getFullYear()} {cfg.shopName}. All rights reserved.</span><Link to="/owner">Owner login</Link><span>Made for coffee moments.</span></div>
            </footer>
        </div>
    );
}
