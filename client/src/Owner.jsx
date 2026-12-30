import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Coffee, LogOut, Download, RefreshCw } from "lucide-react";
import api from "./api";
const money = (n) => `NPR ${Number(n || 0).toFixed(2)}`,
    today = () => new Date().toLocaleDateString("en-CA");
export default function Owner() {
    const [token, setToken] = useState(localStorage.getItem("ownerToken") || ""),
        [user, setUser] = useState("owner"),
        [pass, setPass] = useState(""),
        [date, setDate] = useState(today()),
        [data, setData] = useState(null),
        [menu, setMenu] = useState([]),
        [err, setErr] = useState(""),
        [expense, setExpense] = useState({ title: "", amount: "" }),
        [item, setItem] = useState({
            name: "",
            category: "Coffee",
            description: "",
            price: "",
        });
    async function load() {
        const [a, b] = await Promise.all([
            api.get(`/dashboard/summary?date=${date}`),
            api.get("/menu/all"),
        ]);
        setData(a.data);
        setMenu(b.data);
    }
    useEffect(() => {
        if (token)
            load().catch((e) => setErr(e.response?.data?.message || "Load failed"));
    }, [token, date]);
    async function login(e) {
        e.preventDefault();
        try {
            const r = await api.post("/auth/login", {
                username: user,
                password: pass,
            });
            localStorage.setItem("ownerToken", r.data.token);
            setToken(r.data.token);
            setErr("");
        } catch (e) {
            setErr(e.response?.data?.message || "Login failed");
        }
    }
    async function expenseAdd(e) {
        e.preventDefault();
        await api.post("/expenses", { ...expense, spentOn: date });
        setExpense({ title: "", amount: "" });
        load();
    }
    async function itemAdd(e) {
        e.preventDefault();
        await api.post("/menu", item);
        setItem({ name: "", category: "Coffee", description: "", price: "" });
        load();
    }
    async function status(id, status) {
        await api.patch(`/orders/${id}/status`, { status });
        load();
    }
    async function toggle(x) {
        await api.patch(`/menu/${x._id}`, { available: !x.available });
        load();
    }
    async function csv() {
        const r = await api.get(`/dashboard/export?date=${date}`, {
            responseType: "blob",
        });
        const u = URL.createObjectURL(r.data),
            a = document.createElement("a");
        a.href = u;
        a.download = `sales-${date}.csv`;
        a.click();
        URL.revokeObjectURL(u);
    }
    if (!token)
        return (
            <div className="login">
                <form onSubmit={login}>
                    <Coffee />
                    <small>UMESH COFFEE HOUSE</small>
                    <h1>Owner login</h1>
                    <input
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                        placeholder="Username"
                    />
                    <input
                        type="password"
                        value={pass}
                        onChange={(e) => setPass(e.target.value)}
                        placeholder="Password"
                    />
                    {err && <p>{err}</p>}
                    <button>Sign in</button>
                    <Link to="/">Back to menu</Link>
                </form>
            </div>
        );
    return (
        <div className="owner">
            <header>
                <b>
                    <Coffee /> Umesh Coffee House
                </b>
                <span>
                    <Link to="/">Customer menu</Link>
                    <button
                        onClick={() => {
                            localStorage.removeItem("ownerToken");
                            setToken("");
                        }}
                    >
                        <LogOut size={15} /> Logout
                    </button>
                </span>
            </header>
            <main>
                <div className="heading">
                    <div>
                        <small>BUSINESS OVERVIEW</small>
                        <h1>Owner dashboard</h1>
                    </div>
                    <div>
                        <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                        <button onClick={load}>
                            <RefreshCw size={15} />
                        </button>
                        <button onClick={csv}>
                            <Download size={15} /> CSV
                        </button>
                    </div>
                </div>
                {err && <p>{err}</p>}
                {data && (
                    <>
                        <div className="stats">
                            <div>
                                <small>Revenue</small>
                                <h2>{money(data.revenue)}</h2>
                            </div>
                            <div>
                                <small>Expenses</small>
                                <h2>{money(data.expenseTotal)}</h2>
                            </div>
                            <div>
                                <small>Estimated profit</small>
                                <h2>{money(data.estimatedProfit)}</h2>
                            </div>
                        </div>
                        <section className="panel">
                            <h2>Orders · {data.orders.length}</h2>
                            {data.orders.length === 0 ? (
                                <p>No orders for this date.</p>
                            ) : (
                                <div className="scroll">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Time / Order</th>
                                                <th>Customer</th>
                                                <th>Items</th>
                                                <th>Total</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.orders.map((o) => (
                                                <tr key={o._id}>
                                                    <td>
                                                        #{o._id.slice(-6)}
                                                        <small>
                                                            {new Date(o.createdAt).toLocaleTimeString()}
                                                        </small>
                                                    </td>
                                                    <td>
                                                        {o.customerName}
                                                        <small>{o.customerPhone}</small>
                                                    </td>
                                                    <td>
                                                        {o.items
                                                            .map((i) => `${i.name} × ${i.quantity}`)
                                                            .join(", ")}
                                                    </td>
                                                    <td>{money(o.total)}</td>
                                                    <td>
                                                        <select
                                                            value={o.status}
                                                            onChange={(e) => status(o._id, e.target.value)}
                                                        >
                                                            {[
                                                                "New",
                                                                "Preparing",
                                                                "Ready",
                                                                "Completed",
                                                                "Cancelled",
                                                            ].map((s) => (
                                                                <option>{s}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                        <div className="cols">
                            <section className="panel">
                                <h2>Daily item sales</h2>
                                {Object.entries(data.sold).length ? (
                                    Object.entries(data.sold).map(([k, v]) => (
                                        <p className="row" key={k}>
                                            {k}
                                            <b>{v} sold</b>
                                        </p>
                                    ))
                                ) : (
                                    <p>No items sold.</p>
                                )}
                            </section>
                            <section className="panel">
                                <h2>Add expense</h2>
                                <form onSubmit={expenseAdd}>
                                    <input
                                        required
                                        placeholder="Expense title"
                                        value={expense.title}
                                        onChange={(e) =>
                                            setExpense({ ...expense, title: e.target.value })
                                        }
                                    />
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step=".01"
                                        placeholder="Amount NPR"
                                        value={expense.amount}
                                        onChange={(e) =>
                                            setExpense({ ...expense, amount: e.target.value })
                                        }
                                    />
                                    <button>Add expense</button>
                                </form>
                                {data.expenses.map((x) => (
                                    <p className="row" key={x._id}>
                                        {x.title}
                                        <b>{money(x.amount)}</b>
                                    </p>
                                ))}
                            </section>
                            <section className="panel">
                                <h2>Add menu item</h2>
                                <form onSubmit={itemAdd}>
                                    <input
                                        required
                                        placeholder="Item name"
                                        value={item.name}
                                        onChange={(e) => setItem({ ...item, name: e.target.value })}
                                    />
                                    <input
                                        placeholder="Category"
                                        value={item.category}
                                        onChange={(e) =>
                                            setItem({ ...item, category: e.target.value })
                                        }
                                    />
                                    <input
                                        placeholder="Description"
                                        value={item.description}
                                        onChange={(e) =>
                                            setItem({ ...item, description: e.target.value })
                                        }
                                    />
                                    <input
                                        required
                                        type="number"
                                        min="0"
                                        step=".01"
                                        placeholder="Price NPR"
                                        value={item.price}
                                        onChange={(e) =>
                                            setItem({ ...item, price: e.target.value })
                                        }
                                    />
                                    <button>Add item</button>
                                </form>
                            </section>
                            <section className="panel">
                                <h2>Menu availability</h2>
                                {menu.map((x) => (
                                    <p className="row" key={x._id}>
                                        {x.name}
                                        <button className="smallbtn" onClick={() => toggle(x)}>
                                            {x.available ? "Available" : "Hidden"}
                                        </button>
                                    </p>
                                ))}
                            </section>
                            {/* <section className="panel qr">
                                <h2>Customer QR code</h2>
                                <p>
                                    Set PUBLIC_BASE_URL to your public website before printing.
                                </p>
                                <a href="/api/qr" target="_blank">
                                    Open QR image ↗
                                </a>
                            </section> */}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
