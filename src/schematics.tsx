import type { SchematicId } from "./data";

/** Bespoke archival botanical technical schematics for specimens without public web screenshots. */
export function SpecimenSchematic({ id }: { id: SchematicId }) {
  switch (id) {
    case "skills-matrix":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <g stroke="#A7B896" strokeWidth="1" opacity="0.5">
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`v${i}`} x1={40 + i * 40} y1="20" x2={40 + i * 40} y2="200" />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <line key={`h${i}`} x1="20" y1={28 + i * 40} x2="380" y2={28 + i * 40} />
            ))}
          </g>
          {/* Central catalog hub */}
          <rect x="150" y="76" width="100" height="68" rx="6" fill="#FFFDF9" stroke="#334C22" strokeWidth="1.75" />
          <circle cx="200" cy="101" r="11" fill="#E6ECE0" stroke="#53703B" strokeWidth="1.5" />
          <path d="M194 101l4 4 8-8" fill="none" stroke="#334C22" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="200" y="129" textAnchor="middle" fill="#334C22" fontSize="10" fontFamily="monospace" fontWeight="700">100+ SKILLS</text>
          {/* Radial team nodes */}
          {[
            [62, 46, "T-01"],
            [62, 110, "T-02"],
            [62, 174, "T-03"],
            [338, 46, "T-08"],
            [338, 110, "T-09"],
            [338, 174, "T-10"],
          ].map(([x, y, label]) => (
            <g key={label as string}>
              <path
                d={`M${x},${y} C${Number(x) < 200 ? 115 : 285},${y} ${Number(x) < 200 ? 120 : 280},110 ${Number(x) < 200 ? 150 : 250},110`}
                fill="none"
                stroke="#7B9759"
                strokeWidth="1.4"
                strokeDasharray="4 3"
              />
              <rect x={Number(x) - 24} y={Number(y) - 14} width="48" height="28" rx="4" fill="#FAF6EE" stroke="#53703B" strokeWidth="1.25" />
              <text x={x} y={Number(y) + 4} textAnchor="middle" fill="#334C22" fontSize="9.5" fontFamily="monospace">{label}</text>
            </g>
          ))}
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 01 · CROSS-TEAM SKILL TAXONOMY</text>
        </svg>
      );

    case "nexus-sankey":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <g fill="none">
            <path d="M56,52 C140,52 140,42 200,42 L200,82 C140,82 140,94 56,94 Z" fill="#53703B" opacity="0.28" />
            <path d="M56,104 C135,104 140,96 200,96 L200,130 C140,130 135,140 56,140 Z" fill="#7B9759" opacity="0.32" />
            <path d="M56,148 C135,148 140,144 200,144 L200,174 C140,174 135,176 56,176 Z" fill="#A8823E" opacity="0.28" />
            <path d="M210,42 C275,42 280,36 344,36 L344,68 C280,68 275,78 210,78 Z" fill="#334C22" opacity="0.25" />
            <path d="M210,84 C275,84 280,96 344,96 L344,126 C280,126 275,124 210,124 Z" fill="#53703B" opacity="0.28" />
            <path d="M210,134 C275,134 280,146 344,146 L344,174 C280,174 275,174 210,174 Z" fill="#825D40" opacity="0.28" />
          </g>
          {[
            [48, 48, 130],
            [200, 38, 140],
            [344, 34, 142],
          ].map(([x, y, h], i) => (
            <rect key={i} x={x} y={y} width="8" height={h} rx="2" fill="#334C22" opacity="0.88" />
          ))}
          <text x="52" y="34" textAnchor="middle" fill="#825D40" fontSize="8.5" fontFamily="monospace">INPUTS</text>
          <text x="204" y="26" textAnchor="middle" fill="#825D40" fontSize="8.5" fontFamily="monospace">VAULT</text>
          <text x="348" y="24" textAnchor="middle" fill="#825D40" fontSize="8.5" fontFamily="monospace">LEDGER</text>
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 03 · LOCAL FLOW TOPOLOGY</text>
        </svg>
      );

    case "plain-keys":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          {/* Gaussian bell curve */}
          <path d="M40,94 C95,94 135,28 200,28 C265,28 305,94 360,94" fill="#E6ECE0" stroke="#334C22" strokeWidth="1.75" />
          <line x1="200" y1="28" x2="200" y2="94" stroke="#A8823E" strokeWidth="1.2" strokeDasharray="3 3" />
          <line x1="40" y1="94" x2="360" y2="94" stroke="#53703B" strokeWidth="1" />
          <text x="200" y="18" textAnchor="middle" fill="#334C22" fontSize="9" fontFamily="monospace">SIGMA 0.25 · 6.7% ERR</text>
          {/* Keycaps row */}
          {"QWERTYUI".split("").map((k, i) => (
            <g key={k} transform={`translate(${44 + i * 39}, 114)`}>
              <rect
                width="32"
                height="32"
                rx="5"
                fill={k === "R" ? "#334C22" : "#FFFDF9"}
                stroke={k === "R" ? "#334C22" : "#A7B896"}
                strokeWidth="1.25"
              />
              <text
                x="16"
                y="20"
                textAnchor="middle"
                fill={k === "R" ? "#FAF6EE" : "#1E2820"}
                fontSize="11"
                fontFamily="monospace"
                fontWeight="600"
              >
                {k}
              </text>
            </g>
          ))}
          {"ASDFGHJ".split("").map((k, i) => (
            <g key={k} transform={`translate(${63 + i * 39}, 152)`}>
              <rect width="32" height="32" rx="5" fill="#FFFDF9" stroke="#A7B896" strokeWidth="1.25" />
              <text x="16" y="20" textAnchor="middle" fill="#1E2820" fontSize="11" fontFamily="monospace">
                {k}
              </text>
            </g>
          ))}
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 07 · GAUSSIAN TOUCH + TRIE IME</text>
        </svg>
      );

    case "many-timers":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <circle cx="200" cy="100" r="68" fill="#FFFDF9" stroke="#334C22" strokeWidth="2.5" />
          <circle cx="200" cy="100" r="59" fill="none" stroke="#A7B896" strokeWidth="1" strokeDasharray="3 4" />
          {/* Progress arc */}
          <path d="M200,41 A59,59 0 1,1 146,124" fill="none" stroke="#53703B" strokeWidth="5" strokeLinecap="round" />
          {/* Dial ticks */}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i * Math.PI) / 6;
            const x1 = 200 + Math.cos(a) * 51;
            const y1 = 100 + Math.sin(a) * 51;
            const x2 = 200 + Math.cos(a) * 56;
            const y2 = 100 + Math.sin(a) * 56;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#825D40" strokeWidth="1.4" />;
          })}
          <text x="200" y="98" textAnchor="middle" fill="#1E2820" fontSize="22" fontFamily="monospace" fontWeight="700">04:12</text>
          <text x="200" y="118" textAnchor="middle" fill="#53703B" fontSize="9" fontFamily="monospace">12 OF 40 ACTIVE</text>
          {/* Side crown */}
          <rect x="268" y="88" width="9" height="24" rx="3" fill="#A8823E" />
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 08 · WEAR OS EXACT-ALARM DIAL</text>
        </svg>
      );

    case "meetmica":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <rect x="150" y="18" width="100" height="168" rx="14" fill="#FFFDF9" stroke="#334C22" strokeWidth="2" />
          <rect x="180" y="26" width="40" height="5" rx="2.5" fill="#A7B896" />
          <rect x="162" y="42" width="76" height="32" rx="4" fill="#E6ECE0" stroke="#7B9759" strokeWidth="1" />
          <line x1="170" y1="53" x2="220" y2="53" stroke="#334C22" strokeWidth="2" />
          <line x1="170" y1="63" x2="205" y2="63" stroke="#53703B" strokeWidth="1.5" />
          {[84, 112, 140].map((y, idx) => (
            <g key={y}>
              <rect x="162" y={y} width="76" height="21" rx="3" fill="#FAF6EE" stroke="#A7B896" strokeWidth="1" />
              <circle cx="173" cy={y + 10.5} r="4" fill={idx === 0 ? "#53703B" : idx === 1 ? "#A8823E" : "#7B9759"} />
              <line x1="183" y1={y + 10.5} x2="226" y2={y + 10.5} stroke="#53703B" strokeWidth="1.3" />
            </g>
          ))}
          <text x="108" y="64" textAnchor="end" fill="#825D40" fontSize="9" fontFamily="monospace">iOS</text>
          <line x1="116" y1="61" x2="148" y2="61" stroke="#A7B896" strokeDasharray="3 3" />
          <text x="292" y="98" textAnchor="start" fill="#825D40" fontSize="9" fontFamily="monospace">ANDROID</text>
          <line x1="252" y1="95" x2="284" y2="95" stroke="#A7B896" strokeDasharray="3 3" />
          <text x="292" y="138" textAnchor="start" fill="#825D40" fontSize="9" fontFamily="monospace">WEB</text>
          <line x1="252" y1="135" x2="284" y2="135" stroke="#A7B896" strokeDasharray="3 3" />
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 09 · EXPO ROUTER + SES DISPATCH</text>
        </svg>
      );

    case "heyyou":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <rect x="86" y="48" width="228" height="114" rx="8" fill="#FFFDF9" stroke="#334C22" strokeWidth="1.75" />
          <path d="M86,56 L200,118 L314,56" fill="none" stroke="#53703B" strokeWidth="1.75" />
          <circle cx="200" cy="118" r="14" fill="#A8823E" opacity="0.92" />
          <text x="200" y="122" textAnchor="middle" fill="#FFFDF9" fontSize="10" fontFamily="monospace" fontWeight="700">PI</text>
          <rect x="118" y="28" width="164" height="24" rx="12" fill="#E6ECE0" stroke="#53703B" strokeWidth="1.2" />
          <text x="200" y="44" textAnchor="middle" fill="#334C22" fontSize="9.5" fontFamily="monospace">SCHEDULED CHECK-IN</text>
          <text x="200" y="182" textAnchor="middle" fill="#53703B" fontSize="9.5" fontFamily="monospace">KOTLIN SPRING BOOT + POSTGRESQL</text>
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 10 · PUSH DISPATCH SPECIMEN</text>
        </svg>
      );

    case "novelfilms":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          {/* Open book */}
          <path d="M68,62 L134,54 L134,154 L68,162 Z" fill="#FFFDF9" stroke="#334C22" strokeWidth="1.6" />
          <path d="M134,54 L200,62 L200,162 L134,154 Z" fill="#FAF6EE" stroke="#334C22" strokeWidth="1.6" />
          {[78, 94, 110, 126, 140].map((y) => (
            <line key={`bl${y}`} x1="82" y1={y} x2="122" y2={y - 4} stroke="#A7B896" strokeWidth="1.5" />
          ))}
          {[78, 94, 110, 126].map((y) => (
            <line key={`br${y}`} x1="146" y1={y - 4} x2="186" y2={y} stroke="#A7B896" strokeWidth="1.5" />
          ))}
          {/* Connector */}
          <path d="M206,108 L244,108" stroke="#A8823E" strokeWidth="2" strokeDasharray="4 3" />
          {/* Film strip */}
          <rect x="250" y="54" width="84" height="108" rx="5" fill="#334C22" opacity="0.92" />
          <rect x="268" y="66" width="48" height="36" rx="2" fill="#FAF6EE" />
          <rect x="268" y="114" width="48" height="36" rx="2" fill="#E6ECE0" />
          {[62, 82, 102, 122, 142].map((y) => (
            <g key={`p${y}`}>
              <rect x="256" y={y} width="6" height="8" rx="1" fill="#FAF6EE" />
              <rect x="322" y={y} width="6" height="8" rx="1" fill="#FAF6EE" />
            </g>
          ))}
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 11 · MULTI-API TITLE INDEX</text>
        </svg>
      );

    case "split-view":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <rect x="52" y="34" width="296" height="142" rx="8" fill="#FFFDF9" stroke="#334C22" strokeWidth="1.75" />
          <line x1="52" y1="54" x2="348" y2="54" stroke="#A7B896" strokeWidth="1" />
          <circle cx="68" cy="44" r="3.5" fill="#A8823E" />
          <circle cx="80" cy="44" r="3.5" fill="#7B9759" />
          <circle cx="92" cy="44" r="3.5" fill="#A7B896" />
          {/* Left pane */}
          <rect x="64" y="66" width="128" height="98" rx="4" fill="#FAF6EE" stroke="#7B9759" strokeWidth="1.2" />
          <line x1="78" y1="84" x2="170" y2="84" stroke="#334C22" strokeWidth="2" />
          <line x1="78" y1="98" x2="156" y2="98" stroke="#A7B896" strokeWidth="2" />
          <line x1="78" y1="112" x2="178" y2="112" stroke="#A7B896" strokeWidth="2" />
          {/* Divider */}
          <line x1="200" y1="62" x2="200" y2="168" stroke="#A8823E" strokeWidth="3" />
          {/* Right stacked panes */}
          <rect x="208" y="66" width="128" height="45" rx="4" fill="#E6ECE0" stroke="#53703B" strokeWidth="1.2" />
          <rect x="208" y="119" width="128" height="45" rx="4" fill="#FAF6EE" stroke="#53703B" strokeWidth="1.2" />
          <text x="272" y="92" textAnchor="middle" fill="#334C22" fontSize="9.5" fontFamily="monospace">PANE A</text>
          <text x="272" y="145" textAnchor="middle" fill="#334C22" fontSize="9.5" fontFamily="monospace">PANE B</text>
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 15 · 2 TO 4 PANE MV3 SPLIT</text>
        </svg>
      );

    case "back-to-live":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <rect x="52" y="42" width="296" height="128" rx="8" fill="#FFFDF9" stroke="#334C22" strokeWidth="1.75" />
          {/* Timeline track */}
          <line x1="82" y1="126" x2="262" y2="126" stroke="#A7B896" strokeWidth="6" strokeLinecap="round" />
          <line x1="82" y1="126" x2="262" y2="126" stroke="#53703B" strokeWidth="6" strokeLinecap="round" strokeDasharray="96 180" />
          {/* Paused dot */}
          <circle cx="152" cy="126" r="8" fill="#FAF6EE" stroke="#825D40" strokeWidth="2.5" />
          {/* Jump arc */}
          <path d="M158,116 Q210,64 258,114" fill="none" stroke="#A8823E" strokeWidth="2" strokeDasharray="4 3" />
          <polygon points="262,118 252,114 259,107" fill="#A8823E" />
          {/* Live target */}
          <circle cx="262" cy="126" r="8" fill="#334C22" />
          <rect x="278" y="114" width="48" height="24" rx="4" fill="#A13D2D" />
          <text x="302" y="130" textAnchor="middle" fill="#FFFDF9" fontSize="10" fontFamily="monospace" fontWeight="700">LIVE</text>
          <text x="152" y="150" textAnchor="middle" fill="#825D40" fontSize="8.5" fontFamily="monospace">PAUSED</text>
          <text x="210" y="76" textAnchor="middle" fill="#334C22" fontSize="9" fontFamily="monospace">AUTO-SNAP</text>
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 16 · ZERO-PERMISSION LIVE EDGE</text>
        </svg>
      );

    case "messages-turbo":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <text x="200" y="42" textAnchor="middle" fill="#825D40" fontSize="9.5" fontFamily="monospace">MP4 CONTAINER · IN-MEMORY FASTSTART</text>
          {/* Before row */}
          <g transform="translate(56, 60)">
            <rect width="48" height="32" rx="4" fill="#E6ECE0" stroke="#53703B" />
            <text x="24" y="20" textAnchor="middle" fill="#334C22" fontSize="9.5" fontFamily="monospace">ftyp</text>
            <rect x="54" width="174" height="32" rx="4" fill="#FAF6EE" stroke="#A7B896" />
            <text x="141" y="20" textAnchor="middle" fill="#825D40" fontSize="9.5" fontFamily="monospace">mdat (payload)</text>
            <rect x="234" width="54" height="32" rx="4" fill="#A13D2D" opacity="0.88" />
            <text x="261" y="20" textAnchor="middle" fill="#FFFDF9" fontSize="9.5" fontFamily="monospace">moov</text>
          </g>
          {/* Arrow down */}
          <path d="M200,102 L200,122" stroke="#334C22" strokeWidth="2" />
          <polygon points="195,118 205,118 200,126" fill="#334C22" />
          {/* After row */}
          <g transform="translate(56, 134)">
            <rect width="48" height="32" rx="4" fill="#E6ECE0" stroke="#53703B" />
            <text x="24" y="20" textAnchor="middle" fill="#334C22" fontSize="9.5" fontFamily="monospace">ftyp</text>
            <rect x="54" width="54" height="32" rx="4" fill="#334C22" />
            <text x="81" y="20" textAnchor="middle" fill="#FFFDF9" fontSize="9.5" fontFamily="monospace">moov</text>
            <rect x="114" width="174" height="32" rx="4" fill="#FAF6EE" stroke="#53703B" />
            <text x="201" y="20" textAnchor="middle" fill="#334C22" fontSize="9.5" fontFamily="monospace">mdat (streams fast)</text>
          </g>
          <text x="200" y="206" textAnchor="middle" fill="#825D40" fontSize="9" fontFamily="monospace" letterSpacing="1.2">FIG. 17 · MOOV ATOM RELOCATION + CTRL+K</text>
        </svg>
      );

    case "studio-dark":
      return (
        <svg viewBox="0 0 400 220" className="schematic-svg" aria-hidden="true">
          <rect x="64" y="34" width="136" height="142" rx="6" fill="#FFFDF9" stroke="#A7B896" strokeWidth="1.5" />
          <rect x="200" y="34" width="136" height="142" rx="6" fill="#1E2820" stroke="#334C22" strokeWidth="1.5" />
          <circle cx="132" cy="96" r="22" fill="#E6ECE0" stroke="#A8823E" strokeWidth="1.5" />
          <circle cx="268" cy="96" r="22" fill="#334C22" />
          <circle cx="276" cy="90" r="18" fill="#1E2820" />
          <text x="132" y="146" textAnchor="middle" fill="#53703B" fontSize="9.5" fontFamily="monospace">LIGHT</text>
          <text x="268" y="146" textAnchor="middle" fill="#FAF6EE" fontSize="9.5" fontFamily="monospace">DARK</text>
          <rect x="150" y="176" width="100" height="22" rx="4" fill="#FAF6EE" stroke="#825D40" strokeWidth="1.2" />
          <text x="200" y="191" textAnchor="middle" fill="#334C22" fontSize="9" fontFamily="monospace">Alt+Shift+D</text>
          <text x="200" y="212" textAnchor="middle" fill="#825D40" fontSize="8.5" fontFamily="monospace" letterSpacing="1.1">FIG. 18 · SCOPED THEME TOGGLE</text>
        </svg>
      );
  }
}
