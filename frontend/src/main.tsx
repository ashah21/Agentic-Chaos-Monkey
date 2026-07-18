import { useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

type IncidentState = "healthy" | "investigating" | "awaiting approval" | "verifying" | "resolved";

const initialTimeline = [
  { time: "10:42:06", title: "Service healthy", detail: "v1.0.0 · 3/3 pods ready", tone: "success" },
  { time: "10:42:12", title: "Experiment armed", detail: "Invalid configuration deployment queued", tone: "neutral" },
];

function App() {
  const [state, setState] = useState<IncidentState>("healthy");
  const [timeline, setTimeline] = useState(initialTimeline);

  const inject = () => {
    setState("investigating");
    setTimeline((items) => [
      ...items,
      { time: "10:42:18", title: "Fault injected", detail: "Deployed chaos-demo-app v2.0.0", tone: "danger" },
      { time: "10:42:27", title: "Investigation started", detail: "Readiness failures and deployment history collected", tone: "warning" },
    ]);
  };

  const requestApproval = () => {
    setState("awaiting approval");
    setTimeline((items) => [
      ...items,
      { time: "10:42:31", title: "Root cause identified", detail: "Invalid APP_MODE in v2.0.0 · 94% confidence", tone: "danger" },
      { time: "10:42:33", title: "Approval requested", detail: "Rollback to v1.0.0 is a medium-risk action", tone: "warning" },
    ]);
  };

  const approve = () => {
    setState("verifying");
    setTimeline((items) => [
      ...items,
      { time: "10:42:41", title: "Rollback approved", detail: "Operator approval recorded", tone: "neutral" },
      { time: "10:42:45", title: "Runbook executing", detail: "Rolling deployment back to revision 1", tone: "neutral" },
    ]);
    window.setTimeout(() => {
      setState("resolved");
      setTimeline((items) => [
        ...items,
        { time: "10:43:13", title: "Recovery verified", detail: "3/3 pods ready · error rate 0.0% · stable for 30s", tone: "success" },
      ]);
    }, 1500);
  };

  const isBroken = state !== "healthy" && state !== "resolved";
  const statusLabel = state === "healthy" ? "Healthy" : state === "resolved" ? "Resolved" : state;

  return (
    <main className="shell">
      <nav className="sidebar">
        <div className="brand"><span className="brand-mark">↯</span><span>Chaos Monkey</span></div>
        <div className="nav-group"><span className="nav-label">OPERATIONS</span><a className="nav-item active">Overview</a><a className="nav-item">Incidents <b>1</b></a><a className="nav-item">Experiments</a><a className="nav-item">Runbooks</a></div>
        <div className="nav-group"><span className="nav-label">SYSTEM</span><a className="nav-item">Policies</a><a className="nav-item">Audit log</a></div>
        <div className="sidebar-footer"><span className="cluster-dot" /> kind-chaos-demo<br /><small>chaos-demo namespace</small></div>
      </nav>

      <section className="content">
        <header>
          <div><p className="eyebrow">RESILIENCE CONTROL PLANE</p><h1>Good morning, operator.</h1><p className="subtle">Here’s the current health of your demo environment.</p></div>
          <button className="profile">AS</button>
        </header>

        <section className="hero-grid">
          <div className={`service-card ${isBroken ? "service-broken" : ""}`}>
            <div className="card-top"><span className="eyebrow">PRIMARY SERVICE</span><span className={`status-pill ${isBroken ? "danger" : "success"}`}><i /> {isBroken ? "Degraded" : "Operational"}</span></div>
            <h2>chaos-demo-app</h2><p>production-like · v{isBroken ? "2.0.0" : "1.0.0"}</p>
            <div className="metric-row"><Metric label="Availability" value={isBroken ? "42.1%" : "100%"} /><Metric label="Error rate" value={isBroken ? "57.9%" : "0.0%"} /><Metric label="Pods ready" value={isBroken ? "0 / 3" : "3 / 3"} /></div>
          </div>
          <div className="experiment-card">
            <p className="eyebrow">CHAOS EXPERIMENT</p><h3>Faulty configuration deploy</h3><p className="subtle">Deploy v2 with an invalid <code>APP_MODE</code> value.</p>
            {state === "healthy" ? <button className="primary" onClick={inject}>Inject controlled failure <span>→</span></button> : state === "investigating" ? <button className="primary" onClick={requestApproval}>Review diagnosis <span>→</span></button> : <span className="experiment-state">{state === "resolved" ? "Experiment complete" : "Incident in progress"}</span>}
          </div>
        </section>

        {state !== "healthy" && <section className="incident-panel">
          <div className="incident-heading"><div><p className="eyebrow">ACTIVE INCIDENT · INC-042</p><h2>{state === "resolved" ? "Service recovered" : "Invalid application configuration"}</h2></div><span className={`state-badge ${state.replace(" ", "-")}`}>{statusLabel}</span></div>
          <div className="evidence-grid"><article><span>LIKELY ROOT CAUSE</span><strong>APP_MODE is invalid in v2.0.0</strong><p>Readiness failures began 9 seconds after the latest deployment.</p></article><article><span>AGENT CONFIDENCE</span><strong>94%</strong><div className="confidence"><i /></div><p>Deployment history, logs, and pod events agree.</p></article><article><span>RECOMMENDED RUNBOOK</span><strong>Rollback to v1.0.0</strong><p>Medium risk · requires operator approval.</p></article></div>
          {state === "awaiting approval" && <div className="approval"><div><span className="warning-icon">!</span><div><strong>Approval required</strong><p>Allow the remediation agent to roll back <code>chaos-demo-app</code> to revision 1.</p></div></div><button className="primary" onClick={approve}>Approve rollback</button></div>}
          {state === "verifying" && <div className="approval verifying"><div><span className="spin">◌</span><div><strong>Verifying recovery</strong><p>Watching pod readiness, error rate, and service health for 30 seconds.</p></div></div></div>}
        </section>}

        <section className="bottom-grid"><div className="timeline-card"><div className="section-title"><div><p className="eyebrow">AUDIT TRAIL</p><h2>Incident timeline</h2></div><button className="text-button">View all</button></div><div className="timeline">{timeline.map((event, index) => <div className="event" key={`${event.time}-${index}`}><span className={`event-dot ${event.tone}`} /><time>{event.time}</time><div><strong>{event.title}</strong><p>{event.detail}</p></div></div>)}</div></div><div className="guardrails"><p className="eyebrow">SAFETY GUARDRAILS</p><h2>Automation boundaries</h2><Guardrail label="Evidence collection" value="Automatic" tone="success" /><Guardrail label="Restart one unhealthy pod" value="Automatic" tone="success" /><Guardrail label="Rollback a deployment" value="Approval required" tone="warning" /><Guardrail label="Delete infrastructure" value="Blocked" tone="danger" /></div></section>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) { return <div><span>{label}</span><strong>{value}</strong></div>; }
function Guardrail({ label, value, tone }: { label: string; value: string; tone: string }) { return <div className="guardrail"><span>{label}</span><b className={tone}>{value}</b></div>; }

createRoot(document.getElementById("root")!).render(<App />);
