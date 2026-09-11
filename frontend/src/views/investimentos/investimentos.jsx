import { useMemo, useState } from "react";
import RingChart from "../../assets/RingChart";
import useIsMobile from "../../hooks/useIsMobile";
import useProgress from "../../hooks/useProgress";
import useTilt from "../../hooks/useTilt";
import "../../assets/mobile.css";
import "./investimentos.css";

const NEON = "#A2FF01";
const formatBRL = (v) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v || 0);

const CLASSE_COR = {
  "Renda Fixa": "#A2FF01",
  "Ações":      "#00d4ff",
  "Fundos":     "#b44dff",
  "Cripto":     "#ffd700",
};

/* Dados de exemplo — troque por fetch(`${API}/investimentos`) quando o backend existir.
   Formato esperado: { series:{ '1M':[], '6M':[], '1A':[] }, eixo:{...}, ativos:[], metas:[] } */
const MOCK = {
  series: {
    "1M": [46900, 47100, 46800, 47400, 47250, 47900, 48100, 48320],
    "6M": [43200, 44100, 43800, 45600, 46900, 48320],
    "1A": [41000, 41600, 42400, 41900, 43000, 43200, 44100, 43800, 45600, 46900, 47700, 48320],
  },
  eixo: {
    "1M": ["12/08", "19/08", "26/08", "02/09", "10/09"],
    "6M": ["Abr", "Mai", "Jun", "Jul", "Ago", "Set"],
    "1A": ["Out", "Jan", "Abr", "Jul", "Set"],
  },
  ativos: [
    { sigla: "CDB",    nome: "CDB Banco X 110% CDI", classe: "Renda Fixa", valor: 14200,   variacao: 0.9 },
    { sigla: "IPCA",   nome: "Tesouro IPCA+ 2035",   classe: "Renda Fixa", valor: 10900,   variacao: 1.1 },
    { sigla: "PETR4",  nome: "Petrobras PN",         classe: "Ações",      valor: 5600,    variacao: 3.2 },
    { sigla: "ITUB4",  nome: "Itaú Unibanco PN",     classe: "Ações",      valor: 5500,    variacao: -0.8 },
    { sigla: "HGLG11", nome: "CSHG Logística FII",   classe: "Fundos",     valor: 7250,    variacao: 0.4 },
    { sigla: "BTC",    nome: "Bitcoin",              classe: "Cripto",     valor: 4870.55, variacao: 8.6 },
  ],
  metas: [
    { nome: "Reserva de emergência", atual: 15600, alvo: 20000 },
    { nome: "Viagem Europa",         atual: 6000,  alvo: 15000 },
    { nome: "Aposentadoria",         atual: 48320, alvo: 500000 },
  ],
};

