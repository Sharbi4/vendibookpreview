import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, MessageCircleQuestion } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SaleCard } from '@/components/listing-detail/sale/SaleCard';

interface ListingQuestion {
  id: string;
  asker_name: string;
  question: string;
  answer: string | null;
  answered_at: string | null;
  answer_hidden: boolean;
  status: string;
  created_at: string;
}

interface ListingQuestionsProps {
  listingId: string;
  isOwner: boolean;
  /** "seller" on sale listings, "host" on rentals. */
  ownerLabel: 'seller' | 'host';
}

const PUBLIC_RULE = "Phone numbers, email addresses and links can't be posted here.";
const COLLAPSED_COUNT = 4;
const day = (iso: string) => new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const notify = (questionId: string, event: 'asked' | 'answered') =>
  void supabase.functions.invoke('listing-question-notify', { body: { question_id: questionId, event } }).catch(() => undefined);

/** Public questions and answers shown on a listing (owner 2026-12-21). */
export function ListingQuestions({ listingId, isOwner, ownerLabel }: ListingQuestionsProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: isAdmin = false } = useQuery({
    queryKey: ['listing-question-moderator', user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('is_admin', { user_id: user!.id });
      if (error) throw error;
      return data === true;
    },
  });
  const canModerate = !!user && (isOwner || isAdmin);
  const sectionRef = useRef<HTMLDivElement>(null);
  const queryKey = ['listing-questions', listingId, user?.id ?? null];
  const [question, setQuestion] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [posted, setPosted] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);

  const { data: questions = [], isLoading, isError, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('listing_questions')
        .select('id, asker_name, question, answer, answered_at, answer_hidden, status, created_at')
        .eq('listing_id', listingId)
        .order('created_at', { ascending: false })
        .order('id')
        .limit(100);
      if (error) throw error;
      return (data ?? []) as ListingQuestion[];
    },
  });

  // Emails and notifications link to #questions; scroll once the section has loaded.
  useEffect(() => {
    if (!isLoading && window.location.hash === '#questions') sectionRef.current?.scrollIntoView({ block: 'start' });
  }, [isLoading]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ['listing-questions', listingId] });

  const askMutation = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('ask_listing_question', {
        p_listing_id: listingId,
        p_question: question,
        p_name: user ? null : name,
        p_email: user ? null : email,
      });
      if (error) throw new Error(error.message);
      return data as string;
    },
    onSuccess: (id) => {
      notify(id, 'asked');
      setQuestion('');
      setPosted(true);
      refresh();
    },
  });

  const answerMutation = useMutation({
    mutationFn: async ({ id, answer }: { id: string; answer: string }) => {
      const { error } = await supabase.rpc('answer_listing_question', { p_question_id: id, p_answer: answer });
      if (error) throw new Error(error.message);
      return id;
    },
    onSuccess: (id) => {
      notify(id, 'answered');
      setEditing(null);
      setDrafts((d) => ({ ...d, [id]: '' }));
      refresh();
    },
  });

  const hideMutation = useMutation({
    mutationFn: async ({ id, hidden }: { id: string; hidden: boolean }) => {
      const { error } = await supabase.rpc('set_listing_question_hidden', { p_question_id: id, p_hidden: hidden });
      if (error) throw new Error(error.message);
    },
    onSuccess: refresh,
  });

  const answerHideMutation = useMutation({
    mutationFn: async ({ id, hidden }: { id: string; hidden: boolean }) => {
      const { error } = await supabase.rpc('set_listing_answer_hidden', { p_question_id: id, p_hidden: hidden });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => { setEditing(null); refresh(); },
  });

  const submitQuestion = (event: FormEvent) => {
    event.preventDefault();
    setPosted(false);
    askMutation.mutate();
  };

  const available = canModerate ? questions : questions.filter((q) => q.status === 'visible');
  const shown = showAll ? available : available.slice(0, COLLAPSED_COUNT);

  return (
    <div id="questions" ref={sectionRef} className="scroll-mt-24">
    <SaleCard padding="lg" className="space-y-4">
      <div className="space-y-1">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <MessageCircleQuestion className="h-5 w-5 text-primary" aria-hidden="true" />
          Questions &amp; answers
          {available.length > 0 && <span className="text-sm font-normal text-muted-foreground">({available.length})</span>}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isOwner
            ? `Shoppers' questions and your answers are shown here for everyone. ${PUBLIC_RULE}`
            : `Ask the ${ownerLabel} anything about this listing. Questions and answers are public.`}
        </p>
      </div>

      {isLoading && <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-label="Loading questions" />}
      {isError && (
        <p className="text-sm text-muted-foreground" role="alert">
          Questions couldn't be loaded.{' '}
          <button type="button" className="underline" onClick={() => refetch()}>Try again</button>
        </p>
      )}
      {!isLoading && !isError && available.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {isOwner ? 'No questions yet.' : 'No questions yet. Be the first to ask.'}
        </p>
      )}

      {shown.length > 0 && (
        <ul className="space-y-4">
          {shown.map((q) => {
            const answering = isOwner && !q.answer_hidden && q.status === 'visible' && (!q.answer || editing === q.id);
            const draft = drafts[q.id] ?? '';
            const failed = answerMutation.isError && answerMutation.variables?.id === q.id;
            return (
              <li key={q.id} className="rounded-2xl ring-hairline p-4 space-y-2" data-testid="listing-question">
                <div>
                  <p className="text-sm font-medium text-foreground break-words"><span className="text-primary">Q:</span> {q.question}</p>
                  <p className="text-xs text-muted-foreground">
                    {q.asker_name} · {day(q.created_at)}
                    {q.status === 'hidden' && ' · Hidden from public view'}
                  </p>
                </div>
                {q.answer_hidden ? (
                  <p className="text-xs text-muted-foreground">Answer hidden from public view.</p>
                ) : q.answer && editing !== q.id ? (
                  <div className="border-l-2 border-primary/50 pl-3">
                    <p className="text-sm text-foreground whitespace-pre-line break-words"><span className="font-medium">A:</span> {q.answer}</p>
                    <p className="text-xs text-muted-foreground">
                      Answered by the {ownerLabel}{q.answered_at ? ` · ${day(q.answered_at)}` : ''}
                    </p>
                  </div>
                ) : !isOwner ? (
                  <p className="text-xs text-muted-foreground">Waiting for the {ownerLabel}'s answer.</p>
                ) : null}

                {answering && (
                  <form
                    className="space-y-2"
                    onSubmit={(event) => { event.preventDefault(); answerMutation.mutate({ id: q.id, answer: draft }); }}
                  >
                    <Label htmlFor={`answer-${q.id}`} className="sr-only">Your public answer</Label>
                    <Textarea
                      id={`answer-${q.id}`}
                      value={draft}
                      onChange={(event) => setDrafts((d) => ({ ...d, [q.id]: event.target.value }))}
                      placeholder="Write a public answer"
                      maxLength={1000}
                      rows={3}
                      className="text-base"
                    />
                    {failed && <p className="text-sm text-destructive" role="alert">{answerMutation.error.message}</p>}
                    <div className="flex flex-wrap gap-2">
                      <Button type="submit" size="sm" disabled={draft.trim().length < 2 || answerMutation.isPending}>
                        {answerMutation.isPending && answerMutation.variables?.id === q.id ? 'Posting…' : 'Post answer'}
                      </Button>
                      {editing === q.id && (
                        <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                      )}
                    </div>
                  </form>
                )}

                {canModerate && (
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    {isOwner && q.answer && editing !== q.id && q.status === 'visible' && (
                      <button
                        type="button"
                        className="underline hover:text-foreground"
                        onClick={() => { setDrafts((d) => ({ ...d, [q.id]: q.answer ?? '' })); setEditing(q.id); }}
                      >
                        Edit answer
                      </button>
                    )}
                    <button
                      type="button"
                      className="underline hover:text-foreground"
                      disabled={hideMutation.isPending}
                      onClick={() => hideMutation.mutate({ id: q.id, hidden: q.status === 'visible' })}
                    >
                      {q.status === 'visible' ? 'Hide question' : 'Restore question'}
                    </button>
                    {(q.answer || q.answer_hidden) && (
                      <button type="button" className="underline hover:text-foreground"
                        disabled={answerHideMutation.isPending || answerMutation.isPending}
                        onClick={() => answerHideMutation.mutate({ id: q.id, hidden: !q.answer_hidden })}>
                        {q.answer_hidden ? 'Restore answer' : 'Hide answer'}
                      </button>
                    )}
                    {hideMutation.isError && hideMutation.variables?.id === q.id && <p role="alert" className="text-destructive">{hideMutation.error.message}</p>}
                    {answerHideMutation.isError && answerHideMutation.variables?.id === q.id && <p role="alert" className="text-destructive">{answerHideMutation.error.message}</p>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {available.length > COLLAPSED_COUNT && (
        <Button type="button" variant="outline" size="sm" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Show fewer questions' : `Show all ${available.length} questions`}
        </Button>
      )}

      {!isOwner && (
        <form className="space-y-3 border-t border-border pt-4" onSubmit={submitQuestion}>
          <div className="space-y-1.5">
            <Label htmlFor="listing-question">Ask a public question</Label>
            <Textarea
              id="listing-question"
              value={question}
              onChange={(event) => { setQuestion(event.target.value); setPosted(false); }}
              placeholder="For example: Does the generator come with it?"
              maxLength={500}
              rows={3}
              required
              className="text-base"
            />
          </div>
          {!user && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="listing-question-name">Your name</Label>
                <Input id="listing-question-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} required className="text-base" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="listing-question-email">Email</Label>
                <Input id="listing-question-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={254} required className="text-base" />
              </div>
            </div>
          )}
          <p className="text-xs leading-5 text-muted-foreground">
            {PUBLIC_RULE} To share contact details, message the {ownerLabel} privately.
            {!user && ' Only your first name and last initial are shown; your email stays private and is used to tell you when your question is answered.'}
          </p>
          {askMutation.isError && <p className="text-sm text-destructive" role="alert">{askMutation.error.message}</p>}
          {posted && <p className="text-sm text-foreground" role="status">Your question is posted. We'll let you know when the {ownerLabel} answers.</p>}
          <Button type="submit" disabled={question.trim().length < 10 || askMutation.isPending}>
            {askMutation.isPending ? 'Posting…' : 'Post question'}
          </Button>
        </form>
      )}
    </SaleCard>
    </div>
  );
}

export default ListingQuestions;
