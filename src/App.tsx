import React, { useEffect, useRef, useState } from 'react';

interface MenuItem {
  label: string;
  href: string;
  icon: string;
  active?: boolean;
}

interface AmbientHeart {
  id: number;
  xPct: number;
  yPct: number;
  size: number;
  baseRotate: number;
  depth: number;
  fill: string;
  opacity: number;
}

const SAUDE_LINKS: MenuItem[] = [
  { label: 'Página Inicial', href: '/', icon: 'fa-home', active: true },
  { label: 'Acesso a Consultas e Exames', href: '/saude/consulta-exames.html', icon: 'fa-stethoscope' },
  { label: 'Acompanhe a Glicemia', href: '/saude/calculadora.html', icon: 'fa-heartbeat' },
  { label: 'Agenda', href: '/saude/agenda.html', icon: 'fa-calendar' },
  { label: 'O Que é? | Tipos', href: '/saude/oqueeh.html', icon: 'fa-question' },
  { label: 'Receitas', href: '/saude/receitas.html', icon: 'fa-cutlery' },
];

const DIREITOS_LINKS: MenuItem[] = [
  { label: 'Ações Judiciais (Medicamentos)', href: '/direitos/acoes-judiciais.html', icon: 'fa-balance-scale' },
  { label: 'Aposentadoria / BPC / LOAS', href: '/direitos/aposentadoria-bpc-loas.html', icon: 'fa-balance-scale' },
  { label: 'Canais de Denúncia e Reclamação', href: '/direitos/canais-denuncia.html', icon: 'fa-balance-scale' },
  { label: 'Como Solicitar Medicamentos (Fora da Relação Oficial)', href: '/direitos/medicamentos-fora-relacao.html', icon: 'fa-balance-scale' },
  { label: 'Critérios para Conseguir Medicamentos pela Justiça', href: '/direitos/criterios-justica.html', icon: 'fa-balance-scale' },
  { label: 'Defensoria Pública e Assistência Jurídica Gratuita', href: '/direitos/defensoria-publica.html', icon: 'fa-balance-scale' },
  { label: 'Diferenças entre Medicamentos Padronizados e Não Padronizados no SUS', href: '/direitos/padronizados.html', icon: 'fa-balance-scale' },
  { label: 'Direitos da Pessoa com Diabetes', href: '/direitos/direitos-diabetico.html', icon: 'fa-balance-scale' },
  { label: 'Direitos da Pessoa com Diabetes em Situação de Vulnerabilidade', href: '/direitos/vulnerabilidade.html', icon: 'fa-balance-scale' },
  { label: 'Incorporação de Novos Medicamentos ao SUS', href: '/direitos/incorporacao-conitec.html', icon: 'fa-balance-scale' },
  { label: 'Instrumentos Jurídicos Aplicáveis', href: '/direitos/instrumentos-juridicos.html', icon: 'fa-balance-scale' },
  { label: 'Medicamentos e Insumos Fornecidos pelo SUS', href: '/direitos/medicamentos-insumos-sus.html', icon: 'fa-balance-scale' },
  { label: 'Políticas Públicas para Pessoas com Diabetes', href: '/direitos/politicas-publicas.html', icon: 'fa-balance-scale' },
  { label: 'Responsabilidade do Estado', href: '/direitos/responsabilidade-estado.html', icon: 'fa-balance-scale' },
  { label: 'Tratamentos Não Disponibilizados pelo SUS', href: '/direitos/tratamentos-nao-disponibilizados.html', icon: 'fa-balance-scale' },
];

const AMBIENT_HEARTS: AmbientHeart[] = [
  { id: 1, xPct: 8, yPct: 24, size: 28, baseRotate: -14, depth: 0.45, fill: '#d66e7b', opacity: 0.52 },
  { id: 2, xPct: 19, yPct: 68, size: 36, baseRotate: 12, depth: 0.78, fill: '#c85263', opacity: 0.45 },
  { id: 3, xPct: 31, yPct: 20, size: 22, baseRotate: -8, depth: 0.36, fill: '#e08d97', opacity: 0.58 },
  { id: 4, xPct: 44, yPct: 58, size: 26, baseRotate: 16, depth: 0.62, fill: '#d66e7b', opacity: 0.40 },
  { id: 5, xPct: 63, yPct: 22, size: 32, baseRotate: -11, depth: 0.72, fill: '#c85263', opacity: 0.48 },
  { id: 6, xPct: 76, yPct: 64, size: 24, baseRotate: 9, depth: 0.50, fill: '#e08d97', opacity: 0.55 },
  { id: 7, xPct: 88, yPct: 28, size: 34, baseRotate: -16, depth: 0.85, fill: '#c85263', opacity: 0.44 },
  { id: 8, xPct: 93, yPct: 74, size: 20, baseRotate: 14, depth: 0.42, fill: '#d66e7b', opacity: 0.50 },
];