// ── InvestimentosMobile ───────────────────────────────────────────────────────
function InvestimentosMobile({ dados = MOCK }) {
  const [periodo, setPeriodo] = useState("6M");
  const p    = useProgress([periodo]);
  const tilt = useTilt();

  const serie      = dados.series[periodo] || [];
  const eixo       = dados.eixo[periodo]   || [];
  const patrimonio = serie[serie.length - 1] || 0;
  const variacao   = patrimonio - (serie[0] || 0);
  const rentPct    = serie[0] ? (variacao / serie[0]) * 100 : 0;

  // sparkline suavizada
  const W = 340, H = 120;
  const { linePath, areaPath, last } = useMemo(() => {
    if (serie.length < 2) return { linePath: "", areaPath: "", last: [0, 0] };
    const mn = Math.min(...serie), mx = Math.max(...serie);
    const pts = serie.map((v, i) => [
      (i / (serie.length - 1)) * W,
      8 + (1 - (v - mn) / (mx - mn || 1)) * (H - 16),
    ]);
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], cx = (x0 + x1) / 2;
      d += ` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
    }
    const l = pts[pts.length - 1];
    return { linePath: d, areaPath: `${d} L${l[0]},${H} L0,${H} Z`, last: l };
  }, [serie]);

  const porClasse = useMemo(() => {
    const total = dados.ativos.reduce((s, a) => s + a.valor, 0) || 1;
    const map = {};
    dados.ativos.forEach((a) => { map[a.classe] = (map[a.classe] || 0) + a.valor; });
    return Object.entries(map).map(([nome, v]) => ({ nome, valor: v, pct: Math.round((v / total) * 100), cor: CLASSE_COR[nome] || "#888" }));
  }, [dados.ativos]);
  const totalAloc = porClasse.reduce((s, c) => s + c.valor, 0);

  return (
    <div className="mob-page">
      <div className="mob-page__glow" />

      <header className="invest-mob-header mob-anim">
        <div className="mob-eyebrow" style={{ marginBottom: 6 }}>Carteira</div>
        <div className="invest-mob-header__row">
          <h1 className="mob-h1">Patrimônio</h1>
          <div className="invest-mob-seg">
            {["1M", "6M", "1A"].map((k) => (
              <button key={k} className={periodo === k ? "on" : ""} onClick={() => setPeriodo(k)}>{k}</button>
            ))}
          </div>
        </div>
      </header>

      {/* Cartão patrimônio */}
      <div {...tilt}>
        <div className="mob-card__shine" />
        <div className="mob-card__row" style={{ alignItems: "center" }}>
          <div className="mob-card__label">Patrimônio total</div>
          <span className="mob-pill">{(rentPct >= 0 ? "+" : "") + rentPct.toFixed(1).replace(".", ",")}%</span>
        </div>
        <div className="mob-card__value" style={{ color: "#fff", marginTop: 14, fontSize: 36 }}>
          {formatBRL(patrimonio * p)}
        </div>
        <div className="invest-mob-variacao">
          {(variacao >= 0 ? "+" : "-") + formatBRL(Math.abs(variacao))} no período
        </div>
        <svg className="invest-mob-spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" height={H}>
          <defs>
            <linearGradient id="investArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={NEON} stopOpacity=".35" />
              <stop offset="1" stopColor={NEON} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#investArea)" style={{ opacity: p }} />
          <path className="invest-mob-spark__line" d={linePath} strokeDasharray="1200" strokeDashoffset={1200 * (1 - p)} />
          <circle cx={last[0]} cy={last[1]} r="5" fill={NEON} style={{ opacity: p, filter: `drop-shadow(0 0 8px ${NEON})` }} />
        </svg>
        <div className="invest-mob-axis">{eixo.map((e) => <span key={e}>{e}</span>)}</div>
      </div>

      {/* Alocação */}
      <section className="mob-panel mob-anim">
        <div className="mob-panel__title" style={{ marginBottom: 16 }}>Alocação por classe</div>
        <div className="mob-donut">
          <RingChart size={140} base={totalAloc}
            slices={porClasse.map((c) => ({ valor: c.valor * p, cor: c.cor }))}
            gap={6} label="Ativos" valor={String(dados.ativos.length)} />
          <div className="mob-donut__legend">
            {porClasse.map((c) => (
              <div className="mob-legend-row" key={c.nome}>
                <div className="mob-legend-row__name">
                  <span className="mob-dot" style={{ background: c.cor, boxShadow: `0 0 8px ${c.cor}` }} />{c.nome}
                </div>
                <span className="mob-legend-row__val" style={{ color: "#fff", fontWeight: 700 }}>{c.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Ativos */}
      <section className="mob-panel mob-anim">
        <div className="mob-panel__head" style={{ alignItems: "center", marginBottom: 8 }}>
          <div className="mob-panel__title">Ativos</div>
          <button className="mob-link">+ Adicionar</button>
        </div>
        {dados.ativos.map((a) => {
          const cor = CLASSE_COR[a.classe] || "#888";
          return (
            <div className="mob-row" key={a.sigla}>
              <div className="mob-avatar" style={{ background: `${cor}18`, border: `1px solid ${cor}44`, color: cor, fontSize: a.sigla.length > 4 ? 9 : 11, fontWeight: 800 }}>
                {a.sigla}
              </div>
              <div className="mob-row__body">
                <div className="mob-row__desc">{a.nome}</div>
                <div className="mob-row__meta">{a.classe}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="mob-row__val" style={{ color: "#fff" }}>{formatBRL(a.valor * p)}</div>
                <div className="invest-mob-variacao-ativo" style={{ color: a.variacao >= 0 ? NEON : "#ff4d4d" }}>
                  {(a.variacao >= 0 ? "+" : "") + a.variacao.toFixed(1).replace(".", ",")}%
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Metas */}
      <section className="mob-panel mob-anim">
        <div className="mob-panel__title" style={{ marginBottom: 16 }}>Metas</div>
        <div className="invest-mob-metas">
          {dados.metas.map((m) => {
            const pct = Math.round((m.atual / m.alvo) * 100);
            return (
              <div key={m.nome}>
                <div className="invest-mob-goal__head">
                  <span className="invest-mob-goal__nome">{m.nome}</span>
                  <span className="invest-mob-goal__valores">
                    {formatBRL(m.atual)} <span>/ {formatBRL(m.alvo)}</span>
                  </span>
                </div>
                <div className="invest-mob-goal__row">
                  <div className="invest-mob-goal__track">
                    <div className="invest-mob-goal__fill" style={{ width: `${pct * p}%` }} />
                  </div>
                  <span className="invest-mob-goal__pct">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ── Investimentos ─────────────────────────────────────────────────────────────
export default function Investimentos() {
  const isMobile = useIsMobile();

  if (isMobile) return <InvestimentosMobile />;

  return (
    <div className="invest-page">
      <div className="invest-header">
        <h1 className="invest-title">Investimentos</h1>
        <p className="invest-subtitle">Acompanhe sua carteira de investimentos</p>
      </div>

      {/* Em breve */}
      <div className="invest-coming">
        <div className="invest-coming__icon">◈</div>
        <h2 className="invest-coming__title">Em breve</h2>
        <p className="invest-coming__text">
          Esta seção está sendo construída.<br />
          Em breve você poderá registrar e acompanhar seus investimentos aqui.
        </p>
        <div className="invest-coming__tags">
          <span>Renda Fixa</span>
          <span>Renda Variável</span>
          <span>Fundos</span>
          <span>Criptoativos</span>
        </div>
      </div>
    </div>
  );
}
