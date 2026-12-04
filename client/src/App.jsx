import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleHelp,
  Coffee,
  CreditCard,
  HeartPulse,
  House,
  LoaderCircle,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrainFront,
  Utensils
} from "lucide-react";

const categoryDetails = {
  Food: { icon: Utensils, color: "coral" },
  Transport: { icon: TrainFront, color: "blue" },
  Shopping: { icon: ShoppingBag, color: "purple" },
  Bills: { icon: House, color: "yellow" },
  Health: { icon: HeartPulse, color: "pink" },
  Other: { icon: Sparkles, color: "green" }
};

const formatAmount = (value) =>
  Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

async function request(path, options) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options?.body ? { "Content-Type": "application/json" } : {}),
      ...options?.headers
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Could not complete your request.");
  }

  return response.status === 204 ? null : response.json();
}

function App() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: "", amount: "", category: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([request("/api/expenses"), request("/api/categories")])
      .then(([expenseRows, categoryRows]) => {
        setExpenses(expenseRows);
        setCategories(categoryRows);
        setForm((current) => ({ ...current, category: categoryRows[0] ?? "" }));
      })
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  const total = useMemo(
    () => expenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
    [expenses]
  );

  async function addExpense(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const expense = await request("/api/expenses", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setExpenses((current) => [expense, ...current]);
      setForm((current) => ({ ...current, title: "", amount: "" }));
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteExpense(id) {
    setError("");
    setDeletingId(id);
    try {
      await request(`/api/expenses/${id}`, { method: "DELETE" });
      setExpenses((current) => current.filter((expense) => expense.id !== id));
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Everyday home">
          <span className="brand-mark"><span /><span /><span /></span>
          <span>everyday<span className="brand-period">.</span></span>
        </a>
        <div className="topbar-right">
          <span className="today-label">YOUR MONEY, IN THE MOMENT</span>
          <div className="avatar" aria-label="Your profile">Y</div>
        </div>
      </header>

      <main className="main-content">
        <section className="welcome-row">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL FINANCE SPACE</p>
            <h1>A little more <span>mindful.</span></h1>
            <p className="welcome-copy">The little things add up. Keep an eye on them.</p>
          </div>
          <div className="date-chip">
            <span className="date-icon"><Sparkles size={15} /></span>
            <span>{new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date())}</span>
          </div>
        </section>

        <section className="summary-card" aria-label="Expense summary">
          <div className="summary-main">
            <div className="summary-label"><span className="summary-icon"><CreditCard size={16} /></span> TOTAL SPENT</div>
            <div className="total-amount"><span className="amount-symbol">$</span>{formatAmount(total)}</div>
            <p className="summary-note">Across <strong>{expenses.length} {expenses.length === 1 ? "expense" : "expenses"}</strong> you’ve logged</p>
          </div>
          <div className="summary-side">
            <div className="summary-orbit orbit-one" />
            <div className="summary-orbit orbit-two" />
            <div className="summary-orbit orbit-three" />
            <div className="summary-side-content">
              <span className="summary-side-icon"><ArrowDownLeft size={17} /></span>
              <span className="side-caption">A good habit</span>
              <span className="side-title">Awareness is<br />everything.</span>
            </div>
          </div>
        </section>

        {error && <div className="error-banner" role="alert">{error}</div>}

        <div className="content-grid">
          <section className="expenses-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow section-eyebrow">YOUR ACTIVITY</p>
                <h2>Recent expenses <span className="count-badge">{expenses.length}</span></h2>
              </div>
              <span className="sort-label">LATEST FIRST <ChevronDown size={14} /></span>
            </div>

            {loading ? (
              <div className="loading-state"><LoaderCircle className="spinner" size={22} /> Loading your expenses…</div>
            ) : expenses.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon"><Coffee size={21} /></span>
                <h3>A fresh start.</h3>
                <p>Your expenses will show up here once you add the first one.</p>
              </div>
            ) : (
              <div className="expense-list">
                {expenses.map((expense) => {
                  const detail = categoryDetails[expense.category] ?? categoryDetails.Other;
                  const CategoryIcon = detail.icon;
                  return (
                    <article className="expense-row" key={expense.id}>
                      <span className={`category-icon ${detail.color}`}><CategoryIcon size={18} /></span>
                      <div className="expense-info">
                        <span className="expense-title">{expense.title}</span>
                        <span className="expense-meta">{expense.category}<span className="meta-dot">·</span>{new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(expense.created_at))}</span>
                      </div>
                      <span className="expense-amount"><ArrowUpRight size={14} /> ${formatAmount(expense.amount)}</span>
                      <button
                        className="delete-button"
                        type="button"
                        aria-label={`Delete ${expense.title}`}
                        disabled={deletingId === expense.id}
                        onClick={() => deleteExpense(expense.id)}
                      >
                        {deletingId === expense.id ? <LoaderCircle className="spinner" size={16} /> : <Trash2 size={16} />}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
            <div className="list-footer"><span className="footer-check"><Check size={12} /></span> That’s everything for now</div>
          </section>

          <aside className="add-panel">
            <div className="add-heading">
              <span className="add-icon"><Plus size={18} /></span>
              <div><p className="eyebrow section-eyebrow">JUST A LITTLE NOTE</p><h2>Add an expense</h2></div>
            </div>
            <p className="form-intro">Every detail helps you see the bigger picture.</p>
            <form onSubmit={addExpense}>
              <label className="field-label" htmlFor="expense-title">WHAT WAS IT FOR?</label>
              <input
                id="expense-title"
                className="text-input"
                type="text"
                placeholder="e.g. Morning coffee"
                maxLength={120}
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
              />
              <label className="field-label" htmlFor="expense-amount">HOW MUCH?</label>
              <div className="amount-input-wrap">
                <span className="input-currency">$</span>
                <input
                  id="expense-amount"
                  className="text-input amount-input"
                  type="number"
                  min="0.01"
                  max="9999999999.99"
                  step="0.01"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(event) => setForm({ ...form, amount: event.target.value })}
                  required
                />
              </div>
              <label className="field-label" htmlFor="expense-category">PICK A CATEGORY</label>
              <div className="select-wrap">
                <select
                  id="expense-category"
                  className="text-input select-input"
                  value={form.category}
                  onChange={(event) => setForm({ ...form, category: event.target.value })}
                  required
                >
                  {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
                <ChevronDown size={16} />
              </div>
              <button className="submit-button" type="submit" disabled={saving || loading}>
                {saving ? <LoaderCircle className="spinner" size={17} /> : <Plus size={17} />}
                {saving ? "Adding…" : "Add to expenses"}
              </button>
            </form>
            <div className="privacy-note"><CircleHelp size={14} /><span>Your spending, just for you.</span></div>
          </aside>
        </div>

        <footer className="page-footer"><span>MADE FOR THE EVERYDAY</span><span className="footer-sparkle">✳</span><span>ONE STEP AT A TIME</span></footer>
      </main>
    </div>
  );
}

export default App;
