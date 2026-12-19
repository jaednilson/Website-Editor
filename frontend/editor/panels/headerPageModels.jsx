import { ControlTitle, HeaderToggleWrap } from '../ui/ControlTitle.jsx';
import { useId } from 'react';

export function headerPageModels(header, pagePath) {
  const path = (pagePath || '/').replace(/\/+$/, '') || '/';
  const pages = header.mobilePageModels ?? {};
  const local = pages[path] ?? {};
  const home = pages['/'] ?? {};
  const custom = path === '/' || (local.custom ?? Boolean(local.bar || local.nav));
  const active = custom && path !== '/' ? local : {};
  return {
    path, custom, pages, local,
    model: active.model ?? header.model,
    layout: active.layout ?? header.layout,
    bar: active.bar ?? home.bar ?? header.mobileModel,
    nav: active.nav ?? home.nav ?? header.mobileModel,
  };
}

export function updatePageModels(page, update, changes) {
  update('mobilePageModels', { ...page.pages, [page.path]: { ...page.local, ...changes } });
}

export function CustomHeaderToggle({ page, update }) {
  const id = useId();
  if (page.path === '/') return null;
  return (
    <div className="edweb_toggle_switch edweb-control">
      <ControlTitle><div className="edweb_rotulo">Modelos desta página</div></ControlTitle>
      <HeaderToggleWrap>
        <input className="edweb_input_switch" id={id} type="checkbox" role="switch" checked={page.custom}
          onChange={(e) => updatePageModels(page, update, { custom: e.target.checked })} />
        <label className="edweb_label" htmlFor={id}>Header personalizado</label>
      </HeaderToggleWrap>
    </div>
  );
}
