import { expect, it } from 'vitest';
import lesson from '../../../../../content/security/sessions-cookies/lesson.json';
import { createModel, scene } from './index';

it('matches the shell and supports bounds, reset and direct jumps', () => {
  expect(scene.steps.map(s => s.id)).toEqual(lesson.steps);
  const model = createModel();
  for (const bad of [-1, 0.5, NaN, lesson.steps.length]) expect(() => model.stepTo(bad)).toThrow();
  model.stepTo(lesson.steps.length - 1);
  const last = model.snapshot();
  model.reset();
  expect(model.state.step.id).toBe('login');
  model.restore(last);
  expect(model.state.step.id).toBe('recap');
});

it('distinguishes script access, device compromise and cross-site restrictions', () => {
  const model = createModel();
  model.stepTo(4);
  const flags = model.state.step.metrics.cookieFlags;
  expect(flags).toEqual({ vi: 'Secure, HttpOnly', en: 'Secure, HttpOnly' });
  model.stepTo(5);
  expect(model.state.step.metrics).toMatchObject({ cookieFlags: flags, actsAsAlice: { en: 'Yes' } });
  model.stepTo(8);
  expect(model.state.step.flows.at(-1)?.caption.en).toBe('Cookie withheld');
  expect(model.state.step.metrics.actsAsAlice).toMatchObject({ en: 'No' });
});
