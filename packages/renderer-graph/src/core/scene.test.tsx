// @vitest-environment jsdom
import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { scene } from '@htw/simulation-engine/models/caching';
import { Inline, SceneView } from './scene';

it('renders only the three inline forms and leaves untrusted markup inert', () => {
  const { container, unmount } = render(<Inline text={'<b>A</b><em>B</em><span class="term">C</span><img onerror="x"><script>x</script>'} />);
  expect(container.querySelectorAll('strong, em, dfn')).toHaveLength(3);
  expect(container.querySelector('img, script')).toBeNull();
  expect(container.textContent).toContain('<script>');
  unmount();
});

it.each([true, false])('respects reduced motion = %s while keeping route arrows', reduced => {
  vi.stubGlobal('matchMedia', () => ({ matches: reduced, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
  try {
    const { container, unmount, getByRole } = render(<SceneView scene={scene} locale="en" stepId="direct"
      parameters={{}} onParametersChange={() => {}} />);
    expect(container.querySelector('animateMotion') !== null).toBe(!reduced);
    if (!reduced) {
      fireEvent.click(getByRole('button', { name: 'Stop flow motion' }));
      fireEvent.click(getByRole('button', { name: 'Next step' }));
      expect(container.querySelector('animateMotion')).toBeNull();
      fireEvent.click(getByRole('button', { name: 'Animate flows' }));
      expect(container.querySelector('animateMotion')).toBeTruthy();
    }
    expect(container.querySelector('path[transform]')).toBeTruthy();
    unmount();
  } finally {
    vi.unstubAllGlobals();
  }
});
