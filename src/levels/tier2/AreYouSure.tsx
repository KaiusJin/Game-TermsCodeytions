import { useRef, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import type { LevelProps } from '../../game/types';
import { Agree, Row, Stage } from '../shared/controls';
import s from './AreYouSure.module.css';

const sureQuestions = ['Are you sure you want to agree?', 'Really sure?', 'Legally, morally and emotionally sure?', 'Do you want to cancel your agreement?'];

export function AreYouSure({ onSolved, onFailed }: LevelProps) {
  const [step, setStep] = useState(-1);
  const current = useRef(-1);
  const goTo = (next: number) => { current.current = next; setStep(next); };
  // The previous question's dialog is still on screen while it fades out; its buttons must not count.
  function answer(forStep: number, yes: boolean) {
    if (forStep !== current.current) return;
    const last = forStep === sureQuestions.length - 1;
    if (last) { if (yes) onFailed(); else onSolved(); return; }
    if (!yes) { onFailed(); return; }
    goTo(forStep + 1);
  }
  const yes = <button key="yes" type="button" className="button primary" onClick={() => answer(step, true)}>Yes</button>;
  const no = <button key="no" type="button" className="button secondary" onClick={() => answer(step, false)}>No</button>;
  return (
    <Stage className={s.sureStage}>
      <Row><Agree onClick={() => goTo(0)} disabled={step >= 0} /></Row>
      {/* The next question appears at once; the previous one fades out underneath and no longer counts. */}
      <AnimatePresence>
        {step >= 0 && (
          <m.div key={step} className={s.modal} role="alertdialog" aria-label={sureQuestions[step]} initial={{ scale: .7, opacity: 0, rotate: step % 2 ? 2 : -2 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .9, opacity: 0 }} transition={{ duration: .18 }}>
            <span className={s.modalBar}>confirm ({step + 1}/{sureQuestions.length})</span>
            <p>{sureQuestions[step]}</p>
            <div className={s.modalButtons}>{step % 2 === 0 ? [yes, no] : [no, yes]}</div>
          </m.div>
        )}
      </AnimatePresence>
    </Stage>
  );
}
