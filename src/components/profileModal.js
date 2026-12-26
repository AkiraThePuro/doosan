// ============================================================================
// MODAL DE PERFIL DO OPERADOR (FOTO, INFORMAÇÕES E TAGS DA LIDERANÇA)
// [LÓGICA]: Permite ao próprio operador alterar foto e informações pessoais.
// Tags corporativas são somente leitura aqui (gerenciadas pela Liderança).
// ============================================================================

import { escapeHtml } from '../utils/helpers.js';
import { iconSvg } from './icons.js';

// [LÓGICA]: Comprime a foto selecionada para 180x180 JPEG leve (~12-20KB) no Canvas
function compressPhotoToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 180;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => reject(new Error('Imagem inválida.'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Falha ao ler imagem.'));
    reader.readAsDataURL(file);
  });
}

export function openProfileModal(modalRoot, state, handlers) {
  const session = state.operator;
  if (!session) return;

  const existing = (state.operators || []).find((o) => o.matricula === session.matricula) || {
    matricula: session.matricula,
    name: session.name || '',
    shift: '1º Turno',
    sector: 'Usinagem CNC — Doosan',
    bio: '',
    photoDataUrl: '',
    tags: []
  };

  let photoDataUrl = existing.photoDataUrl || '';
  const previousFocus = document.activeElement;
  let closing = false;

  function close() {
    if (closing) return;
    closing = true;
    document.removeEventListener('keydown', onKeyDown);
    const backdrop = modalRoot.querySelector('.modal-backdrop');
    const cleanup = () => {
      modalRoot.innerHTML = '';
      document.body.style.overflow = '';
      if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    };
    if (backdrop) {
      backdrop.classList.add('modal-backdrop--closing');
      setTimeout(cleanup, 180);
    } else {
      cleanup();
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  }

  const tags = existing.tags || [];
  const initials = (existing.name || 'OP').slice(0, 2).toUpperCase();

  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-action="backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
        <div class="modal-header">
          <h2 id="profile-modal-title" class="modal-title">
            ${iconSvg('user')}
            <span>Perfil do Operador</span>
          </h2>
          <button type="button" class="btn btn--ghost btn--sm" data-action="close" aria-label="Fechar">
            ${iconSvg('close')}
          </button>
        </div>

        <div class="modal-body">
          <div class="profile-photo-box">
            <div id="profile-photo-preview">
              ${
                photoDataUrl
                  ? `<img src="${escapeHtml(photoDataUrl)}" alt="Foto do operador" class="op-avatar-img op-avatar-img--lg" />`
                  : `<div class="op-avatar-fallback op-avatar-fallback--lg">${escapeHtml(initials)}</div>`
              }
            </div>
            <div class="profile-photo-actions">
              <div class="turret-code">Matrícula ${escapeHtml(existing.matricula)}</div>
              <label class="btn btn--secondary btn--sm">
                <span>Alterar Foto</span>
                <input type="file" id="profile-photo-input" accept="image/*" class="sr-only" />
              </label>
            </div>
          </div>

          <div class="panel-card panel-card--compact" style="margin-bottom:14px;">
            <div class="panel-card__title panel-card__title--sm">Tags Corporativas (Definidas pela Liderança)</div>
            <div class="tag-row">
              ${
                tags.length > 0
                  ? tags.map((t) => `<span class="badge badge--leader">${escapeHtml(t)}</span>`).join('')
                  : '<span class="form-hint" style="margin:0;">Nenhuma tag atribuída ainda pelos líderes.</span>'
              }
            </div>
          </div>

          <form id="profile-form">
            <div class="form-group">
              <label class="form-label" for="prof-name">Nome Completo *</label>
              <input type="text" id="prof-name" name="name" required maxlength="80" value="${escapeHtml(existing.name || '')}" />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="prof-shift">Turno</label>
                <select id="prof-shift" name="shift">
                  ${['1º Turno', '2º Turno', '3º Turno', 'Comercial']
                    .map(
                      (s) =>
                        `<option value="${s}" ${(existing.shift || '1º Turno') === s ? 'selected' : ''}>${s}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" for="prof-sector">Setor / Célula</label>
                <input type="text" id="prof-sector" name="sector" maxlength="80" value="${escapeHtml(existing.sector || 'Usinagem CNC — Doosan')}" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="prof-bio">Informações Adicionais (Ramal / Especialidade)</label>
              <textarea id="prof-bio" name="bio" maxlength="200" placeholder="Ex: Ramal 4120 — Experiência em alumínio e inox">${escapeHtml(existing.bio || '')}</textarea>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button type="submit" form="profile-form" class="btn btn--primary btn--block">
            Salvar Meu Perfil
          </button>
          <button type="button" class="btn btn--danger btn--flex" data-action="switch-operator">
            Trocar Matrícula
          </button>
          <button type="button" class="btn btn--secondary btn--flex" data-action="close">
            Fechar
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', onKeyDown);

  modalRoot.querySelector('[data-action="backdrop"]')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) close();
  });
  modalRoot.querySelectorAll('[data-action="close"]').forEach((btn) => {
    btn.addEventListener('click', close);
  });

  modalRoot.querySelector('#profile-photo-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      photoDataUrl = await compressPhotoToDataUrl(file);
      const prev = modalRoot.querySelector('#profile-photo-preview');
      if (prev) {
        prev.innerHTML = `<img src="${photoDataUrl}" alt="Foto do operador" class="op-avatar-img op-avatar-img--lg" />`;
      }
    } catch {
      // Ignora imagem inválida
    }
  });

  modalRoot.querySelector('#profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const ok = await handlers.onSaveOperatorProfile({
      ...existing,
      matricula: existing.matricula,
      name: String(fd.get('name') || '').trim(),
      shift: String(fd.get('shift') || '1º Turno').trim(),
      sector: String(fd.get('sector') || '').trim(),
      bio: String(fd.get('bio') || '').trim(),
      photoDataUrl,
      tags: existing.tags || [], // [CUIDADO]: Operador não altera próprias tags!
      updatedAt: new Date().toISOString()
    });
    if (ok) close();
  });

  modalRoot.querySelector('[data-action="switch-operator"]')?.addEventListener('click', () => {
    close();
    setTimeout(() => handlers.onOperatorLogout(), 200);
  });
}
