import { useState, useMemo, useRef } from "react";

const MOCK_LOGS = [
  { id: 1, time: "2026-07-02 10:52:10", user: "xiaomo264", tier: "SVIP", model: "SHIELD TV Pro", os: "Android 11", app: "v1.2.0", ip: "112.65.34.21", ipLocation: "China · Shanghai (China Telecom)", isNew: true,
    logs: ["2026-07-02 10:52:10", "2026-07-01 09:14:33"] },
  { id: 2, time: "2026-07-02 09:14:33", user: "lqz_123", tier: "VIP", model: "Xiaomi MDZ-28", os: "Android 9", app: "v1.1.17", ip: "58.247.119.84", ipLocation: "China · Beijing (China Unicom)", isNew: true,
    logs: ["2026-07-02 09:14:33"] },
  { id: 3, time: "2026-07-01 23:05:47", user: "yanyan12", tier: "FREE", model: "HONOR ROD2-W09", os: "Android 16", app: "v1.2.0", ip: "223.104.67.9", ipLocation: "China · Guangzhou (China Mobile)", isNew: false,
    logs: ["2026-07-01 23:05:47", "2026-06-30 14:22:09", "2026-06-28 08:11:03"] },
  { id: 4, time: "2026-07-01 18:30:21", user: "dongtien7114", tier: "BASE", model: "Skyworth SC-55S1", os: "Android 10", app: "v1.1.17", ip: "61.135.169.42", ipLocation: "China · Beijing (China Telecom)", isNew: false,
    logs: ["2026-07-01 18:30:21"] },
  { id: 5, time: "2026-07-01 14:22:09", user: "mlnx08", tier: "SVIP", model: "NVIDIA SHIELD 2019", os: "Android 11", app: "v1.2.0", ip: "180.163.22.75", ipLocation: "China · Shanghai (China Telecom)", isNew: false,
    logs: ["2026-07-01 14:22:09", "2026-06-29 20:05:44"] },
  { id: 6, time: "2026-07-01 11:08:55", user: "jbc123jj", tier: "VIP", model: "Hisense VIDAA U5", os: "Android 9", app: "v1.1.17", ip: "117.28.55.130", ipLocation: "China · Hangzhou (China Unicom)", isNew: false,
    logs: ["2026-07-01 11:08:55"] },
  { id: 7, time: "2026-06-30 22:44:18", user: "18339188077", tier: "FREE", model: "Xiaomi MDZ-36-DA", os: "Android 10", app: "v1.2.0", ip: "36.110.88.17", ipLocation: "China · Chengdu (China Telecom)", isNew: false,
    logs: ["2026-06-30 22:44:18"] },
];

const MOCK_LOG_CONTENT = `07-02 10:52:08.123 E/VpnService: Connection timeout after 30000ms
07-02 10:52:08.456 E/XrayCore: Failed to dial vmess: context deadline exceeded
07-02 10:52:08.789 W/NetworkMonitor: No response from node FR-Free2 (192.168.1.1)
07-02 10:52:09.001 I/AppState: VPN state changed: CONNECTING -> DISCONNECTED
07-02 10:52:09.234 E/TunnelManager: Tunnel setup failed: proxy resolution error
07-02 10:52:09.567 I/Diagnostics: Device: SHIELD TV Pro | OS: Android 11 | App: v1.2.0
07-02 10:52:09.890 I/Diagnostics: Network: WiFi | Signal: -62dBm | ISP: China Telecom
07-02 10:52:10.012 I/ErrorReporter: Log package ready, uploading to backend...
07-02 10:52:10.345 I/ErrorReporter: Upload complete. Log ID: err_20260702_105210_xiaomo264`;

const TIER_STYLES = {
  BASE: { background: "#f1efe8", color: "#5f5e5a" },
  FREE: { background: "#eaf3de", color: "#3b6d11" },
  VIP: { background: "#faeeda", color: "#854f0b" },
  SVIP: { background: "#eeedfe", color: "#534ab7" },
};

