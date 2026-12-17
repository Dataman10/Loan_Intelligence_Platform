import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  Activity,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Bell,
  ChevronRight,
  CircleHelp,
  Command,
  Gauge,
  LayoutDashboard,
  Menu,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const initial = {
  no_of_dependents: 0,
  education: "Graduate",
  self_employed: "No",
  income_annum: 1200000,
  loan_amount: 300000,
  loan_term: 12,
  cibil_score: 750,
  residential_assets_value: 0,
  commercial_assets_value: 0,
  luxury_assets_value: 0,
  bank_asset_value: 0,
};
const fields = [
  {
    key: "no_of_dependents",
    label: "Number of dependents",
    type: "number",
    group: "profile",
  },
  {
    key: "education",
    label: "Education",
    type: "select",
    options: ["Graduate", "Not Graduate"],
    group: "profile",
  },
  {
    key: "self_employed",
    label: "Employment status",
    type: "select",
    options: ["No", "Yes"],
    group: "profile",
  },
  {
    key: "income_annum",
    label: "Annual income (₹)",
    type: "number",
    group: "finance",
  },
  {
    key: "loan_amount",
    label: "Requested loan amount (₹)",
    type: "number",
    group: "finance",
  },
  {
    key: "loan_term",
    label: "Loan term (as trained)",
    type: "number",
    group: "finance",
  },
  {
    key: "cibil_score",
    label: "CIBIL score",
    type: "number",
    group: "finance",
  },
  {
    key: "residential_assets_value",
    label: "Residential assets (₹)",
    type: "number",
    group: "assets",
  },
  {
    key: "commercial_assets_value",
    label: "Commercial assets (₹)",
    type: "number",
    group: "assets",
  },
  {
    key: "luxury_assets_value",
    label: "Luxury assets (₹)",
    type: "number",
    group: "assets",
  },
  {
    key: "bank_asset_value",
    label: "Bank assets (₹)",
    type: "number",
    group: "assets",
  },
];
const formatINR = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

