import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { KnowledgeAssessment } from '@/pages/KnowledgeAssessment';
import { assessmentPassed, workshopKnowledge } from '@/pages/trainingKnowledge';
import { workshops } from '@/pages/operatorWorkshops';
import { TrainingLab, labs } from '@/pages/TrainingLab';
afterEach(cleanup);
const questions=[{prompt:'Which setting meets the target?',choices:['Wrong','Correct'],answer:1,explanation:'The correct setting meets the target.'},{prompt:'Which action is verified?',choices:['Verified','Assumed'],answer:0,explanation:'Use verified evidence.'}];
describe('Training knowledge progression',()=>{
 it('rejects incomplete and incorrect assessments',()=>{
  expect(assessmentPassed(questions,[])).toBe(false);
  expect(assessmentPassed(questions,[1])).toBe(false);
  expect(assessmentPassed(questions,[1,1])).toBe(false);
  expect(assessmentPassed(questions,[1,0])).toBe(true);
 });
 it('recovers after an incorrect answer and continues through all questions',()=>{
  const pass=vi.fn();render(<KnowledgeAssessment questions={questions} onPass={pass}/>);
  fireEvent.click(screen.getByRole('radio',{name:'Wrong'}));fireEvent.click(screen.getByRole('button',{name:'Check answer'}));
  expect(pass).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('button',{name:'Try again'}));
  fireEvent.click(screen.getByRole('radio',{name:'Correct'}));fireEvent.click(screen.getByRole('button',{name:'Check answer'}));
  fireEvent.click(screen.getByRole('button',{name:'Continue'}));
  expect(pass).not.toHaveBeenCalled();fireEvent.click(screen.getByRole('radio',{name:'Verified'}));
  fireEvent.click(screen.getByRole('button',{name:'Check answer'}));fireEvent.click(screen.getByRole('button',{name:'Finish assessment'}));
  expect(pass).toHaveBeenCalledTimes(1);
 });
 it('covers every workshop chapter with a distinct knowledge check',()=>{
  for(const w of workshops){
   const sections=workshopKnowledge[w.id];expect(sections).toHaveLength(w.chapters.length);
   expect(new Set(sections.map(s=>s.checkpoint.prompt)).size).toBe(w.chapters.length);
   expect(assessmentPassed(sections.map(s=>s.checkpoint),sections.map(s=>s.checkpoint.answer))).toBe(true);
  }
 });
 it.each(labs.map((_,i)=>i))('allows practice %d to signal completion and reject an invalid target',index=>{
  const ready=vi.fn();render(<TrainingLab index={index} onReady={ready}/>);
  const lab=labs[index];const value=Array.from({length:lab.max-lab.min+1},(_,i)=>i+lab.min).find(lab.pass);
  expect(value).toBeDefined();fireEvent.change(screen.getByRole('slider'),{target:{value}});
  fireEvent.click(screen.getByRole('button',{name:'Check this setting'}));expect(ready).toHaveBeenLastCalledWith(true);
  const invalid=Array.from({length:lab.max-lab.min+1},(_,i)=>i+lab.min).find(n=>!lab.pass(n));
  fireEvent.change(screen.getByRole('slider'),{target:{value:invalid}});expect(ready).toHaveBeenLastCalledWith(false);
 });
});
