'use client';

import { useEffect, useState } from 'react';
import {
  createPracticeModel, type LessonViewProps, type PracticeScenario, type ChoiceScenario,
} from '@htw/simulation-engine';
import { Inline, SceneView } from './scene';

type Props = LessonViewProps & { scenario: PracticeScenario };
type Model = ReturnType<typeof createPracticeModel>;
type Locale = Props['locale'];
type Question = Model['state']['questions'][number];
const button = 'min-h-11 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2 hover:bg-[var(--tint)]';
const primary = 'min-h-11 rounded-lg bg-[var(--accent)] px-4 text-[var(--on-accent)]';
const tones = {
  good: { vi: 'Tốt', en: 'Good' }, bad: { vi: 'Bất lợi', en: 'Poor' },
  warn: { vi: 'Lưu ý', en: 'Caution' }, none: { vi: '', en: '' },
};
const verdicts = {
  best: { vi: 'Phù hợp nhất', en: 'Best fit' }, ok: { vi: 'Tạm ổn', en: 'Workable' },
  bad: { vi: 'Chưa phù hợp', en: 'Poor fit' },
};
type Controls = { locale: Locale; model: Model; refresh: () => void };

function Decision({ scenario, locale, model, refresh, state }: Controls & { scenario: ChoiceScenario; state: Model['state'] }) {
  const { option, frame, revealed } = state;
  const vi = locale === 'vi';
  function choose(id: string) { model.choose(id); refresh(); }
  const targets = scenario.kind === 'spot' && !option
    ? new Map(scenario.options.map(o => [o.id, () => choose(o.id)])) : undefined;
  return <>
    <h3 className="font-semibold">{scenario.ask[locale]}</h3>
    <div className="grid gap-2 sm:grid-cols-2">
      {scenario.options.map(o => <button key={o.id} type="button" aria-pressed={option?.id === o.id}
        className={option?.id === o.id ? primary : button} onClick={() => choose(o.id)}>
        {o.text[locale]}
      </button>)}
    </div>
    {frame && <SceneView frameOnly scene={frame.scene} locale={locale} targets={targets} />}
    <div aria-live="polite" aria-atomic="true" className="space-y-3">
      <dl className="grid gap-2 sm:grid-cols-2">
        {scenario.gauges.map(g => {
          const gauge = frame!.values[g.id]!;
          return <div key={g.id} className="rounded-lg bg-[var(--tint)] p-3">
            <dt>{g.label[locale]}</dt>
            <dd key={option?.id ?? 'start'} className="motion-safe:animate-[pulse_0.6s_ease-in-out_1]">
              {option && <>{scenario.start.values[g.id]!.value[locale]} → </>}
              <strong>{gauge.value[locale]}</strong> {tones[gauge.tone][locale]}
            </dd>
          </div>;
        })}
      </dl>
      {option && <aside className="border-l-4 border-[var(--accent)] pl-3">
        <strong>{revealed && (vi ? 'Gợi ý · ' : 'Solution · ')}{verdicts[option.verdict][locale]}</strong>
        <p>{option.explanation[locale]}</p>
        <p>{scenario.takeaway[locale]}</p>
      </aside>}
    </div>
    <div className="flex flex-wrap gap-2">
      {option && <button type="button" className={button} onClick={() => { model.retry(); refresh(); }}>
        {vi ? 'Thử lại' : 'Try again'}
      </button>}
      {option?.verdict !== 'best' && <button type="button" className={button}
        onClick={() => { model.reveal(); refresh(); }}>{vi ? 'Xem đáp án' : 'Reveal answer'}</button>}
    </div>
  </>;
}

function Estimate({ q, locale, model, refresh }: Controls & { q: Question }) {
  const vi = locale === 'vi';
  const [input, setInput] = useState('');
  const [invalid, setInvalid] = useState(false);
  const done = q.revealed || q.correct === true;
  return <form className="space-y-2 rounded-xl border border-[var(--line)] p-3" onSubmit={event => {
    event.preventDefault();
    if (done) return;
    const raw = input.trim().replace(',', '.');
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(Number(raw))) {
      setInvalid(true);
      return;
    }
    model.check(q.id, Number(raw));
    refresh();
  }}>
    <label className="block">
      <Inline text={q.prompt[locale]} />
      <span className="mt-2 flex flex-wrap items-center gap-2">
        <input inputMode="decimal" value={input} readOnly={done} aria-invalid={invalid}
          className="min-h-11 w-36 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2"
          onChange={event => {
            setInput(event.target.value);
            setInvalid(false);
            if (q.submitted !== null) { model.retry(q.id); refresh(); }
          }} />
        {q.unit[locale]}
      </span>
    </label>
    <div className="flex flex-wrap gap-2">
      {!done && <button className={primary} type="submit">{vi ? 'Kiểm tra' : 'Check'}</button>}
      {!done && <button className={button} type="button" onClick={() => {
        setInvalid(false); model.reveal(q.id); refresh();
      }}>{vi ? 'Xem lời giải' : 'Show solution'}</button>}
      {done && <button className={button} type="button" onClick={() => {
        model.retry(q.id); setInput(''); refresh();
      }}>{vi ? 'Thử lại' : 'Try again'}</button>}
    </div>
    <div role="status">
      {invalid && (vi ? 'Nhập một số, không phân nhóm hàng nghìn.' : 'Enter a number without thousands separators.')}
      {q.correct === true && (vi ? 'Trong dung sai. ' : 'Within tolerance. ')}
      {q.correct === false && (q.submitted! < q.answer
        ? (vi ? 'Ước tính quá thấp. ' : 'Too low. ') : (vi ? 'Ước tính quá cao. ' : 'Too high. '))}
      {done && <>
        <strong>≈ {q.answer.toLocaleString(locale, { maximumSignificantDigits: 6 })} {q.unit[locale]}</strong>
        <ol className="list-decimal pl-6">{q.working.map((line, i) => <li key={i}>{line[locale]}</li>)}</ol>
      </>}
    </div>
  </form>;
}

function Session({ scenario, locale, parameters }: Props) {
  const [model] = useState(() => createPracticeModel(scenario));
  const [state, setState] = useState(() => model.state);
  useEffect(() => { model.setParameters(parameters); }, [model, parameters]);
  const controls = { locale, model, refresh: () => setState(model.state) };
  return <section className="space-y-3 text-[var(--ink)]">
    <p><Inline text={scenario.brief[locale]} /></p>
    {scenario.kind === 'drill' ? <>
      {state.questions.map(q => <Estimate key={state.seed + ':' + q.id} q={q} {...controls} />)}
      <p>{scenario.takeaway[locale]}</p>
      {typeof scenario.questions === 'function' && <button type="button" className={button}
        onClick={() => { model.nextRound(); controls.refresh(); }}>
        {locale === 'vi' ? 'Tạo lượt mới' : 'New round'}
      </button>}
    </> : <Decision scenario={scenario} state={state} {...controls} />}
  </section>;
}

export function PracticeView(props: Props) {
  return <Session key={props.scenario.id} {...props} />;
}

export function makePracticeView(scenario: PracticeScenario) {
  return function LessonPractice(props: LessonViewProps) {
    return <PracticeView {...props} scenario={scenario} />;
  };
}
