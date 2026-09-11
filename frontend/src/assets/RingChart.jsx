import "./ring-chart.css";

// Rosca SVG com arcos proporcionais (mobile).
// slices: [{ valor, cor }] · base: valor que corresponde a 360° · gap: espaço entre fatias (px)
export default function RingChart({ slices, base, size = 150, label, valor, gap = 0 }) {
  const R = 78;
  const circ = 2 * Math.PI * R;

  // arco de cada fatia + offset acumulado (calculado antes do render)
  const arcos = slices.reduce((acc, s) => {
    const arc = base > 0 ? Math.max(0, (s.valor / base) * circ) : 0;
    const off = acc.length ? acc[acc.length - 1].off + acc[acc.length - 1].arc : 0;
    return [...acc, { ...s, arc, off }];
  }, []);

  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 210 210">
        <circle cx="105" cy="105" r={R} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="22" />
        {arcos.map((s, i) => {
          const dash = Math.max(0, s.arc - gap);
          return (
            <circle key={i} cx="105" cy="105" r={R} fill="none" stroke={s.cor} strokeWidth="22"
              strokeLinecap={gap ? "round" : "butt"}
              strokeDasharray={`${dash} ${circ - dash}`}
              strokeDashoffset={-s.off}
              transform="rotate(-90 105 105)" />
          );
        })}
      </svg>
      <div className="ring__center">
        <span className="ring__label">{label}</span>
        <span className="ring__value">{valor}</span>
      </div>
    </div>
  );
}