function DeviceIpCell({ ip, ipLocation }) {
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const handleClick = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(ip).then(() => {
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleClick}
      style={{ display: "inline-block", position: "relative", cursor: "pointer" }}
    >
      <span style={{ fontSize: 12, color: "#2c2c2a", textDecoration: hovered ? "underline" : "none" }}>
        {ipLocation}
      </span>
      {hovered && (
        <div style={{
          position: "absolute", top: "50%", left: 0, transform: "translateY(-50%)",
          background: "#1e1e1e", color: "#fff", borderRadius: 6,
          padding: "3px 10px", fontSize: 12, fontFamily: "monospace",
          whiteSpace: "nowrap", pointerEvents: "none", zIndex: 100,
          boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
        }}>
          {copied ? "Copied!" : ip}
        </div>
      )}
    </div>
  );
}

function TierBadge({ tier }) {
  return (
    <span style={{ ...TIER_STYLES[tier], fontSize: 11, padding: "2px 8px", borderRadius: 99, fontWeight: 500, whiteSpace: "nowrap" }}>
      {tier}
    </span>
  );
}

function LogListPanel({ logs, onSelectLog, selectedLog, onClose }) {
  return (
    <div style={{
      position: "absolute", top: 0, right: 0, width: 340, height: "100%",
      background: "#fff", borderLeft: "0.5px solid #e0ddd6", display: "flex", flexDirection: "column", zIndex: 10,
    }}>
      <div style={{ padding: "0.75rem 1rem", borderBottom: "0.5px solid #e0ddd6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 13, fontWeight: 500 }}>Error logs</span>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "#888780" }} aria-label="Close log list">×</button>
      </div>
      <div style={{ flex: 1, overflow: "auto" }}>
        {logs.map((ts, i) => (
          <button
            key={i}
            onClick={() => onSelectLog(ts)}
            style={{
              width: "100%", textAlign: "left", background: selectedLog === ts ? "#f1efe8" : "none",
              border: "none", borderBottom: "0.5px solid #f1efe8", padding: "0.75rem 1rem",
              cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#e24b4a", flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a" }}>Error Logs</div>
              <div style={{ fontSize: 11, color: "#888780", marginTop: 2 }}>{ts}</div>
            </div>
            <span style={{ marginLeft: "auto", fontSize: 14, color: "#888780" }}>›</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function LogDetailPanel({ timestamp, onClose }) {
  return (
    <div style={{
      position: "absolute", top: 0, right: 0, width: 520, height: "100%",
      background: "#fff", borderLeft: "0.5px solid #e0ddd6", display: "flex", flexDirection: "column", zIndex: 20,
    }}>
      <div style={{ padding: "0.75rem 1rem", borderBottom: "0.5px solid #e0ddd6", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 13, fontWeight: 500 }}>Error Logs</div>
          <div style={{ fontSize: 11, color: "#888780" }}>{timestamp}</div>
        </div>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "#888780", flexShrink: 0 }} aria-label="Close log detail">×</button>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "0.75rem 1rem" }}>
        <pre style={{
          fontFamily: "monospace", fontSize: 11, color: "#444441", lineHeight: 1.7,
          margin: 0, whiteSpace: "pre-wrap", overflowWrap: "break-word", textAlign: "left",
          background: "#fafaf9", borderRadius: 6, padding: "0.75rem", border: "0.5px solid #e0ddd6",
        }}>{MOCK_LOG_CONTENT}</pre>
      </div>
    </div>
  );
}

export default function TVErrorLogModal() {
  const [open, setOpen] = useState(false);
  const [hasNew, setHasNew] = useState(true);
  const [unreadIds, setUnreadIds] = useState(() => new Set(MOCK_LOGS.filter(r => r.isNew).map(r => r.id)));
  const [searchUser, setSearchUser] = useState("");
  const [searchModel, setSearchModel] = useState("");
  const [tierFilter, setTierFilter] = useState("");
  const [activeRow, setActiveRow] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);

  const filtered = useMemo(() => {
    return MOCK_LOGS.filter(r =>
      r.user.toLowerCase().includes(searchUser.toLowerCase()) &&
      r.model.toLowerCase().includes(searchModel.toLowerCase()) &&
      (tierFilter === "" || r.tier === tierFilter)
    );
  }, [searchUser, searchModel, tierFilter]);

  const clearFilters = () => { setSearchUser(""); setSearchModel(""); setTierFilter(""); };

  const handleLogClick = (row) => {
    if (activeRow?.id === row.id) {
      setActiveRow(null);
      setSelectedLog(null);
    } else {
      setActiveRow(row);
      setSelectedLog(null);
      setUnreadIds(prev => { const next = new Set(prev); next.delete(row.id); return next; });
    }
  };

  const closeAll = () => { setOpen(false); setActiveRow(null); setSelectedLog(null); };

  return (
    <div style={{ padding: "2rem", fontFamily: "system-ui, sans-serif" }}>

      {/* Simulated toolbar */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8, marginBottom: "1.5rem",
        padding: "0.75rem 1rem", background: "#f8f8f7", borderRadius: 8, border: "0.5px solid #e0ddd6", flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: "auto" }}>
          <span style={{ fontSize: 13, fontWeight: 500, color: "#2c2c2a" }}>Ticket</span>
          <button
            onClick={() => { setOpen(true); setHasNew(false); }}
            style={{
              fontSize: 13, padding: "6px 14px", background: "#1d9e75", color: "#fff",
              border: "none", borderRadius: 6, cursor: "pointer", position: "relative",
            }}
          >
            📺 TV error log
            {hasNew && (
              <span style={{
                position: "absolute", top: -4, right: -4,
                width: 8, height: 8, borderRadius: "50%",
                background: "#e24b4a", border: "1.5px solid #fff",
              }} />
            )}
          </button>
        </div>
        <button style={{ fontSize: 13, padding: "6px 12px" }}>选择日期</button>
        <button style={{ fontSize: 13, padding: "6px 12px" }}>批量操作</button>
        <button style={{ fontSize: 13, padding: "6px 12px" }}>工单快捷消息</button>
      </div>

      {/* Modal overlay */}
      {open && (
        <div
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}
          onClick={(e) => e.target === e.currentTarget && closeAll()}
        >
          <div style={{
            background: "#fff", borderRadius: 12, border: "0.5px solid #e0ddd6",
            width: "100%", maxWidth: 1050, maxHeight: "92vh",
            display: "flex", flexDirection: "column", overflow: "hidden", position: "relative",
          }}>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 1.25rem", borderBottom: "0.5px solid #e0ddd6", flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 16, fontWeight: 500 }}>📺 TV error log</span>
                <span style={{ background: "#e6f1fb", color: "#185fa5", fontSize: 11, padding: "2px 8px", borderRadius: 99 }}>Read only</span>
              </div>
              <button onClick={closeAll} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#888780", lineHeight: 1 }} aria-label="Close">×</button>
            </div>

            {/* Filters */}
            <div style={{
              padding: "0.75rem 1.25rem", borderBottom: "0.5px solid #e0ddd6",
              display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", flexShrink: 0, background: "#fafaf9",
            }}>
              <input type="text" placeholder="Search username..." value={searchUser} onChange={e => setSearchUser(e.target.value)}
                style={{ fontSize: 13, padding: "6px 10px", border: "0.5px solid #d3d1c7", borderRadius: 6, width: 160 }} />
              <input type="text" placeholder="Search device model..." value={searchModel} onChange={e => setSearchModel(e.target.value)}
                style={{ fontSize: 13, padding: "6px 10px", border: "0.5px solid #d3d1c7", borderRadius: 6, width: 175 }} />
              <select value={tierFilter} onChange={e => setTierFilter(e.target.value)}
                style={{ fontSize: 13, padding: "6px 10px", border: "0.5px solid #d3d1c7", borderRadius: 6, width: 120 }}>
                <option value="">All tiers</option>
                <option>BASE</option><option>FREE</option><option>VIP</option><option>SVIP</option>
              </select>
              {(searchUser || searchModel || tierFilter) && (
                <button onClick={clearFilters} style={{ fontSize: 12, padding: "6px 10px", color: "#888780", background: "none", border: "0.5px solid #d3d1c7", borderRadius: 6, cursor: "pointer" }}>
                  Clear filters
                </button>
              )}
              <span style={{ marginLeft: "auto", fontSize: 12, color: "#888780" }}>{filtered.length} record{filtered.length !== 1 ? "s" : ""}</span>
            </div>

            {/* Table + side panels */}
            <div style={{ flex: 1, overflow: "auto", position: "relative" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
                <thead style={{ position: "sticky", top: 0, background: "#f8f8f7", zIndex: 1 }}>
                  <tr>
                    {["Last Updated", "Username", "Tier", "Device model", "Device IP", "OS version", "App version", "Logs"].map(h => (
                      <th key={h} style={{
                        textAlign: h === "Logs" ? "center" : "left", padding: "10px 12px",
                        color: "#888780", fontWeight: 500, borderBottom: "0.5px solid #e0ddd6", whiteSpace: "nowrap",
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={8} style={{ padding: "2rem", textAlign: "center", color: "#888780" }}>No records match your filters.</td></tr>
                  ) : filtered.map((r, i) => (
                    <tr key={r.id} style={{
                      background: activeRow?.id === r.id ? "#f1efe8" : i % 2 === 1 ? "#fafaf9" : "#fff",
                      borderBottom: "0.5px solid #e0ddd6",
                    }}>
                      <td style={{ padding: "10px 12px", color: "#888780", whiteSpace: "nowrap" }}>{r.time}</td>
                      <td style={{ padding: "10px 12px", fontWeight: 500 }}>{r.user}</td>
                      <td style={{ padding: "10px 12px" }}><TierBadge tier={r.tier} /></td>
                      <td style={{ padding: "10px 12px", color: "#444441" }}>{r.model}</td>
                      <td style={{ padding: "10px 12px", textAlign: "left" }}><DeviceIpCell ip={r.ip} ipLocation={r.ipLocation} /></td>
                      <td style={{ padding: "10px 12px", color: "#888780" }}>{r.os}</td>
                      <td style={{ padding: "10px 12px", color: "#888780" }}>{r.app}</td>
                      <td style={{ padding: "10px 12px", textAlign: "center" }}>
                        <button
                          onClick={() => handleLogClick(r)}
                          style={{
                            fontSize: 12, padding: "4px 10px", border: "0.5px solid #d3d1c7",
                            borderRadius: 6, cursor: "pointer", background: activeRow?.id === r.id ? "#e24b4a" : "#fff",
                            color: activeRow?.id === r.id ? "#fff" : "#444441",
                            position: "relative",
                          }}
                        >
                          {r.logs.length} log{r.logs.length !== 1 ? "s" : ""}
                          {unreadIds.has(r.id) && (
                            <span style={{
                              position: "absolute", top: -4, right: -4,
                              width: 7, height: 7, borderRadius: "50%",
                              background: "#e24b4a", border: "1.5px solid #fff",
                            }} />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Log list panel */}
              {activeRow && !selectedLog && (
                <LogListPanel
                  logs={activeRow.logs}
                  selectedLog={selectedLog}
                  onSelectLog={(ts) => setSelectedLog(ts)}
                  onClose={() => { setActiveRow(null); setSelectedLog(null); }}
                />
              )}

              {/* Log detail panel */}
              {selectedLog && (
                <LogDetailPanel
                  timestamp={selectedLog}
                  onClose={() => setSelectedLog(null)}
                />
              )}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}