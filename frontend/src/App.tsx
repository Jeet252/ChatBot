import React, { useState, useRef, useEffect } from "react";
import { Send, Terminal, Bot, User, Circle, ChevronRight } from "lucide-react";

interface Message {
  sender: "user" | "bot";
  text: string;
  toolsUsed?: Array<{ tool: string; args: any; result: any }>;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setInput("");
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userText }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data.text,
          toolsUsed: data.executedTools,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Failed to communicate with backend." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <GlobalStyle />

      {/* Status bar */}
      <header style={styles.header}>
        <div style={styles.brand}>
          <Terminal size={16} color="var(--amber)" />
          <span style={styles.brandText}>
            mcp<span style={{ color: "var(--text-muted)" }}>://</span>studio
          </span>
        </div>
        <div style={styles.statusRight}>
          <span style={styles.statusText}>localhost:5000</span>
          <span style={styles.statusDot}>
            <Circle size={8} fill="var(--green)" color="var(--green)" className="pulse-dot" />
          </span>
        </div>
      </header>

      {/* Chat area */}
      <div style={styles.chatArea} ref={scrollRef}>
        {messages.length === 0 && !loading && (
          <div style={styles.emptyState}>
            <Terminal size={28} color="var(--text-faint)" />
            <p style={styles.emptyTitle}>No session output yet</p>
            <p style={styles.emptySub}>Send a message below to invoke the assistant and its tools.</p>
          </div>
        )}

        {messages.map((msg, index) =>
          msg.sender === "user" ? (
            <div key={index} style={styles.userRow} className="msg-in">
              <div style={styles.userBubble}>
                <p style={styles.userText}>{msg.text}</p>
              </div>
              <div style={styles.userAvatar}>
                <User size={14} color="var(--bg-void)" />
              </div>
            </div>
          ) : (
            <div key={index} style={styles.botRow} className="msg-in">
              <div style={styles.terminalWindow}>
                <div style={styles.terminalTitleBar}>
                  <div style={styles.trafficLights}>
                    <span style={{ ...styles.dot, background: "#ff5f57" }} />
                    <span style={{ ...styles.dot, background: "#febc2e" }} />
                    <span style={{ ...styles.dot, background: "#28c840" }} />
                  </div>
                  <div style={styles.terminalTitle}>
                    <Bot size={12} color="var(--text-muted)" />
                    <span>assistant — response</span>
                  </div>
                  <div style={{ width: 46 }} />
                </div>

                <div style={styles.terminalBody}>
                  {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                    <div style={styles.logBox}>
                      {msg.toolsUsed.map((t, idx) => (
                        <div key={idx} style={styles.logLine}>
                          <ChevronRight size={12} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
                          <span>
                            <span style={{ color: "var(--amber)" }}>{t.tool}</span>
                            <span style={{ color: "var(--text-faint)" }}>()</span>
                            <span style={{ color: "var(--green)" }}> ✓ ok</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p style={styles.botText}>{msg.text}</p>
                </div>
              </div>
            </div>
          )
        )}

        {loading && (
          <div style={styles.botRow} className="msg-in">
            <div style={styles.terminalWindow}>
              <div style={styles.terminalTitleBar}>
                <div style={styles.trafficLights}>
                  <span style={{ ...styles.dot, background: "#ff5f57" }} />
                  <span style={{ ...styles.dot, background: "#febc2e" }} />
                  <span style={{ ...styles.dot, background: "#28c840" }} />
                </div>
                <div style={styles.terminalTitle}>
                  <Bot size={12} color="var(--text-muted)" />
                  <span>assistant — running</span>
                </div>
                <div style={{ width: 46 }} />
              </div>
              <div style={styles.terminalBody}>
                <div style={styles.loadingLine}>
                  <span className="blink-cursor">▍</span>
                  <span style={styles.loadingText}>executing tool calls</span>
                  <span className="ellipsis-dots">
                    <span>.</span>
                    <span>.</span>
                    <span>.</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={sendMessage} style={styles.inputForm}>
        <div style={styles.inputWrap}>
          <span style={styles.prompt}>›</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or invoke a tool…"
            style={styles.input}
          />
        </div>
        <button type="submit" style={styles.button} disabled={loading || !input.trim()}>
          <Send size={16} />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}

function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');

      :root {
        --bg-void: #0a0b0d;
        --bg-panel: #121417;
        --bg-panel-alt: #191c20;
        --border: #24272c;
        --amber: #ffab5e;
        --amber-dim: #8a6a3f;
        --green: #4ade80;
        --text-primary: #e9e7e2;
        --text-muted: #7a7f87;
        --text-faint: #4d525a;
      }

      * { box-sizing: border-box; }

      ::-webkit-scrollbar { width: 8px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

      input::placeholder { color: var(--text-faint); }
      input:focus { outline: none; }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.35; }
      }
      .pulse-dot { animation: pulse 2s ease-in-out infinite; }

      @keyframes blink {
        0%, 100% { opacity: 1; }
        50% { opacity: 0; }
      }
      .blink-cursor { color: var(--amber); animation: blink 1s step-start infinite; font-family: 'JetBrains Mono', monospace; }

      .ellipsis-dots span {
        animation: blink 1.4s infinite;
        opacity: 0;
      }
      .ellipsis-dots span:nth-child(1) { animation-delay: 0s; }
      .ellipsis-dots span:nth-child(2) { animation-delay: 0.2s; }
      .ellipsis-dots span:nth-child(3) { animation-delay: 0.4s; }

      @keyframes slideIn {
        from { opacity: 0; transform: translateY(6px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .msg-in { animation: slideIn 0.25s ease-out; }

      button:disabled { opacity: 0.4; cursor: not-allowed; }
      button:not(:disabled):hover { background: #ffb877 !important; }

      @media (prefers-reduced-motion: reduce) {
        .pulse-dot, .blink-cursor, .ellipsis-dots span, .msg-in { animation: none !important; }
      }
    `}</style>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    backgroundColor: "var(--bg-void)",
    backgroundImage:
      "linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)",
    backgroundSize: "24px 24px",
    color: "var(--text-primary)",
    fontFamily: "'Inter', system-ui, sans-serif",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.85rem 1.5rem",
    borderBottom: "1px solid var(--border)",
    backgroundColor: "var(--bg-panel)",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  brandText: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "0.95rem",
    fontWeight: 600,
    letterSpacing: "0.02em",
  },
  statusRight: {
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
  },
  statusText: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "0.75rem",
    color: "var(--text-muted)",
  },
  statusDot: { display: "flex", alignItems: "center" },

  chatArea: {
    flex: 1,
    overflowY: "auto",
    padding: "1.75rem 1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1.1rem",
  },

  emptyState: {
    margin: "auto",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.5rem",
    color: "var(--text-muted)",
    textAlign: "center",
  },
  emptyTitle: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "0.9rem",
    color: "var(--text-muted)",
    margin: "0.5rem 0 0 0",
  },
  emptySub: { fontSize: "0.82rem", color: "var(--text-faint)", margin: 0, maxWidth: 280 },

  userRow: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    gap: "0.5rem",
    maxWidth: "78%",
    alignSelf: "flex-end",
  },
  userAvatar: {
    width: 26,
    height: 26,
    borderRadius: "6px",
    backgroundColor: "var(--amber)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  userBubble: {
    backgroundColor: "var(--bg-panel-alt)",
    border: "1px solid var(--border)",
    borderRadius: "10px 10px 2px 10px",
    padding: "0.7rem 0.9rem",
  },
  userText: {
    margin: 0,
    fontSize: "0.92rem",
    lineHeight: 1.5,
    whiteSpace: "pre-wrap",
    color: "var(--text-primary)",
  },

  botRow: {
    display: "flex",
    maxWidth: "82%",
    alignSelf: "flex-start",
  },
  terminalWindow: {
    backgroundColor: "var(--bg-panel)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    overflow: "hidden",
    width: "100%",
    boxShadow: "0 4px 24px rgba(0,0,0,0.25)",
  },
  terminalTitleBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.55rem 0.75rem",
    backgroundColor: "var(--bg-panel-alt)",
    borderBottom: "1px solid var(--border)",
  },
  trafficLights: { display: "flex", gap: "6px", width: 46 },
  dot: { width: 9, height: 9, borderRadius: "50%", display: "inline-block" },
  terminalTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "0.72rem",
    color: "var(--text-muted)",
  },
  terminalBody: {
    padding: "0.9rem 1rem",
  },
  logBox: {
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",
    marginBottom: "0.75rem",
    paddingBottom: "0.75rem",
    borderBottom: "1px dashed var(--border)",
  },
  logLine: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.4rem",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "0.78rem",
    color: "var(--text-primary)",
  },
  botText: {
    margin: 0,
    fontSize: "0.92rem",
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
    color: "var(--text-primary)",
  },
  loadingLine: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: "0.82rem",
    color: "var(--text-muted)",
  },
  loadingText: {},

  inputForm: {
    display: "flex",
    gap: "0.6rem",
    padding: "1rem 1.5rem",
    borderTop: "1px solid var(--border)",
    backgroundColor: "var(--bg-panel)",
  },
  inputWrap: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0 0.9rem",
    borderRadius: "8px",
    border: "1px solid var(--border)",
    backgroundColor: "var(--bg-void)",
  },
  prompt: {
    fontFamily: "'JetBrains Mono', monospace",
    color: "var(--amber)",
    fontSize: "1rem",
  },
  input: {
    flex: 1,
    padding: "0.75rem 0",
    border: "none",
    background: "transparent",
    color: "var(--text-primary)",
    fontSize: "0.92rem",
    fontFamily: "'Inter', system-ui, sans-serif",
  },
  button: {
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
    padding: "0 1.1rem",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "var(--amber)",
    color: "var(--bg-void)",
    fontWeight: 600,
    fontSize: "0.85rem",
    cursor: "pointer",
    transition: "background-color 0.15s ease",
  },
};