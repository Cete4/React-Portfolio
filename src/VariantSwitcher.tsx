import { isPreviewMode, type AbVariant } from "./abTelemetry";

interface SwitchOption {
  id: AbVariant;
  label: string;
  href: string;
}

const OPTIONS: SwitchOption[] = [
  { id: "control", label: "A: Botanical", href: "/?preview=1" },
  { id: "ai", label: "B: AI Monograph", href: "/ai?preview=1" },
  { id: "work", label: "C: Swiss Bento", href: "/work?preview=1" },
];

export function VariantSwitcher({ current }: { current: AbVariant }) {
  if (!isPreviewMode()) return null;

  const isDark = current === "ai";

  return (
    <aside
      aria-label="A/B preview switcher"
      style={{
        position: "fixed",
        right: "16px",
        bottom: "16px",
        zIndex: 9999,
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        padding: "5px",
        borderRadius: "999px",
        background: isDark ? "rgba(13, 19, 23, 0.94)" : "rgba(17, 19, 21, 0.92)",
        border: isDark
          ? "1px solid rgba(45, 212, 150, 0.42)"
          : "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 12px 32px rgba(0, 0, 0, 0.28)",
        backdropFilter: "blur(10px)",
        fontFamily: '"JetBrains Mono Variable", ui-monospace, monospace',
        fontSize: "11px",
        lineHeight: 1,
        maxWidth: "calc(100vw - 24px)",
        overflowX: "auto",
      }}
    >
      <span
        style={{
          color: isDark ? "#2dd496" : "#a3e6c7",
          padding: "0 8px 0 9px",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        Preview
      </span>
      {OPTIONS.map((opt) => {
        const active = opt.id === current;
        return (
          <a
            key={opt.id}
            href={opt.href}
            aria-current={active ? "page" : undefined}
            style={{
              padding: "7px 11px",
              borderRadius: "999px",
              textDecoration: "none",
              whiteSpace: "nowrap",
              fontWeight: active ? 700 : 500,
              color: active ? "#0d1317" : "#e6edf2",
              background: active ? "#2dd496" : "transparent",
              transition: "background 140ms ease, color 140ms ease",
            }}
          >
            {opt.label}
          </a>
        );
      })}
    </aside>
  );
}
