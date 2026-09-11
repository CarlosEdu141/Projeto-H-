import { NavLink, useLocation, useNavigate } from "react-router-dom";
import useIsMobile from "../../hooks/useIsMobile";
import "./navbar.css";

// Ícones da bottom nav (mobile)
const Icone = ({ d }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const ICONE_HOME     = <path d="M3 11l9-8 9 8v9a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z" />;
const ICONE_HIST     = <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15.5 14" /></>;
const ICONE_INVEST   = <><polyline points="3 17 9 11 13 15 21 7" /><polyline points="15 7 21 7 21 13" /></>;
const ICONE_PERFIL   = <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></>;

// Posição (%) do centro de cada slot da bottom nav: home, histórico, FAB, invest., perfil
const CENTRO_SLOT = { "/home": 10, "/historico": 30, "/investimentos": 70, "/perfil": 90 };

export default function Navbar() {
  const location     = useLocation();
  const navigate     = useNavigate();
  const isMobile     = useIsMobile();
  const nome         = sessionStorage.getItem("nome") || "Usuário";
  const primeiroNome = nome.split(" ")[0];
  const inicial      = nome.charAt(0).toUpperCase();

  // Centro do item ativo — a barrinha desliza até ele (a nav é persistente entre rotas)
  const centroAtivo = CENTRO_SLOT[location.pathname] ?? CENTRO_SLOT["/home"];

  // Home e Histórico escutam o evento e abrem o modal; nas demais telas vai para a Home já pedindo o modal
  const handleFab = () => {
    if (["/home", "/historico"].includes(location.pathname)) {
      window.dispatchEvent(new CustomEvent("openLancamentoModal"));
    } else {
      navigate("/home", { state: { abrirModal: true } });
    }
  };

  const links = [
    { to: "/home",          label: "Home",          icon: "⬡" },
    { to: "/historico",     label: "Histórico",     icon: "↺" },
    { to: "/investimentos", label: "Investimentos", icon: "◈" },
  ];

  return (
    <>
      {/* ── Navbar desktop ── */}
      <nav className="navbar">
        <div className="navbar__brand">
          <span className="navbar__brand-name">
            <strong>HYDRA</strong> Finanças
          </span>
        </div>

        <div className="navbar__links d-none d-md-flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) =>
                `navbar__link${isActive ? " navbar__link--active" : ""}`
              }
            >
              <span className="navbar__link-icon">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="navbar__user d-none d-md-flex">
          <NavLink
            to="/perfil"
            className={({ isActive }) =>
              `navbar__user-link${isActive ? " navbar__user-link--active" : ""}`
            }
          >
            <span className="navbar__user-name">
              Olá, <strong>{primeiroNome}</strong>
            </span>
            <div className="navbar__avatar">{inicial}</div>
          </NavLink>
        </div>
      </nav>

      {/* ── Bottom nav mobile ── */}
      {isMobile && (
        <nav className="bottom-nav">
          <div className="bottom-nav__bar">
            <div className="bottom-nav__indicator" style={{ left: `calc(${centroAtivo}% - 14px)` }} />

            <NavLink to="/home" className={({ isActive }) => `bottom-nav__item${isActive ? " bottom-nav__item--active" : ""}`}>
              <Icone d={ICONE_HOME} /><span className="bottom-nav__label">Home</span>
            </NavLink>
            <NavLink to="/historico" className={({ isActive }) => `bottom-nav__item${isActive ? " bottom-nav__item--active" : ""}`}>
              <Icone d={ICONE_HIST} /><span className="bottom-nav__label">Histórico</span>
            </NavLink>

            {/* FAB centralizado */}
            <div className="bottom-nav__fab-wrap">
              <button className="bottom-nav__fab" onClick={handleFab} aria-label="Novo lançamento">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                  <line x1="12" y1="4" x2="12" y2="20" /><line x1="4" y1="12" x2="20" y2="12" />
                </svg>
              </button>
            </div>

            <NavLink to="/investimentos" className={({ isActive }) => `bottom-nav__item${isActive ? " bottom-nav__item--active" : ""}`}>
              <Icone d={ICONE_INVEST} /><span className="bottom-nav__label">Invest.</span>
            </NavLink>
            <NavLink to="/perfil" className={({ isActive }) => `bottom-nav__item${isActive ? " bottom-nav__item--active" : ""}`}>
              <Icone d={ICONE_PERFIL} /><span className="bottom-nav__label">Perfil</span>
            </NavLink>
          </div>
        </nav>
      )}
    </>
  );
}