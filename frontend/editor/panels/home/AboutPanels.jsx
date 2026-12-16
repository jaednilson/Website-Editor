/** Painéis específicos do bloco 3 — Sobre a empresa. */
import { Button, Field, IconButton, Segmented, TextField } from '../../ui/index.js';

/** Sobre › Estilo › Layout: lado da imagem. */
export function AboutLayoutPanel({ draft, update }) {
  return (
    <Field label="Lado da imagem (desktop)" hint="No celular a imagem fica abaixo do texto.">
      {() => (
        <Segmented label="Lado da imagem" value={draft.about.imageSide} onChange={(v) => update('about.imageSide', v)}
          options={[{ value: 'left', label: 'Esquerda' }, { value: 'right', label: 'Direita' }]} />
      )}
    </Field>
  );
}

/** Números › Lista: até 4 destaques (valor + descrição). */
export function AboutStatsPanel({ draft, update, errors, limits }) {
  const stats = draft.about.stats;
  const setStats = (next) => update('about.stats', next);
  const move = (i, dir) => {
    const next = stats.slice();
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setStats(next);
  };
  return (
    <>
      <p className="ed-field__hint">Números curtos chamam atenção: anos de experiência, obras entregues, garantias…</p>
      {errors['about.stats'] && <p className="ed-field__error">{errors['about.stats']}</p>}
      <ol className="ed-list">
        {stats.map((st, i) => (
          <li className="ed-list__item" key={i}>
            <div className="ed-list__fields">
              <TextField label={`Número ${i + 1}`} placeholder="15+" value={st.value} maxLength={limits.statValueMax}
                error={errors[`about.stats.${i}`]} onChange={(v) => update(`about.stats.${i}.value`, v)} />
              <TextField label="Descrição" placeholder="Years of experience" value={st.label} maxLength={limits.statLabelMax}
                onChange={(v) => update(`about.stats.${i}.label`, v)} />
            </div>
            <div className="ed-list__actions">
              <IconButton icon="up" label="Mover para cima" disabled={i === 0} onClick={() => move(i, -1)} />
              <IconButton icon="down" label="Mover para baixo" disabled={i === stats.length - 1} onClick={() => move(i, 1)} />
              <IconButton icon="trash" label="Remover" variant="danger" disabled={stats.length <= 1}
                onClick={() => setStats(stats.filter((_, j) => j !== i))} />
            </div>
          </li>
        ))}
      </ol>
      <Button icon="plus" disabled={stats.length >= limits.statsMax}
        onClick={() => setStats([...stats, { value: '10+', label: 'New highlight' }])}>
        Adicionar número {stats.length >= limits.statsMax && `(máx. ${limits.statsMax})`}
      </Button>
    </>
  );
}


