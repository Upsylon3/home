import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { homeAccountUrl } from "../accountNavigation.js";
import { signOut } from "../signOut.js";
import StorageActivity from "../components/StorageActivity.jsx";
import StorageGauge from "../components/StorageGauge.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import RetroControl from "../components/RetroControl.jsx";
import PhoneShell from "../components/PhoneShell.jsx";

// Keep /cloud/settings as a compatible preferences/activity route. On phones,
// where the files sidebar is hidden, this page also holds storage use and sign out.
export default function Settings({ user, onLogout }) {
  const navigate = useNavigate();
  const [quota, setQuota] = useState(null);
  const [quotaError, setQuotaError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api.quota()
      .then(({ data }) => { if (!cancelled) setQuota(data); })
      .catch((err) => { if (!cancelled) setQuotaError(err.message); });
    return () => { cancelled = true; };
  }, []);

  return <div className="dashboard">
    <aside className="sidebar">
      <div className="sidebar-brand"><span>●</span> homecloud</div>
      <div className="sidebar-user">Signed in as<strong>{user?.username}</strong></div>
      <div className="sidebar-spacer" />
      <ThemeToggle />
      <Link className="btn btn-ghost" to="/" style={{ textAlign: "center", textDecoration: "none", marginTop: 8 }}>← Back to files</Link>
    </aside>
    <main className="main">
      <PhoneShell admin={user?.role === "admin"} />
      <div className="main-header"><h1>Cloud preferences</h1></div>
      <section className="auth-card" style={{ maxWidth: 420, marginBottom: 24 }} aria-labelledby="cloud-account-heading">
        <h2 id="cloud-account-heading" className="auth-title" style={{ fontSize: 16 }}>Your HOME account</h2>
        <p className="auth-subtitle">Signed in as <strong>{user?.username}</strong>. Manage your profile, password, two-factor authentication and signed-in devices in HOME.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <a className="btn btn-primary" href={homeAccountUrl}>Open HOME account settings</a>
          <button className="btn btn-ghost" type="button" onClick={() => signOut(onLogout, navigate)}>Sign out</button>
        </div>
      </section>
      <section className="auth-card" style={{ maxWidth: 420, marginBottom: 24 }} aria-labelledby="cloud-storage-heading">
        <h2 id="cloud-storage-heading" className="auth-title" style={{ fontSize: 16 }}>Storage</h2>
        {quota ? <StorageGauge usedBytes={quota.usedBytes} quotaBytes={quota.quotaBytes} />
          : quotaError ? <div className="error-banner">{quotaError}</div>
          : <p className="auth-subtitle">Loading storage use…</p>}
      </section>
      <section className="auth-card" style={{ maxWidth: 420, marginBottom: 24 }} aria-labelledby="cloud-appearance-heading">
        <h2 id="cloud-appearance-heading" className="auth-title" style={{ fontSize: 16 }}>Appearance</h2>
        <p className="auth-subtitle">Retro intensity: how strongly the 1970s console styling shows.</p>
        <RetroControl />
      </section>
      <section className="auth-card" style={{ maxWidth: 420 }} aria-labelledby="cloud-activity-heading">
        <h2 id="cloud-activity-heading" className="auth-title" style={{ fontSize: 16 }}>Recent storage activity</h2>
        <StorageActivity />
      </section>
    </main>
  </div>;
}