function Field({ field, value, onChange }) {
  return (
    <label className="field">
      <span>{field.label}</span>
      {field.type === "select" ? (
        <select
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
        >
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : (
        <input
          type="number"
          min="0"
          value={value}
          onChange={(e) => onChange(field.key, e.target.value)}
          required
        />
      )}
    </label>
  );
}

function App() {
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [health, setHealth] = useState("checking");
  const [mobileNav, setMobileNav] = useState(false);
  const [active, setActive] = useState("Overview");
  const [history, setHistory] = useState([]);
  const [view, setView] = useState("overview");

  useEffect(() => {
    axios
      .get(`${API}/api/v1/health`)
      .then((r) =>
        setHealth(r.data.models_loaded ? "online" : "models missing"),
      )
      .catch(() => setHealth("offline"));
  }, []);
  const change = (key, value) =>
    setForm((p) => ({
      ...p,
      [key]: ["education", "self_employed"].includes(key)
        ? value
        : value === ""
          ? ""
          : Number(value),
    }));
  const totals = useMemo(
    () => ({
      assets:
        Number(form.residential_assets_value || 0) +
        Number(form.commercial_assets_value || 0) +
        Number(form.luxury_assets_value || 0) +
        Number(form.bank_asset_value || 0),
    }),
    [form],
  );

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [
          k,
          ["education", "self_employed"].includes(k) ? v : Number(v),
        ]),
      );
      const { data } = await axios.post(`${API}/api/v1/predict`, payload);
      setResult(data);
      setHistory((p) =>
        [
          {
            id: Date.now(),
            approved: data.approved,
            probability: data.approval_probability,
            amount: data.predicted_loan_amount,
            date: new Date().toLocaleTimeString(),
          },
          ...p,
        ].slice(0, 6),
      );
      setView("result");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to connect to the prediction API. Check that the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }

  const chartData = [
    { name: "Mon", value: 32 },
    { name: "Tue", value: 45 },
    { name: "Wed", value: 39 },
    { name: "Thu", value: 58 },
    { name: "Fri", value: 52 },
    { name: "Sat", value: 70 },
    { name: "Sun", value: 64 },
  ];
  const nav = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "New assessment", icon: Plus },
    { label: "Risk insights", icon: Activity },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Command size={19} />
          </div>
          <div>
            <b>nexora</b>
            <small>LOAN INTELLIGENCE</small>
          </div>
          <button
            className="icon-btn close-nav"
            onClick={() => setMobileNav(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="workspace">
          <span className="workspace-avatar">FI</span>
          <div>
            <b>Fintech workspace</b>
            <small>Risk operations</small>
          </div>
          <ChevronRight size={15} />
        </div>
        <p className="nav-caption">WORKSPACE</p>
        <nav>
          {nav.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${active === label ? "selected" : ""}`}
              onClick={() => {
                setActive(label);
                setView(
                  label === "New assessment"
                    ? "form"
                    : label === "Risk insights"
                      ? "insights"
                      : "overview",
                );
                setMobileNav(false);
              }}
            >
              <Icon size={17} />
              {label}
              {label === "New assessment" && (
                <span className="nav-plus">+</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp size={17} />
            </div>
            <b>Need a hand?</b>
            <p>Explore the API docs and integration guide.</p>
            <a href={`${API}/docs`} target="_blank" rel="noreferrer">
              Open API docs <ArrowUpRight size={13} />
            </a>
          </div>
          <div className="user-profile">
            <div className="user-avatar">HM</div>
            <div>
              <b>Workspace admin</b>
              <small>Administrator</small>
            </div>
            <span className="online-dot" />
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button
            className="icon-btn mobile-menu"
            onClick={() => setMobileNav(true)}
          >
            <Menu />
          </button>
          <div className="breadcrumbs">
            Workspace <ChevronRight size={14} /> <b>{active}</b>
          </div>
          <div className="top-actions">
            <div
              className={`system-status ${health === "online" ? "is-online" : ""}`}
            >
              <i />
              {health === "online"
                ? "Models online"
                : health === "checking"
                  ? "Connecting"
                  : health}
            </div>
            <button className="icon-btn notification">
              <Bell size={18} />
              <i />
            </button>
            <div className="top-avatar">HM</div>
          </div>
        </header>
        <div className="content">
          <AnimatePresence mode="wait">
            {view === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <div className="page-heading">
                  <div>
                    <div className="eyebrow">
                      <Sparkles size={13} /> INTELLIGENT CREDIT DECISIONS
                    </div>
                    <h1>
                      Good afternoon<span className="heading-period">.</span>
                    </h1>
                    <p>
                      Your loan assessment command centre. Make informed
                      decisions with your two-stage ML pipeline.
                    </p>
                  </div>
                  <button
                    className="primary-btn"
                    onClick={() => {
                      setActive("New assessment");
                      setView("form");
                    }}
                  >
                    <Plus size={17} /> New assessment
                  </button>
                </div>
                <div className="hero-panel">
                  <div className="hero-orb orb-one" />
                  <div className="hero-orb orb-two" />
                  <div className="hero-copy">
                    <div className="hero-tag">
                      <ShieldCheck size={14} /> TWO-STAGE ML ENGINE
                    </div>
                    <h2>
                      Clarity behind
                      <br />
                      every credit decision.
                    </h2>
                    <p>
                      Evaluate applicant eligibility and estimate loan amounts
                      through your trained classification and regression models.
                    </p>
                    <button
                      className="hero-btn"
                      onClick={() => {
                        setActive("New assessment");
                        setView("form");
                      }}
                    >
                      Run an assessment <ArrowUpRight size={16} />
                    </button>
                  </div>
                  <div className="hero-visual">
                    <div className="visual-ring ring-a" />
                    <div className="visual-ring ring-b" />
                    <div className="visual-core">
                      <Gauge size={33} />
                      <b>AI</b>
                      <small>ENGINE</small>
                    </div>
                    <div className="float-chip chip-top">
                      <span className="chip-dot" /> Classification <b>01</b>
                    </div>
                    <div className="float-chip chip-bottom">
                      <span className="chip-dot purple" /> Regression <b>02</b>
                    </div>
                  </div>
                  <div className="hero-index">
                    01 <span>/</span> 02
                  </div>
                </div>
                <div className="section-heading">
                  <div>
                    <h3>Workspace overview</h3>
                    <p>A snapshot of your current assessment activity.</p>
                  </div>
                  <span className="period-label">
                    LIVE SESSION <i />
                  </span>
                </div>
                <div className="stats-grid">
                  <Stat
                    icon={Wallet}
                    label="Assessments run"
                    value={history.length.toString().padStart(2, "0")}
                    note="This session"
                    tone="blue"
                  />
                  <Stat
                    icon={BadgeCheck}
                    label="Approved"
                    value={history
                      .filter((x) => x.approved)
                      .length.toString()
                      .padStart(2, "0")}
                    note="This session"
                    tone="green"
                  />
                  <Stat
                    icon={ShieldCheck}
                    label="Rejected"
                    value={history
                      .filter((x) => !x.approved)
                      .length.toString()
                      .padStart(2, "0")}
                    note="This session"
                    tone="violet"
                  />
                  <Stat
                    icon={Banknote}
                    label="Model status"
                    value={health === "online" ? "Ready" : "Pending"}
                    note={
                      health === "online"
                        ? "Both models loaded"
                        : "Check API connection"
                    }
                    tone="amber"
                  />{" "}
                </div>
                <div className="lower-grid">
                  <section className="panel chart-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Assessment activity</h3>
                        <p>Illustrative weekly activity preview</p>
                      </div>
                      <span className="chart-legend">
                        <i /> Activity
                      </span>
                    </div>
                    <div className="chart-wrap">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                          <defs>
                            <linearGradient
                              id="areaFill"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#7894ff"
                                stopOpacity={0.24}
                              />
                              <stop
                                offset="95%"
                                stopColor="#7894ff"
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid stroke="#222b40" vertical={false} />
                          <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#7d879d", fontSize: 11 }}
                            dy={10}
                          />
                          <Tooltip
                            contentStyle={{
                              background: "#111a2c",
                              border: "1px solid #29344b",
                              borderRadius: 10,
                              color: "#fff",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#8ca2ff"
                            strokeWidth={2.5}
                            fill="url(#areaFill)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                  <section className="panel pipeline-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Prediction pipeline</h3>
                        <p>How your model makes a decision</p>
                      </div>
                      <span className="pipeline-live">LIVE</span>
                    </div>
                    <div className="pipeline-step">
                      <div className="step-icon blue-bg">
                        <ShieldCheck size={17} />
                      </div>
                      <div>
                        <b>Eligibility classification</b>
                        <small>Random Forest · Stage 01</small>
                      </div>
                      <span className="step-number">01</span>
                    </div>
                    <div className="pipeline-connector" />
                    <div className="pipeline-step">
                      <div className="step-icon purple-bg">
                        <Banknote size={17} />
                      </div>
                      <div>
                        <b>Loan amount estimation</b>
                        <small>Random Forest · Stage 02</small>
                      </div>
                      <span className="step-number">02</span>
                    </div>
                    <div className="pipeline-foot">
                      <span className="pulse-dot" />{" "}
                      {health === "online"
                        ? "Pipeline connected"
                        : "Waiting for model connection"}
                    </div>
                  </section>
                </div>
                <section className="panel recent-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent assessments</h3>
                      <p>Your latest predictions in this session</p>
                    </div>
                    <button
                      className="text-btn"
                      onClick={() => {
                        setActive("New assessment");
                        setView("form");
                      }}
                    >
                      Create assessment <ArrowUpRight size={14} />
                    </button>
                  </div>
                  {history.length ? (
                    history.map((h) => (
                      <div className="history-row" key={h.id}>
                        <div className="history-icon">
                          <Activity size={16} />
                        </div>
                        <div className="history-main">
                          <b>Applicant assessment</b>
                          <small>{h.date}</small>
                        </div>
                        <span
                          className={`result-pill ${h.approved ? "approved" : "rejected"}`}
                        >
                          {h.approved ? "Approved" : "Rejected"}
                        </span>
                        <b className="history-amount">
                          {h.amount == null ? "—" : formatINR(h.amount)}
                        </b>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">
                        <Activity size={20} />
                      </div>
                      <b>No assessments yet</b>
                      <span>
                        Run your first applicant assessment to see activity
                        here.
                      </span>
                      <button
                        className="text-btn"
                        onClick={() => {
                          setActive("New assessment");
                          setView("form");
                        }}
                      >
                        Start first assessment <ArrowUpRight size={14} />
                      </button>
                    </div>
                  )}
                </section>
              </motion.div>
            )}
            {view === "form" && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <div className="page-heading">
                  <div>
                    <div className="eyebrow">
                      <Sparkles size={13} /> APPLICANT UNDERWRITING
                    </div>
                    <h1>
                      New assessment<span className="heading-period">.</span>
                    </h1>
                    <p>
                      Enter applicant details to evaluate eligibility and
                      estimate the loan amount.
                    </p>
                  </div>
                  <div className="secure-note">
                    <ShieldCheck size={16} /> Secure model inference
                  </div>
                </div>
                <form onSubmit={submit} className="assessment-layout">
                  <div className="form-column">
                    <section className="panel form-panel">
                      <div className="form-section-title">
                        <span className="form-section-icon">01</span>
                        <div>
                          <h3>Applicant profile</h3>
                          <p>Basic information about the applicant.</p>
                        </div>
                      </div>
                      <div className="fields-grid">
                        {fields
                          .filter((f) => f.group === "profile")
                          .map((f) => (
                            <Field
                              key={f.key}
                              field={f}
                              value={form[f.key]}
                              onChange={change}
                            />
                          ))}
                      </div>
                    </section>
                    <section className="panel form-panel">
                      <div className="form-section-title">
                        <span className="form-section-icon">02</span>
                        <div>
                          <h3>Financial information</h3>
                          <p>Income, requested credit and credit score.</p>
                        </div>
                      </div>
                      <div className="fields-grid">
                        {fields
                          .filter((f) => f.group === "finance")
                          .map((f) => (
                            <Field
                              key={f.key}
                              field={f}
                              value={form[f.key]}
                              onChange={change}
                            />
                          ))}
                      </div>
                    </section>
                    <section className="panel form-panel">
                      <div className="form-section-title">
                        <span className="form-section-icon">03</span>
                        <div>
                          <h3>Asset portfolio</h3>
                          <p>Declare the applicant's asset values.</p>
                        </div>
                      </div>
                      <div className="fields-grid">
                        {fields
                          .filter((f) => f.group === "assets")
                          .map((f) => (
                            <Field
                              key={f.key}
                              field={f}
                              value={form[f.key]}
                              onChange={change}
                            />
                          ))}
                      </div>
                      <div className="asset-total">
                        <span>Total declared assets</span>
                        <b>{formatINR(totals.assets)}</b>
                      </div>
                    </section>
                    {error && (
                      <div className="error-banner">
                        <X size={17} />
                        {error}
                      </div>
                    )}
                    <div className="form-actions">
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => setForm(initial)}
                      >
                        <RefreshCw size={15} /> Reset fields
                      </button>
                      <button
                        type="submit"
                        className="primary-btn"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <span className="spinner" /> Analysing applicant...
                          </>
                        ) : (
                          <>
                            Run prediction <ArrowUpRight size={16} />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <aside className="form-aside">
                    <div className="panel aside-panel">
                      <div className="aside-orb">
                        <Gauge size={26} />
                      </div>
                      <h3>Two-stage intelligence</h3>
                      <p>
                        Your applicant data passes through two trained Random
                        Forest pipelines.
                      </p>
                      <div className="aside-stage">
                        <span>01</span>
                        <div>
                          <b>Approval classification</b>
                          <small>Approved or rejected</small>
                        </div>
                      </div>
                      <div className="aside-stage">
                        <span>02</span>
                        <div>
                          <b>Loan amount regression</b>
                          <small>Only for approved applicants</small>
                        </div>
                      </div>
                    </div>
                    <div className="privacy-note">
                      <ShieldCheck size={17} />
                      <div>
                        <b>Responsible use</b>
                        <p>
                          Predictions are model outputs, not a final credit
                          decision. Validate results before taking action.
                        </p>
                      </div>
                    </div>
                  </aside>
                </form>
              </motion.div>
            )}
            {view === "result" && result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="page-heading">
                  <div>
                    <div className="eyebrow">
                      <Sparkles size={13} /> MODEL OUTPUT
                    </div>
                    <h1>
                      Assessment result<span className="heading-period">.</span>
                    </h1>
                    <p>Your two-stage prediction has been completed.</p>
                  </div>
                  <button
                    className="secondary-btn"
                    onClick={() => {
                      setResult(null);
                      setActive("New assessment");
                      setView("form");
                    }}
                  >
                    <Plus size={16} /> New assessment
                  </button>
                </div>
                <div className="result-layout">
                  <section
                    className={`result-hero panel ${result.approved ? "result-approved" : "result-rejected"}`}
                  >
                    <div className="result-icon">
                      {result.approved ? (
                        <BadgeCheck size={32} />
                      ) : (
                        <ShieldCheck size={32} />
                      )}
                    </div>
                    <span className="result-overline">
                      STAGE 01 · CLASSIFICATION
                    </span>
                    <h2>
                      {result.approved
                        ? "Applicant approved"
                        : "Applicant rejected"}
                    </h2>
                    <p>{result.message}</p>
                    <div className="probability-block">
                      <div>
                        <span>Approval probability</span>
                        <b>{(result.approval_probability * 100).toFixed(1)}%</b>
                      </div>
                      <div className="progress-track">
                        <i
                          style={{
                            width: `${result.approval_probability * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  </section>
                  <section className="panel amount-result">
                    <span className="result-overline">
                      STAGE 02 · REGRESSION
                    </span>
                    <div className="amount-icon">
                      <Banknote size={22} />
                    </div>
                    <h3>Predicted loan amount</h3>
                    <div className="amount-value">
                      {result.predicted_loan_amount == null
                        ? "Not applicable"
                        : formatINR(result.predicted_loan_amount)}
                    </div>
                    <p>
                      {result.approved
                        ? "Estimated by your regression pipeline."
                        : "Regression is skipped for rejected applicants."}
                    </p>
                  </section>
                </div>
                <div className="result-disclaimer">
                  <ShieldCheck size={17} />
                  <span>
                    This is an ML model prediction, not a guarantee of loan
                    approval. Use appropriate human review and lending policies.
                  </span>
                </div>
                <button
                  className="text-btn back-link"
                  onClick={() => {
                    setActive("Overview");
                    setView("overview");
                  }}
                >
                  {" "}
                  <ChevronRight size={15} className="back-chevron" /> Back to
                  overview
                </button>
              </motion.div>
            )}
            {view === "insights" && (
              <motion.div
                key="insights"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="page-heading">
                  <div>
                    <div className="eyebrow">
                      <Activity size={13} /> MODEL MONITORING
                    </div>
                    <h1>
                      Risk insights<span className="heading-period">.</span>
                    </h1>
                    <p>
                      Explore the current model status and session-level
                      prediction outcomes.
                    </p>
                  </div>
                </div>
                <div className="stats-grid">
                  <Stat
                    icon={Activity}
                    label="Total predictions"
                    value={history.length}
                    note="Current browser session"
                    tone="blue"
                  />
                  <Stat
                    icon={BadgeCheck}
                    label="Approval rate"
                    value={
                      history.length
                        ? `${Math.round((history.filter((x) => x.approved).length / history.length) * 100)}%`
                        : "—"
                    }
                    note="Session predictions"
                    tone="green"
                  />
                  <Stat
                    icon={Gauge}
                    label="Classifier"
                    value={health === "online" ? "Loaded" : "Unavailable"}
                    note="Stage 01"
                    tone="violet"
                  />
                  <Stat
                    icon={Banknote}
                    label="Regressor"
                    value={health === "online" ? "Loaded" : "Unavailable"}
                    note="Stage 02"
                    tone="amber"
                  />
                </div>
                <section className="panel recent-panel insight-table">
                  <div className="panel-heading">
                    <div>
                      <h3>Prediction log</h3>
                      <p>Predictions made during this session</p>
                    </div>
                  </div>
                  {history.length ? (
                    history.map((h) => (
                      <div className="history-row" key={h.id}>
                        <div className="history-icon">
                          <Activity size={16} />
                        </div>
                        <div className="history-main">
                          <b>Applicant assessment</b>
                          <small>{h.date}</small>
                        </div>
                        <span
                          className={`result-pill ${h.approved ? "approved" : "rejected"}`}
                        >
                          {h.approved ? "Approved" : "Rejected"}
                        </span>
                        <b className="history-amount">
                          {(h.probability * 100).toFixed(1)}% confidence
                        </b>
                      </div>
                    ))
                  ) : (
                    <div className="empty-state">
                      <div className="empty-icon">
                        <Activity size={20} />
                      </div>
                      <b>Nothing to analyse yet</b>
                      <span>Run assessments to populate session insights.</span>
                    </div>
                  )}
                </section>
              </motion.div>
            )}
          </AnimatePresence>
          <footer className="footer">
            <span>© 2026 Nexora Intelligence</span>
            <span>
              Built for responsible decision support{" "}
              <span className="footer-heart">✦</span>
            </span>
            <span>v1.0.0</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

function Stat({ icon: Icon, label, value, note, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}>
        <Icon size={18} />
      </div>
      <span className="stat-label">{label}</span>
      <b className="stat-value">{value}</b>
      <span className="stat-note">{note}</span>
    </div>
  );
}

export default App;
