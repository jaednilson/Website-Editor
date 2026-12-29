import { hasMobileLayer, mobileView } from './lib/mobileLayer.js';
import { Activity, Fragment, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { applyCookiePreview } from './lib/cookiePreview.js';
import { createApi } from './lib/api.js';
import { copyText } from './lib/copyText.js';
import { WindowToolCtx } from './shell/WindowTool.jsx';
import { VIEW_KEY, changedComponents, initState, reducer, withSocialModel } from './state.js';
import { useEditing } from './useEditing.js';
import AdminBar from './shell/AdminBar.jsx';
import { DeployWindow } from './shell/DeployWindow.jsx';
import { DetachProvider, WindowHost, useDetach } from './shell/DetachedWindow.jsx';
import Toolbar from './shell/Toolbar.jsx';
import Inspector from './shell/Inspector.jsx';
import CssRulePopup, { cssLive } from './shell/CssRulePopup.jsx';
import DragHandle from './shell/DragHandle.jsx';
import OrderHandle from './shell/OrderHandle.jsx';
import { headerPageModels, updatePageModels } from './panels/headerPageModels.jsx';
import { FIXED_LAYOUT_MODELS, LOGO_ON_TOP } from './panels/HeaderModelsPanel.jsx';
import PageGuides from './shell/PageGuides.jsx';
import PageScrollbar from './shell/PageScrollbar.jsx';
import { changeLabel } from './lib/changeLabel.js';
import { parseSel, selKey } from './lib/headerDom.js';
import { manifestSnapshot, reloadCss } from './lib/cssReload.js';
import { startPopupDrag } from './lib/startPopupDrag.js';
import { setPhoneAppMode, setPhoneSelectHandler } from './shell/MobilePreview.js';
import { APPLY_KEY, briefingUpdates } from './lib/briefingApply.js';

const APPLY_NAMES = { site: 'Idioma do site', header: 'Header', footer: 'Footer', home: 'Home', services: 'Services', contact: 'Contact' };
const APPLY_PATHS = { home: '/', services: '/services', contact: '/contact' };

export default function EditorApp({ boot }) {
  const api = useMemo(() => createApi(boot), [boot]);
  const [state, dispatch] = useReducer(reducer, boot, initState);
  // .ed-phone fora do modo edição vira um app navegável (shell/MobilePreview.js)
  useEffect(() => { setPhoneAppMode(state.mode === 'view'); }, [state.mode]);
  // Modo visualização lembrado (2026-12-16): depois de sair, outras páginas e o recarregar não abrem a .window_edit
  useEffect(() => {
    try {
      if (state.mode === 'view') localStorage.setItem(VIEW_KEY, '1');
      else localStorage.removeItem(VIEW_KEY);
    } catch { /* armazenamento indisponível */ }
  }, [state.mode]);
  const renderDraft = useMemo(() => withSocialModel(state.draft, state.socialModelPreview), [state.draft, state.socialModelPreview]);
  const pageHeader = headerPageModels(state.draft.header, boot.path);
  const [inspectedNode, setInspectedNode] = useState(null);
  // Popup de CSS (duplo clique com o botão direito): só no npm run dev local (boot.cssEdit)
  // .jsx salvo no .htmlview: espera o npm run dev gerar o editor novo e recarrega a página sozinho
  // (com alterações do editor ainda não salvas, não recarrega: avisa para salvar antes).
  const dirtyRef = useRef(false);
  dirtyRef.current = state.dirty;
  const viewRef = useRef(null);
  viewRef.current = { mode: state.mode, selected: state.selected, tab: state.tab, child: state.child, device: state.device, deviceMode: state.deviceMode };
  const cssTargetRef = useRef(null);
  const reloadWhenEditorBuilt = useCallback(async (before) => {
    const loaded = document.querySelector('script[type="module"][src*="/build/"]')?.getAttribute('src') ?? '';
    const until = Date.now() + 40000;
    while (Date.now() < until) {
      await new Promise((r) => setTimeout(r, 700)); // eslint-disable-line no-await-in-loop
      const now = await api.templateBuild().catch(() => null); // eslint-disable-line no-await-in-loop
      if (!now?.file) continue;
      if (!loaded.endsWith(`/${now.file}`) || (before && now.mtime > before.mtime)) {
        await new Promise((r) => setTimeout(r, 400)); // eslint-disable-line no-await-in-loop -- o watch termina de gravar os arquivos
        if (dirtyRef.current) {
          dispatch({ type: 'notice', notice: { type: 'warning', text: 'O editor novo está pronto. Salve as alterações do editor e recarregue a página para ver o .jsx gravado.' } });
        } else {
          saveResume(viewRef.current, cssTargetRef.current);
          window.location.reload();
        }
        return;
      }
    }
    dispatch({ type: 'notice', notice: { type: 'error', text: 'O editor novo não ficou pronto em 40 s. Veja o terminal do npm run dev (pode haver erro no build).' } });
  }, [api]);
  // OK do .cssview/.htmlview depois de gravar (2026-12-20): espera o npm run dev gerar a versão nova (o manifest
  // muda; só quando foi CSS ou .jsx) e recarrega a página, reabrindo o editor e o .cssview/.htmlview como estavam.
  // Com alterações do editor ainda não salvas, não recarrega (elas se perderiam): devolve a mensagem para o popup.
  const reloadAfterCssOk = useCallback(async ({ before }) => {
    if (dirtyRef.current) return { message: 'Há alterações do editor ainda não salvas: salve o editor antes (a página não foi recarregada).' };
    if (before !== null) {
      const until = Date.now() + 40000;
      while (Date.now() < until) {
        const now = await manifestSnapshot(); // eslint-disable-line no-await-in-loop
        if (now && now !== before) break;
        await new Promise((r) => setTimeout(r, 400)); // eslint-disable-line no-await-in-loop
      }
      await new Promise((r) => setTimeout(r, 400)); // o watch termina de gravar os arquivos
      if (dirtyRef.current) return { message: 'Há alterações do editor ainda não salvas: salve o editor antes (a página não foi recarregada).' };
    }
    saveResume(viewRef.current, cssTargetRef.current);
    window.location.reload();
    return null;
  }, []);
  const [cssTarget, setCssTarget] = useState(null); // { el, n, resume? }: n remonta o popup a cada abertura
  cssTargetRef.current = cssTarget;

  // Volta do recarregamento automático: modo edição, janela (elemento, aba, sub-aba), dispositivo,
  // rolagem da página e .cssview/.htmlview (cadeado, arquivo, cursor, rolagem do texto, pesquisa).
  const resumed = useRef(false);
  useEffect(() => {
    if (resumed.current) return undefined;
    resumed.current = true;
    const data = takeResume();
    if (!data) return undefined;
    const { view = {} } = data;
    if (view.mode === 'edit') {
      dispatch({ type: 'edit:start' });
      if (view.deviceMode) dispatch({ type: 'deviceMode', mode: view.deviceMode });
      else if (view.device && view.device !== 'desktop') dispatch({ type: 'device', device: view.device });
      if (view.selected) {
        dispatch({ type: 'select', selected: view.selected });
        if (view.tab) dispatch({ type: 'tab', tab: view.tab });
        if (view.child) dispatch({ type: 'child', child: view.child });
      }
    }
    // depois que a janela e a página montarem
    const timer = setTimeout(() => {
      window.scrollTo(0, data.scrollY ?? 0);
      const el = data.css && boot.cssEdit ? findLocated(data.css.loc) : null;
      if (el) setCssTarget((t) => ({ el, n: (t?.n ?? 0) + 1, resume: data.css }));
    }, 500);
    return () => clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [cssSaves, setCssSaves] = useState(0);       // cada OK do popup: o Desfazer do Inspector se atualiza
  const openCss = useCallback((el) => setCssTarget((t) => ({ el, n: (t?.n ?? 0) + 1 })), []);
  const { applyHtml, restoreSnapshot, updateSnapshot } = useEditing({
    state, renderDraft, dispatch, api, path: boot.path, onInspectNode: setInspectedNode, onCssEdit: boot.cssEdit ? openCss : null,
  });
  useEffect(() => {
    if (state.mode === 'view') { setInspectedNode(null); setCssTarget(null); }
  }, [state.mode]);

  // Clique no celular (.ed-phone): seleciona o elemento e a .window_edit mostra as propriedades (só no modo edição)
  const modeRef = useRef(state.mode);
  modeRef.current = state.mode;
  useEffect(() => {
    // list (2026-12-20): item tocado no celular abre a aba da lista dele, como no Desktop
    setPhoneSelectHandler((selected, list) => { if (modeRef.current === 'edit') dispatch({ type: 'select', selected, list }); });
    return () => setPhoneSelectHandler(null);
  }, []);

  useEffect(() => { applyCookiePreview(); }, []); // olho do Cookie Banner (prévia só do editor)

  const { deployOpen, settingsReturn } = state;
  const settingsOpen = Boolean(settingsReturn);
  const editorView = settingsReturn ?? state;
  const { component, type } = parseSel(editorView.selected);
  const toggleDeploy = boot.deploy ? () => dispatch({ type: 'deploy:toggle' }) : null;
  // Desfazer do .ed-status (modo visualização, 2026-12-16): um passo do Ctrl+Z; a página se redesenha pelo PHP
  const undoInView = useCallback(() => dispatch({ type: 'undo' }), []);
  const toggleSettings = () => {
    if (state.mode === 'view') dispatch({ type: 'edit:start' });
    dispatch({ type: 'settings:toggle' });
  };
  const closeWindow = () => dispatch({ type: 'close' });
  // Janela de edição aberta: trava a rolagem da página (a janela rola por dentro).
  const windowOpen = (state.mode === 'edit' && Boolean(state.selected)) || deployOpen;
  // (a trava fica em <ScrollLock>: com a janela destacada em outro monitor, o site continua rolando)
  const onDevice = (device) => dispatch({ type: 'device', device });
  const deployWindow = deployOpen && <DeployWindow api={api} companyName={state.draft.header?.logo?.text}
    device={state.device} onDevice={onDevice} onClose={closeWindow} />;

  // Atualização no componente do elemento selecionado (painéis só veem o próprio componente).
  // opts.rerender === false: grava no rascunho sem pedir nova prévia ao PHP (o painel aplica na página sozinho).
  const updateIn = useCallback((comp) => (path, value, opts = {}) => dispatch({ type: 'update', component: comp, path, value, rerender: opts.rerender, allDevices: opts.allDevices, at: Date.now() }), []);
  const updates = useMemo(() => Object.fromEntries(Object.keys(boot.components).map((comp) => [comp, updateIn(comp)])), [boot.components, updateIn]);

  // "Aplicar no site" do questionário: aplica no RASCUNHO os componentes desta página;
  // os de outras páginas ficam pendentes (só na aba do navegador) até a página ser aberta.
  const applied = useRef(false);
  useEffect(() => {
    if (applied.current) return;
    applied.current = true;
    let data = null;
    try {
      data = JSON.parse(sessionStorage.getItem(APPLY_KEY) ?? 'null');
    } catch {
      sessionStorage.removeItem(APPLY_KEY);
    }
    if (!data?.answers || !Array.isArray(data.pending)) return;
    const here = data.pending.filter((c) => boot.components[c]);
    if (!here.length) return;
    const updates = briefingUpdates(data.answers, boot.components, here);
    const rest = data.pending.filter((c) => !here.includes(c));
    if (rest.length) sessionStorage.setItem(APPLY_KEY, JSON.stringify({ ...data, pending: rest }));
    else sessionStorage.removeItem(APPLY_KEY);
    dispatch({ type: 'edit:start' });
    // Um passo de Ctrl+Z por campo (tempos afastados: não se juntam).
    updates.forEach((u, i) => dispatch({ type: 'update', component: u.component, path: u.path, value: u.value, at: (i + 1) * 5000 }));
    const left = rest.filter((c) => APPLY_PATHS[c]).map((c) => `${APPLY_NAMES[c]} (${APPLY_PATHS[c]})`);
    dispatch({
      type: 'notice',
      notice: {
        type: 'info',
        text: `Questionário aplicado no rascunho (${here.map((c) => APPLY_NAMES[c] ?? c).join(', ')}): confira e clique em Salvar e publicar.`
          + (left.length ? ` Depois abra ${left.join(' e ')} para aplicar o restante.` : ''),
      },
    });
  }, [boot.components]);

  // Mensagem de sucesso some sozinha.
  useEffect(() => {
    if (state.notice?.type !== 'success') return undefined;
    const t = setTimeout(() => dispatch({ type: 'notice', notice: null }), 3500);
    return () => clearTimeout(t);
  }, [state.notice]);

  const reloadAfterSave = useRef(false);
  const pathAfterSave = useRef(null);
  useEffect(() => {
    if (!reloadAfterSave.current || state.saving) return;
    reloadAfterSave.current = false;
    if (state.dirty) return; // algo mudou durante o salvar: não recarrega por cima
    // Topo da página com nome novo: a página mudou de endereço (App\Content\PageRoutes) → abre o novo
    const to = pathAfterSave.current;
    pathAfterSave.current = null;
    if (to && to !== location.pathname) {
      saveResume(viewRef.current, null, to);
      window.location.assign(to);
      return;
    }
    saveResume(viewRef.current, null);
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.location.reload();
  }, [state.saved, state.saving, state.dirty]);

  function cancel() {
    if (state.dirty && !window.confirm('Descartar as alterações não salvas?')) return;
    restoreSnapshot();
    dispatch({ type: 'edit:cancel' });
  }

  async function save() {
    const changed = changedComponents(state, renderDraft);
    if (state.saving || !changed.length) return;
    dispatch({ type: 'save:start' });
    try {
      const res = await api.save(Object.fromEntries(changed.map((c) => [c, renderDraft[c]])), boot.path);
      const saved = {};
      Object.entries(res.components).forEach(([name, { data, html }]) => {
        applyHtml(name, html, false);
        updateSnapshot(name, html);
        saved[name] = data;
      });
      dispatch({ type: 'save:ok', components: saved });
      // Nome do bloco trocado (2026-12-12): recarrega a página e volta ao mesmo lugar
      // (modo edição, janela, aba, dispositivo e rolagem), para âncoras e nomes saírem do PHP.
      // (só depois do render do save:ok: antes disso o rascunho ainda conta como "não salvo" e o
      // navegador perguntaria se quer sair da página)
      if (blockNameChanged(state.saved, saved)) {
        reloadAfterSave.current = true;
        pathAfterSave.current = pagePathAfter(saved, boot.pageDefault);
      }
    } catch (err) {
      dispatch({ type: 'save:error', errors: err.errors, message: err.message });
    }
  }

  if (state.mode === 'view') {
    return (
      <>
      <ScrollLock on={windowOpen} />
      {deployWindow}
      <AdminBar user={boot.user} version={boot.version} setupUrl={boot.cssEdit ? '/setup' : null} csrf={boot.csrf} logoutUrl={boot.endpoints.logout}
        notice={state.notice} onEdit={() => dispatch({ type: 'edit:start' })}
        onSettings={toggleSettings}
        onDeploy={toggleDeploy} deployOpen={deployOpen}
        dirty={state.dirty || Boolean(state.socialModelPreview)} saving={state.saving} onSave={save}
        canUndo={state.undo.length > 0 || Boolean(state.socialModelPreview)} onUndo={undoInView} />
      </>
    );
  }

  // Restaurar: o que a janela aberta alterou (nomes para a dica do botão).
  const hasChanges = state.dirty || Boolean(state.socialModelPreview);
  function renderInspector({ selected, tab, child, win }) {
    const { component: comp } = parseSel(selected);
    const restoredChanges = [...new Set(win?.paths.map((p) => changeLabel(p.component, p.path, renderDraft)))].join(', ');
    const restoreLabel = state.socialModelPreview ? 'Modelo do Social' : restoredChanges || null;

    return <Inspector
      selected={selected}
      tab={tab}
      child={child}
      restoreLabel={restoreLabel}
      onRestore={() => dispatch({ type: 'restore' })}
      onTab={(tab) => dispatch({ type: 'tab', tab })}
      onChild={(child) => dispatch({ type: 'child', child })}
      device={state.device}
      onDevice={onDevice}
      deviceMode={state.deviceMode}
      onDeviceMode={(mode) => dispatch({ type: 'deviceMode', mode })}
      onDeviceReset={() => dispatch({ type: 'device:reset' })}
      onClose={closeWindow}
      // Camada Mobile (2026-12-15): no Mobile, os painéis veem o conteúdo do celular (lib/mobileLayer.js)
      draft={comp === 'header' ? { ...state.draft.header, model: pageHeader.model, layout: pageHeader.layout }
        : comp ? (state.device === 'mobile' && hasMobileLayer(comp) ? mobileView(state.draft[comp]) : state.draft[comp]) : null}
      site={state.draft}
      update={updates[comp]}
      api={api}
      errors={(comp && state.errors[comp]) || {}}
      limits={comp ? boot.limits[comp] : {}}
      images={boot.images}
      select={(t) => dispatch({ type: 'select', selected: selKey(comp, t) })}
      selectIn={(comp, t) => dispatch({ type: 'select', selected: selKey(comp, t) })}
      updateIn={updateIn}
      socialModelPreview={state.socialModelPreview?.model}
      previewSocialModel={(model) => dispatch({ type: 'social:previewModel', model, style: boot.limits.header.social.defaultStyle })}
      saving={state.saving}
      pagePath={boot.path}
    />;
  }

  return (
    <DetachProvider
      onEscape={() => dispatch({ type: 'back' })}
      onUndo={() => dispatch({ type: 'undo' })}
      onBlocked={() => dispatch({ type: 'notice', notice: { type: 'error', text: 'O navegador bloqueou a janela destacada. Permita pop-ups deste site (ícone na barra de endereço) e clique em Destacar de novo.' } })}
    >
      {/* .window_tool (rodapé da janela de edição): Configurações, Deploy e Salvar */}
      <WindowToolCtx.Provider value={{
        onSettings: toggleSettings, settingsOpen,
        onDeploy: toggleDeploy, deployOpen,
        onSave: save, dirty: hasChanges, saving: state.saving,
      }}>
      <ScrollLock on={windowOpen} />
      {/* Inspector Classes: classe do elemento clicado com o botão direito; Ctrl+C copia ("Copiado!") */}
      {inspectedNode && <InspectorClasses node={inspectedNode} undo={boot.cssEdit ? { api, tick: cssSaves, dirty: state.dirty } : null} />}
      {cssTarget && <CssRulePopup key={cssTarget.n} target={cssTarget.el} api={api} resume={cssTarget.resume ?? null} onClose={() => setCssTarget(null)}
        onSaved={() => setCssSaves((n) => n + 1)} onReload={reloadAfterCssOk}
        // Template PHP gravado no .htmlview: o PHP renderiza de novo os componentes da página (com o rascunho)
        onTemplatesSaved={(files, buildBefore) => {
          document.querySelectorAll('[data-ed-component]').forEach((root) => {
            const component = root.dataset.edComponent;
            if (state.draft[component]) dispatch({ type: 'rerender', component });
          });
          if (files.some((f) => f.endsWith('.jsx'))) reloadWhenEditorBuilt(buildBefore);
        }} />}
      <PageGuides />
      {/* Barra de rolagem da página à esquerda da .window_edit encaixada (a da janela fica na borda da tela) */}
      <PageScrollbar />
      {/* Posição livre por arraste: elementos do header. */}
      <DragHandle selected={component === 'header' && pageHeader.custom && !FIXED_LAYOUT_MODELS.includes(pageHeader.model) ? type : null} layout={pageHeader.layout}
        fixed={pageHeader.model === LOGO_ON_TOP ? ['logo'] : []}
        onLayout={(layout) => pageHeader.path === '/' ? updates.header('layout', layout) : updatePageModels(pageHeader, updates.header, { layout })} />
      {/* Setas ▲▼ do elemento selecionado (2026-12-21): ordem entre os elementos que dividem o mesmo lugar (só Desktop) */}
      <OrderHandle selected={state.mode === 'edit' && state.device !== 'mobile' && !settingsOpen ? editorView.selected : null}
        draft={component ? state.draft[component] : null} update={component ? updates[component] : null} />
      <WindowHost active={windowOpen} overlay={settingsOpen || deployOpen} underneath={Boolean(editorView.selected)} editing
        onExit={() => dispatch({ type: 'edit:pause' })}>
      <Activity mode={settingsOpen || deployOpen ? 'hidden' : 'visible'}>
        {renderInspector(editorView)}
      </Activity>
      {settingsOpen && renderInspector(state)}
      {deployWindow}
      </WindowHost>
      <Toolbar dirty={hasChanges} saving={state.saving} notice={state.notice} onCancel={cancel} onSave={save}
        settingsOpen={settingsOpen}
        onSettings={toggleSettings}
        onDeploy={toggleDeploy} deployOpen={deployOpen} />
      </WindowToolCtx.Provider>
    </DetachProvider>
  );
}

/** Janela de edição aberta no site: trava a rolagem da página (a janela rola por dentro). Destacada: não trava. */
/* Recarregamento automático (.jsx salvo no .htmlview): guarda onde o editor estava e restaura ao carregar. */
const RESUME_KEY = 'ed-resume';

/** Posição de uma tag: dentro da .window_edit, do #ed-root ou do body (índices dos filhos, de cima para baixo). */
function locate(el) {
  if (!el?.isConnected || el.ownerDocument !== document) return null;
  const rootSel = el.closest('.window_edit') ? '.window_edit' : el.closest('#ed-root') ? '#ed-root' : 'body';
  const top = document.querySelector(rootSel);
  const path = [];
  for (let n = el; n && n !== top; n = n.parentElement) {
    if (!n.parentElement) return null;
    path.unshift(Array.prototype.indexOf.call(n.parentElement.children, n));
  }
  return { root: rootSel, path, tag: el.localName };
}

function findLocated(loc) {
  if (!loc) return null;
  let n = document.querySelector(loc.root);
  for (const i of loc.path) n = n?.children[i];
  return n?.localName === loc.tag ? n : null;
}

/** Algum .site-block salvo mudou o Nome do bloco (<bloco>.blockName)? */
function blockNameChanged(before, after) {
  // Também quando o nome some (Topo da página com o nome apagado: o blockName deixa de existir)
  const had = (b) => b && typeof b === 'object' && 'blockName' in b;
  return Object.entries(after).some(([comp, data]) => Object.entries(data ?? {}).some(([id, block]) =>
    (had(block) || had(before?.[comp]?.[id]))
      && (before?.[comp]?.[id]?.blockName ?? '') !== (block?.blockName ?? '')));
}

/** Endereço da página depois do salvar, se o Topo da página (hero.blockName) dela foi salvo: "/cafe" ou o padrão. */
function pagePathAfter(saved, pageDefault) {
  // page = página nova do Gerenciamento de páginas (endereço padrão: boot.pageDefault)
  const page = ['about', 'services', 'contact', 'page'].find((c) => saved[c]?.hero);
  if (!page) return null;
  const name = String(saved[page].hero.blockName ?? '').replace(/^[#/]+/, '');
  return `/${name || pageDefault || page}`;
}

function saveResume(view, cssTarget, path = location.pathname) {
  const field = document.querySelector('.htmlview .ed-html-edit__field');
  const lock = document.querySelector('.cssview .ed-css-popup__lock');
  const data = {
    at: Date.now(),
    path,
    scrollY: window.scrollY,
    view,
    css: cssTarget ? {
      ...(cssLive.state?.() ?? {}), // .cssview: regra aberta, cursor, rolagem do campo, árvore
      loc: locate(cssLive.el ?? cssTarget.el),
      unlocked: lock?.getAttribute('aria-pressed') === 'false',
      file: field?.dataset.file ?? null,
      cursor: field?.selectionStart ?? null,
      scrollTop: field?.scrollTop ?? null,
      query: document.querySelector('.htmlview .ed-html-search__input')?.value ?? '',
    } : null,
  };
  try { sessionStorage.setItem(RESUME_KEY, JSON.stringify(data)); } catch { /* armazenamento indisponível */ }
}

/** Só vale para o recarregamento de agora (até 2 min, na mesma página); é apagado ao ler. */
function takeResume() {
  let data = null;
  try {
    data = JSON.parse(sessionStorage.getItem(RESUME_KEY) ?? 'null');
    sessionStorage.removeItem(RESUME_KEY);
  } catch { return null; }
  return data && Date.now() - data.at < 120000 && data.path === location.pathname ? data : null;
}

function ScrollLock({ on }) {
  const { detached } = useDetach();
  const lock = on && !detached;
  useEffect(() => {
    document.documentElement.classList.toggle('ed-scroll-lock', lock);
    return () => document.documentElement.classList.remove('ed-scroll-lock');
  }, [lock]);
  return null;
}

/**
 * Desfazer e Refazer do Inspector Classes (ícones ao lado da última classe; só no npm run dev local): voltam
 * ou refazem o último OK do popup de CSS, um de cada vez, sem perguntar. O histórico fica em disco
 * (storage/css-backups), então vale em outro dia. O Refazer só aparece quando há algo para refazer.
 * Antes de mexer no arquivo, o estado atual sempre vira cópia (dá para voltar mesmo com edições do VS Code).
 */
const fmtWhen = (at) => (at ? new Date(at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');
function CssHistoryButtons({ api, tick }) {
  const [info, setInfo] = useState(null);   // { count, last, redo, next }
  const [status, setStatus] = useState(null); // { kind: 'undo'|'redo', state: 'busy'|'done'|'error', text }
  useEffect(() => {
    let alive = true;
    api.cssHistory().then((d) => alive && setInfo(d)).catch(() => alive && setInfo(null));
    return () => { alive = false; };
  }, [api, tick]);
  const count = info?.count ?? 0;
  const redo = info?.redo ?? 0;
  const running = useRef(false);
  const run = async (kind) => {
    if (running.current) return; // um de cada vez: clique repetido não vira outra ação
    running.current = true;
    setStatus({ kind, state: 'busy' });
    try {
      const before = await manifestSnapshot();
      const res = await (kind === 'undo' ? api.cssUndo(true) : api.cssRedo(true));
      setInfo(res);
      // O arquivo mudou: troca o CSS da página quando o npm run dev recompilar, sem recarregar
      // (o Inspector, a janela de edição e o rascunho continuam abertos). Os botões ficam travados até lá.
      await reloadCss(before).catch(() => {});
      setStatus({ kind, state: 'done', text: kind === 'undo' ? 'Desfeito' : 'Refeito' });
    } catch (e) {
      setStatus({ kind, state: 'error', text: e.message });
    } finally {
      setTimeout(() => { running.current = false; }, 400); // duplo clique não dispara a próxima ação
    }
  };
  // Bolinha do Refazer: descarta o que foi desfeito (os arquivos ficam como estão agora)
  const discardRedo = async () => {
    if (running.current) return;
    running.current = true;
    try {
      setInfo(await api.cssRedoClear());
      setStatus(null);
    } catch (e) {
      setStatus({ kind: 'redo', state: 'error', text: e.message });
    } finally {
      setTimeout(() => { running.current = false; }, 400);
    }
  };
  useEffect(() => {
    if (!status || status.state === 'busy') return undefined;
    const t = setTimeout(() => setStatus(null), status.state === 'error' ? 6000 : 2500);
    return () => clearTimeout(t);
  }, [status]);
  const busy = status?.state === 'busy';
  const titleOf = (kind) => {
    if (status?.kind === kind && status.state === 'busy') return kind === 'undo' ? 'Desfazendo… (esperando o npm run dev recompilar)' : 'Refazendo… (esperando o npm run dev recompilar)';
    if (status?.kind === kind && status.state === 'done') return `${status.text}.`;
    if (kind === 'undo') {
      return count ? `Desfazer a última gravação de CSS (${count} no histórico): ${info.last.selector} — ${info.last.file} · ${fmtWhen(info.last.at)}` : 'Nada para desfazer';
    }
    return `Refazer (${redo}): ${info?.next?.selector ?? ''} — ${info?.next?.file ?? ''}`;
  };
  const cls = (kind) => `inspector_classes__undo${status?.kind === kind && status.state === 'done' ? ' is-done' : ''}${status?.kind === kind && status.state === 'error' ? ' is-error' : ''}`;
  return (
    <>
      {/* Desfazer fica no lugar enquanto houver Refazer: o Refazer nunca "anda" para baixo do cursor */}
      {(count > 0 || redo > 0 || status) && (
        <button type="button" className={cls('undo')} onClick={() => run('undo')} disabled={!count || busy} title={titleOf('undo')} aria-label={titleOf('undo')}>
          <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 14L4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
          {count > 0 && <span className="inspector_classes__undo-count">{count}</span>}
        </button>
      )}
      {(redo > 0 || status?.kind === 'redo') && (
        // Botão Refazer: refaz (mantém as mudanças). Bolinha: descarta o que estava para refazer.
        <span className="inspector_classes__slot">
          <button type="button" className={cls('redo')} onClick={() => run('redo')} disabled={!redo || busy} title={titleOf('redo')} aria-label={titleOf('redo')}>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 14l5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
            </svg>
          </button>
          {redo > 0 && (
            <button type="button" className="inspector_classes__undo-count inspector_classes__discard" onClick={discardRedo} disabled={busy}
              title={`Descartar o Refazer (${redo}): as mudanças desfeitas não voltam mais`} aria-label={`Descartar o Refazer (${redo})`}>
              {redo}
            </button>
          )}
        </span>
      )}
      {status?.state === 'error' && <span className="inspector_classes__error" role="alert">{status.text}</span>}
    </>
  );
}

/**
 * Commit do Inspector Classes (só no npm run dev local): popup com os arquivos alterados e o comentário
 * (obrigatório); faz git add -A + git commit e, com a caixa marcada, git push.
 */
function GitCommitButton({ api, onCommitted }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={`inspector_classes__commit${open ? ' is-open' : ''}`} onClick={() => setOpen((o) => !o)}
        title="Commit no git (com comentário)" aria-haspopup="dialog" aria-expanded={open}>
        Commit
      </button>
      {open && <GitCommitPopup api={api} onClose={() => setOpen(false)} onCommitted={onCommitted} />}
    </>
  );
}

function GitCommitPopup({ api, onClose, onCommitted }) {
  const [status, setStatus] = useState(null); // { branch, files, total } | { error }
  const [message, setMessage] = useState('');
  const [push, setPush] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null); // { ok, text, log }
  const fieldRef = useRef(null);
  useEffect(() => {
    let alive = true;
    api.gitStatus().then((d) => alive && setStatus(d)).catch((e) => alive && setStatus({ error: e.message }));
    fieldRef.current?.focus();
    return () => { alive = false; };
  }, [api]);
  const empty = status && !status.error && status.total === 0;
  const commit = async () => {
    if (!message.trim()) { setResult({ ok: false, text: 'Escreva o comentário do commit.' }); fieldRef.current?.focus(); return; }
    setBusy(true);
    setResult(null);
    try {
      const res = await api.gitCommit(message.trim(), push);
      setResult({ ok: true, text: res.message, log: res.log });
      setMessage('');
      onCommitted?.(); // o commit zera o Desfazer/Refazer: some até a próxima alteração
      api.gitStatus().then(setStatus).catch(() => {});
    } catch (e) {
      setResult({ ok: false, text: e.message, log: e.data?.log });
    } finally {
      setBusy(false);
    }
  };
  const onKeyDown = (e) => {
    e.stopPropagation(); // Esc, Ctrl+Z, Ctrl+C do editor não valem aqui dentro
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (!busy) commit(); }
  };
  return (
    <div className="ed-css-popup ed-git-popup" role="dialog" aria-label="Commit no git" onKeyDown={onKeyDown}>
      <div className="ed-css-popup__head" title="Arrastar janela" onPointerDown={startPopupDrag}>
        <strong className="ed-css-popup__title">Commit{status?.branch ? ` · ${status.branch}` : ''}</strong>
        <span className="ed-css-popup__hint">Ctrl+Enter faz o commit · Esc fecha</span>
      </div>
      {!status && <p className="ed-css-popup__msg">Lendo o git…</p>}
      {status?.error && <p className="ed-css-popup__msg is-error">{status.error}</p>}
      {status && !status.error && (
        empty
          ? <p className="ed-css-popup__msg">Sem alterações para enviar.</p>
          : (
            <ul className="ed-git-popup__files" aria-label="Arquivos alterados">
              {status.files.map((f) => <li key={f}>{f}</li>)}
              {status.total > status.files.length && <li>… e mais {status.total - status.files.length}</li>}
            </ul>
          )
      )}
      <label className="ed-git-popup__label" htmlFor="ed-git-message">Comentário (obrigatório): o que esta atualização muda</label>
      <textarea id="ed-git-message" ref={fieldRef} className="ed-css-popup__field" rows={3} value={message} required
        onChange={(e) => setMessage(e.target.value)} placeholder="Ex.: Banner: Down não empurra mais os textos do slider" />
      <label className="ed-git-popup__check">
        <input type="checkbox" checked={push} onChange={(e) => setPush(e.target.checked)} /> Enviar para o GitHub (git push)
      </label>
      {result && <p className={`ed-css-popup__msg is-${result.ok ? 'ok' : 'error'}`} role="alert">{result.text}</p>}
      {result?.log && <pre className="ed-git-popup__log">{result.log}</pre>}
      <div className="ed-css-popup__actions">
        <button type="button" className="ed-css-popup__btn" onClick={onClose} disabled={busy}>Fechar</button>
        <button type="button" className="ed-css-popup__btn ed-css-popup__btn--ok" onClick={commit} disabled={busy || !message.trim() || empty}>
          {busy ? 'Enviando…' : 'Commit'}
        </button>
      </div>
    </div>
  );
}

/**
 * Inspector Classes (.inspector_classes): canto inferior esquerdo. 3 classes em botões (pai › própria › filho);
 * clicar copia aquela classe; Ctrl+C copia a própria (cor variante). "Copiado!" por 1,5 s.
 */
function InspectorClasses({ node, undo = null }) {
  const chain = node.chain ?? [{ name: node.name, self: true }];
  const selfIndex = Math.max(0, chain.findIndex((c) => c.self));
  const [copied, setCopied] = useState(null); // índice do botão copiado
  const [commits, setCommits] = useState(0);  // cada commit recarrega o Desfazer/Refazer
  useEffect(() => {
    setCopied(node.copied ? selfIndex : null); // Ctrl+C: a própria; nova inspeção: nenhum
  }, [node]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (copied === null) return undefined;
    const t = setTimeout(() => setCopied(null), 1500);
    return () => clearTimeout(t);
  }, [copied, node]);
  return (
    <div className="inspector_classes" role="group" aria-label="Inspector Classes">
      {chain.map((c, i) => (
        <Fragment key={`${i}-${c.name}`}>
          {i > 0 && <span aria-hidden="true">›</span>}
          <button type="button" className={`inspector_classes__btn${c.self ? ' inspector_classes__btn--self' : ''}${copied === i ? ' is-copied' : ''}`}
            title={c.self ? `Classe do clique: clique ou Ctrl+C copia ${c.name}` : `${i < selfIndex ? 'Pai' : 'Filho'}: clique para copiar ${c.name}`}
            onClick={() => { copyText(c.name); setCopied(i); }}>
            {copied === i ? 'Copiado!' : c.name}
          </button>
        </Fragment>
      ))}
      {undo && <CssHistoryButtons api={undo.api} tick={`${undo.tick}-${commits}`} />}
      {undo && <GitCommitButton api={undo.api} onCommitted={() => setCommits((n) => n + 1)} />}
      <span className="sr-only" role="status">{copied !== null ? `Copiado: ${chain[copied]?.name}` : ''}</span>
    </div>
  );
}
