import { useId, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { assessmentPassed, type KnowledgeQuestion } from './trainingKnowledge';

export function KnowledgeAssessment({ questions, onPass }: { questions: KnowledgeQuestion[]; onPass: () => void }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [responses, setResponses] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const question = questions[index];
  if (!question) return null;
  const correct = selected === question.answer;
  if (finished) return <section className="ou-assessment-result"><CheckCircle2 size={32}/><h3>Knowledge assessment passed</h3><p>{questions.length} of {questions.length} concepts verified.</p><p>Your learning record is saved on this device. This is not an external certification.</p></section>;
  function next() {
    if (!checked || !correct || selected === null) return;
    const nextResponses = [...responses, selected];
    setResponses(nextResponses);
    if (index === questions.length - 1) {
      if (assessmentPassed(questions, nextResponses)) { setFinished(true); onPass(); }
    } else { setIndex(index + 1); setSelected(null); setChecked(false); }
  }
  return <section className="ou-assessment" aria-label="Knowledge assessment">
    <div className="ou-assessment-meta"><BookOpen size={16}/><span>Knowledge check {index + 1} / {questions.length}</span></div>
    <fieldset><legend>{question.prompt}</legend><RadioGroup value={selected === null ? '' : String(selected)} onValueChange={v => { setSelected(Number(v)); setChecked(false); }} aria-label={question.prompt}>
      {question.choices.map((choice, i) => <label className="ou-choice" key={choice} htmlFor={`${id}-${index}-${i}`} data-selected={selected === i}><RadioGroupItem value={String(i)} id={`${id}-${index}-${i}`}/><span>{choice}</span></label>)}
    </RadioGroup></fieldset>
    {checked && <div className="ou-feedback" role="status"><strong>{correct ? 'Correct — here’s why.' : 'Not quite — review the reasoning.'}</strong><p>{question.explanation}</p></div>}
    <div className="ou-assessment-actions">{!checked ? <Button className="ou-cta" disabled={selected === null} onClick={() => setChecked(true)}>Check answer</Button> : correct ? <Button className="ou-cta" onClick={next}>{index === questions.length - 1 ? 'Finish assessment' : 'Continue'}<ArrowRight/></Button> : <Button variant="secondary" onClick={() => { setSelected(null); setChecked(false); }}>Try again<RotateCcw/></Button>}</div>
  </section>;
}