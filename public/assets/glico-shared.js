(function () {
    'use strict';

    var FONT_KEY = 'glico_font_scale';
    var CONTRAST_KEY = 'glico_high_contrast';
    var MOTION_KEY = 'glico_reduced_motion';

    var root = document.documentElement;
    var lastFocusedBeforeDrawer = null;

    function readStorage(key, fallback) {
        try {
            var val = window.localStorage.getItem(key);
            return val !== null ? val : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function writeStorage(key, val) {
        try {
            window.localStorage.setItem(key, val);
        } catch (e) {
            // ignore storage errors in restricted contexts
        }
    }

    function applyPrefs() {
        var scale = parseFloat(readStorage(FONT_KEY, '1'));
        if (isNaN(scale) || scale < 0.85 || scale > 1.35) scale = 1;
        root.style.fontSize = Math.round(scale * 100) + '%';

        var contrast = readStorage(CONTRAST_KEY, 'false') === 'true';
        root.classList.toggle('a11y-high-contrast', contrast);

        var reduced = readStorage(MOTION_KEY, 'false') === 'true';
        root.classList.toggle('a11y-reduced-motion', reduced);

        return { scale: scale, contrast: contrast, reduced: reduced };
    }

    // Apply immediately to avoid FOUC
    applyPrefs();

    function getBasePrefix() {
        var path = window.location.pathname || '';
        if (path.indexOf('/saude/') !== -1 || path.indexOf('/direitos/') !== -1) {
            return '../';
        }
        return './';
    }

    function getCurrentSection() {
        var path = window.location.pathname || '';
        if (path.indexOf('agenda.html') !== -1) return 'agenda';
        if (path.indexOf('calculadora.html') !== -1) return 'glicemia';
        if (path.indexOf('receitas.html') !== -1) return 'receitas';
        if (path.indexOf('/direitos/') !== -1) return 'direitos';
        if (path === '/' || path.endsWith('/index.html')) return 'inicio';
        return 'menu';
    }

    function getFocusableElements(container) {
        if (!container) return [];
        return Array.prototype.slice.call(
            container.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
        ).filter(function (el) {
            return el.offsetParent !== null;
        });
    }

    function initAccessibilityAndMobile() {
        // 1. Main landmark & Skip link
        var mainEl = document.querySelector('main');
        if (!mainEl) {
            mainEl = document.querySelector('.page-body, .main-wrap, .livro-container');
        }
        if (mainEl) {
            if (!mainEl.id) mainEl.id = 'conteudo-principal';
            if (!mainEl.hasAttribute('tabindex')) mainEl.setAttribute('tabindex', '-1');
        }

        if (!document.querySelector('.skip-link')) {
            var skip = document.createElement('a');
            skip.className = 'skip-link';
            skip.href = '#' + (mainEl ? mainEl.id : 'conteudo-principal');
            skip.textContent = 'Pular para o conteúdo principal';
            document.body.insertBefore(skip, document.body.firstChild);
        }

        // 2. Semantic landmarks & decorative icons
        var topnav = document.querySelector('nav.topnav');
        if (topnav) {
            topnav.setAttribute('aria-label', 'Navegação principal');
        }
        var breadcrumb = document.querySelector('nav.breadcrumb-nav');
        if (breadcrumb) {
            breadcrumb.setAttribute('aria-label', 'Caminho de navegação');
        }

        document.querySelectorAll('i.fa').forEach(function (icon) {
            if (!icon.hasAttribute('aria-hidden')) {
                icon.setAttribute('aria-hidden', 'true');
            }
        });

        document.querySelectorAll('.topnav-link.active, .side-menu-item.active').forEach(function (link) {
            link.setAttribute('aria-current', 'page');
        });

        // Wrap tables for horizontal scroll on mobile without breaking layout
        document.querySelectorAll('table').forEach(function (table) {
            if (!table.parentElement || !table.parentElement.classList.contains('table-responsive-wrap')) {
                var wrap = document.createElement('div');
                wrap.className = 'table-responsive-wrap';
                table.parentNode.insertBefore(wrap, table);
                wrap.appendChild(table);
            }
        });

        // 3. Drawer ARIA, Focus Trap & Esc handling
        var hamburgerBtn = document.getElementById('hamburger-btn');
        var sideMenu = document.getElementById('side-menu');
        var overlay = document.getElementById('overlay');
        var menuClose = document.getElementById('menu-close');

        if (hamburgerBtn) {
            hamburgerBtn.setAttribute('type', 'button');
            hamburgerBtn.setAttribute('aria-expanded', 'false');
            hamburgerBtn.setAttribute('aria-controls', 'side-menu');
            hamburgerBtn.setAttribute('aria-label', 'Abrir menu de navegação');
        }
        if (menuClose) {
            menuClose.setAttribute('type', 'button');
            menuClose.setAttribute('aria-label', 'Fechar menu de navegação');
        }
        if (overlay) {
            overlay.setAttribute('aria-hidden', 'true');
        }
        if (sideMenu) {
            sideMenu.setAttribute('role', 'dialog');
            sideMenu.setAttribute('aria-modal', 'true');
            sideMenu.setAttribute('aria-label', 'Menu completo GLICO+');
            sideMenu.setAttribute('aria-hidden', sideMenu.classList.contains('open') ? 'false' : 'true');

            var syncDrawerState = function () {
                var isOpen = sideMenu.classList.contains('open');
                sideMenu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
                if (hamburgerBtn) {
                    hamburgerBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                }
                if (isOpen) {
                    lastFocusedBeforeDrawer = document.activeElement;
                    setTimeout(function () {
                        if (menuClose) menuClose.focus();
                    }, 30);
                } else if (lastFocusedBeforeDrawer && typeof lastFocusedBeforeDrawer.focus === 'function') {
                    lastFocusedBeforeDrawer.focus();
                    lastFocusedBeforeDrawer = null;
                }
            };

            var observer = new MutationObserver(function (mutations) {
                mutations.forEach(function (m) {
                    if (m.attributeName === 'class') {
                        syncDrawerState();
                    }
                });
            });
            observer.observe(sideMenu, { attributes: true, attributeFilter: ['class'] });

            document.addEventListener('keydown', function (e) {
                if (!sideMenu.classList.contains('open')) return;
                if (e.key === 'Escape') {
                    sideMenu.classList.remove('open');
                    if (overlay) overlay.classList.remove('open');
                    document.body.style.overflow = '';
                    return;
                }
                if (e.key === 'Tab') {
                    var focusables = getFocusableElements(sideMenu);
                    if (!focusables.length) return;
                    var first = focusables[0];
                    var last = focusables[focusables.length - 1];
                    if (e.shiftKey && document.activeElement === first) {
                        e.preventDefault();
                        last.focus();
                    } else if (!e.shiftKey && document.activeElement === last) {
                        e.preventDefault();
                        first.focus();
                    }
                }
            });
        }

        // 4. Accessibility Toolbar Button & Popover inside Topnav
        if (topnav && !document.getElementById('a11y-toggle-btn')) {
            var rightWrap = document.createElement('div');
            rightWrap.className = 'topnav-right';

            var a11yBtn = document.createElement('button');
            a11yBtn.id = 'a11y-toggle-btn';
            a11yBtn.type = 'button';
            a11yBtn.className = 'a11y-toggle-btn';
            a11yBtn.setAttribute('aria-label', 'Opções de acessibilidade');
            a11yBtn.setAttribute('aria-expanded', 'false');
            a11yBtn.setAttribute('aria-controls', 'a11y-panel');
            a11yBtn.innerHTML = '<i class="fa fa-universal-access" aria-hidden="true"></i><span class="a11y-toggle-label">Acessibilidade</span>';
            rightWrap.appendChild(a11yBtn);
            topnav.appendChild(rightWrap);

            var panel = document.createElement('div');
            panel.id = 'a11y-panel';
            panel.className = 'a11y-panel';
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-label', 'Ferramentas de acessibilidade');
            panel.setAttribute('aria-hidden', 'true');
            panel.innerHTML =
                '<div class="a11y-panel-header">' +
                    '<div class="a11y-panel-title"><i class="fa fa-universal-access" aria-hidden="true"></i> Acessibilidade</div>' +
                    '<button type="button" class="a11y-close-btn" id="a11y-close-btn" aria-label="Fechar painel de acessibilidade"><i class="fa fa-times" aria-hidden="true"></i></button>' +
                '</div>' +
                '<div class="a11y-group">' +
                    '<span class="a11y-group-label">Tamanho do texto</span>' +
                    '<div class="a11y-font-row">' +
                        '<button type="button" class="a11y-btn" id="a11y-font-dec" aria-label="Diminuir tamanho da fonte">A-</button>' +
                        '<button type="button" class="a11y-btn" id="a11y-font-reset" aria-label="Restaurar tamanho padrão da fonte">100%</button>' +
                        '<button type="button" class="a11y-btn" id="a11y-font-inc" aria-label="Aumentar tamanho da fonte">A+</button>' +
                    '</div>' +
                '</div>' +
                '<div class="a11y-group">' +
                    '<button type="button" class="a11y-btn" id="a11y-contrast-btn" aria-pressed="false">' +
                        '<i class="fa fa-adjust" aria-hidden="true"></i> Alto Contraste' +
                    '</button>' +
                    '<button type="button" class="a11y-btn" id="a11y-motion-btn" aria-pressed="false">' +
                        '<i class="fa fa-pause-circle" aria-hidden="true"></i> Reduzir Animações' +
                    '</button>' +
                '</div>' +
                '<div class="a11y-status" id="a11y-status" aria-live="polite"></div>';

            document.body.appendChild(panel);

            var statusEl = document.getElementById('a11y-status');
            var contrastBtn = document.getElementById('a11y-contrast-btn');
            var motionBtn = document.getElementById('a11y-motion-btn');
            var fontResetBtn = document.getElementById('a11y-font-reset');

            function syncPanelButtons(message) {
                var prefs = applyPrefs();
                fontResetBtn.textContent = Math.round(prefs.scale * 100) + '%';
                contrastBtn.setAttribute('aria-pressed', prefs.contrast ? 'true' : 'false');
                motionBtn.setAttribute('aria-pressed', prefs.reduced ? 'true' : 'false');
                if (message && statusEl) {
                    statusEl.textContent = message;
                }
            }

            syncPanelButtons('');

            function openA11yPanel() {
                panel.classList.add('open');
                panel.setAttribute('aria-hidden', 'false');
                a11yBtn.setAttribute('aria-expanded', 'true');
                var closePanelBtn = document.getElementById('a11y-close-btn');
                if (closePanelBtn) closePanelBtn.focus();
            }

            function closeA11yPanel(restoreFocus) {
                if (!panel.classList.contains('open')) return;
                panel.classList.remove('open');
                panel.setAttribute('aria-hidden', 'true');
                a11yBtn.setAttribute('aria-expanded', 'false');
                if (restoreFocus) a11yBtn.focus();
            }

            a11yBtn.addEventListener('click', function () {
                if (panel.classList.contains('open')) closeA11yPanel(false);
                else openA11yPanel();
            });

            document.getElementById('a11y-close-btn').addEventListener('click', function () {
                closeA11yPanel(true);
            });

            document.getElementById('a11y-font-dec').addEventListener('click', function () {
                var current = parseFloat(readStorage(FONT_KEY, '1')) || 1;
                var next = Math.max(0.88, Math.round((current - 0.12) * 100) / 100);
                writeStorage(FONT_KEY, String(next));
                syncPanelButtons('Tamanho da fonte: ' + Math.round(next * 100) + '%');
            });

            document.getElementById('a11y-font-reset').addEventListener('click', function () {
                writeStorage(FONT_KEY, '1');
                syncPanelButtons('Fonte restaurada para 100%');
            });

            document.getElementById('a11y-font-inc').addEventListener('click', function () {
                var current = parseFloat(readStorage(FONT_KEY, '1')) || 1;
                var next = Math.min(1.25, Math.round((current + 0.12) * 100) / 100);
                writeStorage(FONT_KEY, String(next));
                syncPanelButtons('Tamanho da fonte: ' + Math.round(next * 100) + '%');
            });

            contrastBtn.addEventListener('click', function () {
                var next = !(readStorage(CONTRAST_KEY, 'false') === 'true');
                writeStorage(CONTRAST_KEY, String(next));
                syncPanelButtons(next ? 'Alto contraste ativado' : 'Alto contraste desativado');
            });

            motionBtn.addEventListener('click', function () {
                var next = !(readStorage(MOTION_KEY, 'false') === 'true');
                writeStorage(MOTION_KEY, String(next));
                syncPanelButtons(next ? 'Animações reduzidas' : 'Animações padrão ativadas');
            });

            document.addEventListener('click', function (e) {
                if (panel.classList.contains('open') && !panel.contains(e.target) && !a11yBtn.contains(e.target)) {
                    closeA11yPanel(false);
                }
            });

            document.addEventListener('keydown', function (e) {
                if (e.key === 'Escape' && panel.classList.contains('open')) {
                    closeA11yPanel(true);
                }
            });
        }

        // 5. Mobile-First Bottom Thumb Navigation Bar
        if (!document.querySelector('.mobile-bottom-nav')) {
            var prefix = getBasePrefix();
            var activeKey = getCurrentSection();

            var bottomNav = document.createElement('nav');
            bottomNav.className = 'mobile-bottom-nav';
            bottomNav.setAttribute('aria-label', 'Navegação rápida mobile');

            var links = [
                { key: 'inicio', label: 'Início', href: prefix + 'index.html', icon: 'fa-home' },
                { key: 'agenda', label: 'Agenda', href: prefix + 'saude/agenda.html', icon: 'fa-calendar' },
                { key: 'glicemia', label: 'Glicemia', href: prefix + 'saude/calculadora.html', icon: 'fa-heartbeat' },
                { key: 'receitas', label: 'Receitas', href: prefix + 'saude/receitas.html', icon: 'fa-cutlery' }
            ];

            links.forEach(function (item) {
                var a = document.createElement('a');
                a.href = item.href;
                a.className = 'mobile-bottom-item' + (activeKey === item.key ? ' active' : '');
                if (activeKey === item.key) a.setAttribute('aria-current', 'page');
                a.innerHTML = '<i class="fa ' + item.icon + '" aria-hidden="true"></i><span>' + item.label + '</span>';
                bottomNav.appendChild(a);
            });

            var direitosBtn = document.createElement('button');
            direitosBtn.type = 'button';
            direitosBtn.className = 'mobile-bottom-item' + (activeKey === 'direitos' ? ' active' : '');
            direitosBtn.setAttribute('aria-label', 'Abrir menu de Direitos e SUS');
            direitosBtn.setAttribute('aria-controls', 'side-menu');
            direitosBtn.innerHTML = '<i class="fa fa-balance-scale" aria-hidden="true"></i><span>Direitos</span>';
            direitosBtn.addEventListener('click', function () {
                if (sideMenu) {
                    sideMenu.classList.add('open');
                    if (overlay) overlay.classList.add('open');
                    document.body.style.overflow = 'hidden';
                    var labels = sideMenu.querySelectorAll('.side-menu-label');
                    if (labels.length > 1) {
                        setTimeout(function () {
                            labels[1].scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 160);
                    }
                }
            });
            bottomNav.appendChild(direitosBtn);

            document.body.appendChild(bottomNav);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAccessibilityAndMobile);
    } else {
        initAccessibilityAndMobile();
    }
})();