const LOGO_LOCAL_PATH = '/assets/aistudio/Logo_Glico_Mais_94ad8d9e.png';

const FONT_KEY = 'glico_font_scale';
const CONTRAST_KEY = 'glico_high_contrast';
const MOTION_KEY = 'glico_reduced_motion';

function readPref(key: string, fallback: string): string {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

function writePref(key: string, val: string): void {
  try {
    window.localStorage.setItem(key, val);
  } catch {
    // ignore storage errors
  }
}

function HeartSvg({ size, fill }: { size: number; fill: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 34" fill="none" aria-hidden="true">
      <path
        d="M18 31.2C18 31.2 3.5 22.1 3.5 11.4C3.5 6.4 7.4 2.5 12.1 2.5C14.8 2.5 17 3.9 18 5.8C19 3.9 21.2 2.5 23.9 2.5C28.6 2.5 32.5 6.4 32.5 11.4C32.5 22.1 18 31.2 18 31.2Z"
        fill={fill}
      />
      <path
        d="M10.4 7.6C8.6 8.3 7.6 10 7.7 11.9"
        stroke="rgba(255,255,255,0.62)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isA11yOpen, setIsA11yOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [fontScale, setFontScale] = useState<number>(() => {
    const parsed = parseFloat(readPref(FONT_KEY, '1'));
    return !isNaN(parsed) && parsed >= 0.85 && parsed <= 1.35 ? parsed : 1;
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => readPref(CONTRAST_KEY, 'false') === 'true');
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => readPref(MOTION_KEY, 'false') === 'true');
  const [a11yStatus, setA11yStatus] = useState('');

  const sideMenuRef = useRef<HTMLElement | null>(null);
  const hamburgerRef = useRef<HTMLButtonElement | null>(null);
  const menuCloseRef = useRef<HTMLButtonElement | null>(null);
  const direitosLabelRef = useRef<HTMLDivElement | null>(null);
  const a11yBtnRef = useRef<HTMLButtonElement | null>(null);
  const a11yCloseRef = useRef<HTMLButtonElement | null>(null);
  const a11yPanelRef = useRef<HTMLDivElement | null>(null);

  // Interactive mouse-following cover heart refs (0 React re-renders per frame)
  const coverRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const cursorLeadRef = useRef<HTMLDivElement | null>(null);
  const cursorTrailRef = useRef<HTMLDivElement | null>(null);
  const ambientRefs = useRef<(HTMLDivElement | null)[]>([]);

  const openMenu = (scrollToDireitos = false) => {
    setIsMenuOpen(true);
    if (scrollToDireitos) {
      setTimeout(() => {
        direitosLabelRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }, 160);
    }
  };

  const closeMenu = (restoreFocus = true) => {
    setIsMenuOpen(false);
    if (restoreFocus) {
      setTimeout(() => hamburgerRef.current?.focus(), 20);
    }
  };

  // Apply persisted accessibility settings to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${Math.round(fontScale * 100)}%`;
    root.classList.toggle('a11y-high-contrast', highContrast);
    root.classList.toggle('a11y-reduced-motion', reducedMotion);
    writePref(FONT_KEY, String(fontScale));
    writePref(CONTRAST_KEY, String(highContrast));
    writePref(MOTION_KEY, String(reducedMotion));
  }, [fontScale, highContrast, reducedMotion]);

  // Focus management & Esc/Tab trap for drawer + a11y panel
  useEffect(() => {
    if (isMenuOpen) {
      setTimeout(() => menuCloseRef.current?.focus(), 30);
    }
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    if (isA11yOpen) {
      setTimeout(() => a11yCloseRef.current?.focus(), 20);
    }
  }, [isA11yOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isA11yOpen) {
          setIsA11yOpen(false);
          a11yBtnRef.current?.focus();
          return;
        }
        if (isMenuOpen) {
          closeMenu(true);
        }
      }

      if (e.key === 'Tab' && isMenuOpen && sideMenuRef.current) {
        const focusables = Array.from(
          sideMenuRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        isA11yOpen &&
        a11yPanelRef.current &&
        a11yBtnRef.current &&
        !a11yPanelRef.current.contains(e.target as Node) &&
        !a11yBtnRef.current.contains(e.target as Node)
      ) {
        setIsA11yOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isMenuOpen, isA11yOpen]);

  // Smooth interactive mouse-following hearts inside the cover banner
  useEffect(() => {
    const coverEl = coverRef.current;
    if (!coverEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || reducedMotion) {
      if (haloRef.current) haloRef.current.style.opacity = '0';
      if (cursorLeadRef.current) cursorLeadRef.current.style.opacity = '0';
      if (cursorTrailRef.current) cursorTrailRef.current.style.opacity = '0';
      ambientRefs.current.forEach((el, idx) => {
        if (!el) return;
        const h = AMBIENT_HEARTS[idx];
        el.style.transform = `translate3d(0px, 0px, 0) rotate(${h.baseRotate}deg)`;
      });
      return;
    }

    const rectInit = coverEl.getBoundingClientRect();
    const state = {
      active: false,
      targetX: rectInit.width * 0.5,
      targetY: rectInit.height * 0.5,
      leadX: rectInit.width * 0.5,
      leadY: rectInit.height * 0.5,
      trailX: rectInit.width * 0.5,
      trailY: rectInit.height * 0.5,
      normX: 0,
      normY: 0,
      currNormX: 0,
      currNormY: 0,
    };

    let rafId = 0;

    const tick = (now: number) => {
      const t = now * 0.0012;
      state.currNormX += (state.normX - state.currNormX) * 0.08;
      state.currNormY += (state.normY - state.currNormY) * 0.08;
      state.leadX += (state.targetX - state.leadX) * 0.16;
      state.leadY += (state.targetY - state.leadY) * 0.16;
      state.trailX += (state.leadX - state.trailX) * 0.09;
      state.trailY += (state.leadY - state.trailY) * 0.09;

      ambientRefs.current.forEach((el, idx) => {
        if (!el) return;
        const h = AMBIENT_HEARTS[idx];
        const idleY = Math.sin(t + idx * 0.9) * 5;
        const idleX = Math.cos(t * 0.75 + idx * 0.7) * 3;
        const parallaxX = state.currNormX * 28 * h.depth + idleX;
        const parallaxY = state.currNormY * 18 * h.depth + idleY;
        const tilt = h.baseRotate + state.currNormX * 10 * h.depth;
        el.style.transform = `translate3d(${parallaxX.toFixed(1)}px, ${parallaxY.toFixed(1)}px, 0) rotate(${tilt.toFixed(1)}deg)`;
      });

      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${state.leadX.toFixed(1)}px, ${state.leadY.toFixed(1)}px, 0)`;
        haloRef.current.style.opacity = state.active ? '1' : '0';
      }

      if (cursorLeadRef.current) {
        const vx = (state.targetX - state.leadX) * 0.35;
        const tiltLead = Math.max(-18, Math.min(18, vx));
        cursorLeadRef.current.style.transform = `translate3d(${(state.leadX - 15).toFixed(1)}px, ${(state.leadY - 15).toFixed(1)}px, 0) rotate(${tiltLead.toFixed(1)}deg)`;
        cursorLeadRef.current.style.opacity = state.active ? '0.92' : '0';
      }

      if (cursorTrailRef.current) {
        const vxTrail = (state.leadX - state.trailX) * 0.4;
        const tiltTrail = Math.max(-22, Math.min(22, -vxTrail));
        cursorTrailRef.current.style.transform = `translate3d(${(state.trailX - 11).toFixed(1)}px, ${(state.trailY - 11).toFixed(1)}px, 0) rotate(${tiltTrail.toFixed(1)}deg)`;
        cursorTrailRef.current.style.opacity = state.active ? '0.58' : '0';
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = coverEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      state.active = true;
      state.targetX = x;
      state.targetY = y;
      state.normX = (x / rect.width - 0.5) * 2;
      state.normY = (y / rect.height - 0.5) * 2;
    };

    const onPointerLeave = () => {
      state.active = false;
      state.normX = 0;
      state.normY = 0;
    };

    coverEl.addEventListener('pointermove', onPointerMove);
    coverEl.addEventListener('pointerleave', onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      coverEl.removeEventListener('pointermove', onPointerMove);
      coverEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reducedMotion]);

  return (
    <>
      <a href="#conteudo-principal" className="skip-link">
        Pular para o conteúdo principal
      </a>

      {/* NAV SUPERIOR */}
      <nav className="topnav" aria-label="Navegação principal">
        <div className="topnav-left">
          <button
            ref={hamburgerRef}
            type="button"
            className="hamburger"
            id="hamburger-btn"
            aria-label="Abrir menu de navegação"
            aria-expanded={isMenuOpen}
            aria-controls="side-menu"
            onClick={() => openMenu(false)}
          >
            <i className="fa fa-bars" aria-hidden="true"></i>
          </button>
          {!logoFailed ? (
            <a href="/" className="topnav-brand">
              <img
                className="topnav-logo"
                src={LOGO_LOCAL_PATH}
                alt="GLICO+"
                onError={() => setLogoFailed(true)}
              />
              <span className="topnav-brand-name">GLICO+</span>
            </a>
          ) : (
            <div className="topnav-logo-fallback">
              <span className="plus-icon" aria-hidden="true">+</span>
              <span>GLICO+</span>
            </div>
          )}
        </div>

        <div className="topnav-center">
          <a href="/" className="topnav-link active" aria-current="page">
            <i className="fa fa-home" aria-hidden="true"></i>
            <span>Início</span>
          </a>
          <a href="/saude/agenda.html" className="topnav-link">
            <i className="fa fa-calendar" aria-hidden="true"></i>
            <span>Agenda</span>
          </a>
          <a href="/saude/calculadora.html" className="topnav-link">
            <i className="fa fa-heartbeat" aria-hidden="true"></i>
            <span>Glicemia</span>
          </a>
          <a href="/saude/receitas.html" className="topnav-link">
            <i className="fa fa-cutlery" aria-hidden="true"></i>
            <span>Receitas</span>
          </a>
        </div>

        <div className="topnav-right">
          <button
            ref={a11yBtnRef}
            type="button"
            id="a11y-toggle-btn"
            className="a11y-toggle-btn"
            aria-label="Opções de acessibilidade"
            aria-expanded={isA11yOpen}
            aria-controls="a11y-panel"
            onClick={() => setIsA11yOpen((prev) => !prev)}
          >
            <i className="fa fa-universal-access" aria-hidden="true"></i>
            <span className="a11y-toggle-label">Acessibilidade</span>
          </button>
        </div>
      </nav>

      {/* PAINEL DE ACESSIBILIDADE */}
      <div
        ref={a11yPanelRef}
        id="a11y-panel"
        className={`a11y-panel ${isA11yOpen ? 'open' : ''}`}
        role="dialog"
        aria-label="Ferramentas de acessibilidade"
        aria-hidden={!isA11yOpen}
      >
        <div className="a11y-panel-header">
          <div className="a11y-panel-title">
            <i className="fa fa-universal-access" aria-hidden="true"></i>
            <span>Acessibilidade</span>
          </div>
          <button
            ref={a11yCloseRef}
            type="button"
            className="a11y-close-btn"
            aria-label="Fechar painel de acessibilidade"
            onClick={() => {
              setIsA11yOpen(false);
              a11yBtnRef.current?.focus();
            }}
          >
            <i className="fa fa-times" aria-hidden="true"></i>
          </button>
        </div>

        <div className="a11y-group">
          <span className="a11y-group-label">Tamanho do texto</span>
          <div className="a11y-font-row">
            <button
              type="button"
              className="a11y-btn"
              aria-label="Diminuir tamanho da fonte"
              onClick={() => {
                const next = Math.max(0.88, Math.round((fontScale - 0.12) * 100) / 100);
                setFontScale(next);
                setA11yStatus(`Tamanho da fonte: ${Math.round(next * 100)}%`);
              }}
            >
              A-
            </button>
            <button
              type="button"
              className="a11y-btn"
              aria-label="Restaurar tamanho padrão da fonte"
              onClick={() => {
                setFontScale(1);
                setA11yStatus('Fonte restaurada para 100%');
              }}
            >
              {Math.round(fontScale * 100)}%
            </button>
            <button
              type="button"
              className="a11y-btn"
              aria-label="Aumentar tamanho da fonte"
              onClick={() => {
                const next = Math.min(1.25, Math.round((fontScale + 0.12) * 100) / 100);
                setFontScale(next);
                setA11yStatus(`Tamanho da fonte: ${Math.round(next * 100)}%`);
              }}
            >
              A+
            </button>
          </div>
        </div>

        <div className="a11y-group">
          <button
            type="button"
            className="a11y-btn"
            aria-pressed={highContrast}
            onClick={() => {
              const next = !highContrast;
              setHighContrast(next);
              setA11yStatus(next ? 'Alto contraste ativado' : 'Alto contraste desativado');
            }}
          >
            <i className="fa fa-adjust" aria-hidden="true"></i>
            <span>Alto Contraste</span>
          </button>
          <button
            type="button"
            className="a11y-btn"
            aria-pressed={reducedMotion}
            onClick={() => {
              const next = !reducedMotion;
              setReducedMotion(next);
              setA11yStatus(next ? 'Animações reduzidas' : 'Animações padrão ativadas');
            }}
          >
            <i className="fa fa-pause-circle" aria-hidden="true"></i>
            <span>Reduzir Animações</span>
          </button>
        </div>

        <div className="a11y-status" aria-live="polite">
          {a11yStatus}
        </div>
      </div>

      {/* OVERLAY */}
      <div
        className={`sidebar-overlay ${isMenuOpen ? 'open' : ''}`}
        id="overlay"
        aria-hidden="true"
        onClick={() => closeMenu(true)}
      ></div>

      {/* MENU LATERAL COMPLETO */}
      <aside
        ref={sideMenuRef}
        className={`side-menu ${isMenuOpen ? 'open' : ''}`}
        id="side-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Menu completo GLICO+"
        aria-hidden={!isMenuOpen}
      >
        <div className="side-menu-header">
          {!logoFailed && <img src={LOGO_LOCAL_PATH} alt="GLICO+" />}
          <span>GLICO+</span>
          <button
            ref={menuCloseRef}
            type="button"
            className="side-menu-close"
            id="menu-close"
            aria-label="Fechar menu de navegação"
            onClick={() => closeMenu(true)}
          >
            <i className="fa fa-times" aria-hidden="true"></i>
          </button>
        </div>

        <div className="side-menu-section">
          <div className="side-menu-label">Navegação &amp; Saúde</div>
          {SAUDE_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`side-menu-item ${item.active ? 'active' : ''}`}
              aria-current={item.active ? 'page' : undefined}
              onClick={() => closeMenu(false)}
            >
              <i className={`fa ${item.icon}`} aria-hidden="true"></i> {item.label}
            </a>
          ))}
        </div>

        <div className="side-menu-section">
          <div className="side-menu-label" ref={direitosLabelRef}>Direitos &amp; SUS</div>
          {DIREITOS_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="side-menu-item"
              onClick={() => closeMenu(false)}
            >
              <i className={`fa ${item.icon}`} aria-hidden="true"></i> {item.label}
            </a>
          ))}
        </div>
      </aside>

      {/* FOTO DE CAPA COM CORAÇÕES SVG DINÂMICOS SEGUINDO O MOUSE */}
      <div className="cover-wrapper" ref={coverRef}>
        <div className="cover-pattern" aria-hidden="true"></div>
        <div className="cover-overlay" aria-hidden="true"></div>
        <div className="cover-hearts-layer" aria-hidden="true">
          <div className="cover-cursor-halo" ref={haloRef}></div>
          {AMBIENT_HEARTS.map((heart, idx) => (
            <div
              key={heart.id}
              ref={(el) => {
                ambientRefs.current[idx] = el;
              }}
              className="vector-heart"
              style={{
                left: `${heart.xPct}%`,
                top: `${heart.yPct}%`,
                opacity: heart.opacity,
              }}
            >
              <HeartSvg size={heart.size} fill={heart.fill} />
            </div>
          ))}
          <div className="cursor-follower-heart" ref={cursorTrailRef}>
            <HeartSvg size={22} fill="#e68c98" />
          </div>
          <div className="cursor-follower-heart" ref={cursorLeadRef}>
            <HeartSvg size={30} fill="#c43f55" />
          </div>
        </div>
      </div>

      {/* CABEÇALHO DO PROJETO */}
      <div className="profile-block">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">
            <img src={LOGO_LOCAL_PATH} alt="Logotipo GLICO+" />
          </div>
        </div>

        <div className="profile-info">
          <h1>GLICO+</h1>
          <p className="bio">
            Informação, acesso e apoio para quem vive com diabetes. Aqui você encontra tudo sobre
            insulina, direitos, tratamentos e muito mais.
          </p>
          <div className="profile-actions">
            <a
              className="btn-msg"
              href="https://www.instagram.com/glicomais_/?utm_source=ig_web_button_share_sheet"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fa fa-instagram" aria-hidden="true"></i> Instagram
            </a>
            <a
              className="btn-msg"
              href="https://wa.me/5519989802967?text=Ol%C3%A1%20Gostaria%20De%20Saber%20Mais,%20%20Vim%20Pela%20GlicoMais"
              target="_blank"
              rel="noopener noreferrer"
            >
              <i className="fa fa-whatsapp" aria-hidden="true"></i> WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* CORPO / FEED */}
      <main id="conteudo-principal" className="page-body" tabIndex={-1}>
        <article className="post-card">
          <div className="post-header">
            <div className="post-avatar-mini">
              <img src={LOGO_LOCAL_PATH} alt="" aria-hidden="true" />
            </div>
            <div className="post-meta">
              <strong>GLICO+</strong>
            </div>
          </div>
          <p className="post-text">
            Você sabia que mais de <strong>16 milhões de brasileiros</strong> vivem com diabetes?
            Muitos deles não sabem que têm direito a insulina gratuita pelo SUS. O GLICO+ existe
            para te ajudar a entender e acessar esses direitos!
          </p>
          <div className="post-img-banner">
            <div>
              <h4>Insulina gratuita pelo SUS</h4>
              <p>Saiba o passo a passo para conseguir sua insulina gratuitamente na rede pública de saúde.</p>
              <a href="/direitos/medicamentos-insumos-sus.html">Ver medicamentos e insumos no SUS →</a>
            </div>
          </div>
        </article>

        <article className="post-card" style={{ animationDelay: '.15s' }}>
          <div className="post-header">
            <div className="post-avatar-mini">
              <img src={LOGO_LOCAL_PATH} alt="" aria-hidden="true" />
            </div>
            <div className="post-meta">
              <strong>GLICO+</strong>
            </div>
          </div>
          <p className="post-text">
            <strong>Receita do dia:</strong> Bolo de canela sem açúcar que não vai desregular sua
            glicemia! Feito com adoçante culinário e farinha de amêndoas, é fofinho, saboroso e
            100% seguro para diabéticos.
          </p>
          <div className="post-img-banner">
            <div>
              <h4>Bolo de canela sem açúcar</h4>
              <p>Tempo de preparo: 40 min · Porções: 8 · Índice glicêmico: baixo</p>
              <a href="/saude/receitas.html">Ver receita completa →</a>
            </div>
          </div>
        </article>

        <article className="post-card" style={{ animationDelay: '.3s' }}>
          <div className="post-header">
            <div className="post-avatar-mini">
              <img src={LOGO_LOCAL_PATH} alt="" aria-hidden="true" />
            </div>
            <div className="post-meta">
              <strong>GLICO+</strong>
            </div>
          </div>
          <p className="post-text">
            <strong>Direito no trabalho e benefícios:</strong> Você tem diabetes e quer entender
            quais são os seus direitos sociais, previdenciários e de acesso à saúde pelo SUS?
          </p>
          <div className="post-img-banner">
            <div>
              <h4>Seus direitos e acesso à Justiça</h4>
              <p>Consulte os guias completos sobre assistência jurídica gratuita, benefícios e medicamentos.</p>
              <a href="/direitos/direitos-diabetico.html">Explorar direitos →</a>
            </div>
          </div>
        </article>
      </main>

      {/* NAVEGAÇÃO INFERIOR MOBILE-FIRST */}
      <nav className="mobile-bottom-nav" aria-label="Navegação rápida mobile">
        <a href="/" className="mobile-bottom-item active" aria-current="page">
          <i className="fa fa-home" aria-hidden="true"></i>
          <span>Início</span>
        </a>
        <a href="/saude/agenda.html" className="mobile-bottom-item">
          <i className="fa fa-calendar" aria-hidden="true"></i>
          <span>Agenda</span>
        </a>
        <a href="/saude/calculadora.html" className="mobile-bottom-item">
          <i className="fa fa-heartbeat" aria-hidden="true"></i>
          <span>Glicemia</span>
        </a>
        <a href="/saude/receitas.html" className="mobile-bottom-item">
          <i className="fa fa-cutlery" aria-hidden="true"></i>
          <span>Receitas</span>
        </a>
        <button
          type="button"
          className="mobile-bottom-item"
          aria-label="Abrir menu de Direitos e SUS"
          aria-controls="side-menu"
          onClick={() => openMenu(true)}
        >
          <i className="fa fa-balance-scale" aria-hidden="true"></i>
          <span>Direitos</span>
        </button>
      </nav>
    </>
  );
}

export default App;
