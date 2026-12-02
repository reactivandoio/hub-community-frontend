import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BOTTOM_SLOT_BODY_CLASS, BottomSlotPortal, BottomSlotTarget } from '@/components/bottom-slot';

describe('BottomSlot', () => {
  it('leva o conteúdo para o slot da navegação inferior e reserva espaço no fim da página', () => {
    const { unmount } = render(
      <>
        <BottomSlotTarget />
        <main>
          <BottomSlotPortal>
            <p>barra</p>
          </BottomSlotPortal>
        </main>
      </>,
    );
    const slot = document.getElementById('bottom-slot')!;
    expect(slot).toContainElement(screen.getByText('barra'));
    expect(document.querySelector('main')).not.toContainElement(screen.getByText('barra'));
    expect(document.body).toHaveClass(BOTTOM_SLOT_BODY_CLASS);
    unmount();
    expect(document.body).not.toHaveClass(BOTTOM_SLOT_BODY_CLASS);
  });

  it('com dois portais, o espaço só sai quando o último desmonta', () => {
    const { rerender, unmount } = render(
      <>
        <BottomSlotTarget />
        <BottomSlotPortal>
          <p>a</p>
        </BottomSlotPortal>
        <BottomSlotPortal>
          <p>b</p>
        </BottomSlotPortal>
      </>,
    );
    expect(document.body).toHaveClass(BOTTOM_SLOT_BODY_CLASS);
    rerender(
      <>
        <BottomSlotTarget />
        <BottomSlotPortal>
          <p>a</p>
        </BottomSlotPortal>
      </>,
    );
    expect(document.body).toHaveClass(BOTTOM_SLOT_BODY_CLASS);
    unmount();
    expect(document.body).not.toHaveClass(BOTTOM_SLOT_BODY_CLASS);
  });

  it('não renderiza nada sem o slot (ex.: no admin, sem a navegação pública)', () => {
    render(
      <BottomSlotPortal>
        <p>barra</p>
      </BottomSlotPortal>,
    );
    expect(screen.queryByText('barra')).toBeNull();
    expect(document.body).not.toHaveClass(BOTTOM_SLOT_BODY_CLASS);
  });
});
