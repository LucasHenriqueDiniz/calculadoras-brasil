import { useState } from "react";
import { usePersistedState } from "@/lib/usePersistedState";

interface GuideState {
  /** The question on the display. Null until the visitor moves for the first time. */
  step: string | null;
  answered: string[];
}

const NOT_STARTED: GuideState = { step: null, answered: [] };

/** The first question still open. The end when there is none. */
export function nextQuestion<Step extends string>(
  order: readonly Step[],
  end: Step,
  answered: readonly string[],
): Step {
  return order.find((step) => !answered.includes(step)) ?? end;
}

interface GuideOptions<Step extends string> {
  /** The questions, in the order they are asked. A question a "yes" opens is not listed. */
  order: readonly Step[];
  /** The step after the last question. */
  end: Step;
  /** The visitor filled the form in before the questions existed, so there is a result to open on. */
  hasSavedNumbers: boolean;
}

/**
 * Which question is on the display and which ones have an answer. The answers themselves live in the
 * calculator's own state, so the questions and the full form always say the same.
 */
export function useGuide<Step extends string>(
  key: string,
  { order, end, hasSavedNumbers }: GuideOptions<Step>,
) {
  const [state, setState, isRestored] = usePersistedState<GuideState>(key, NOT_STARTED);
  const [moves, setMoves] = useState(0);
  // Decided once, with what the last visit left: the numbers typed from now on are not saved ones.
  const [opening, setOpening] = useState<Step | null>(null);
  if (isRestored && opening === null) setOpening(hasSavedNumbers ? end : order[0]);
  const step = (state.step ?? opening ?? order[0]) as Step;
  // Opened on the result, every question has the answer the last visit left. Asking them again after
  // one is changed would take the visitor away from the result the key promised.
  const answered: readonly string[] =
    state.step === null && opening === end ? order : state.answered;

  function move(next: GuideState) {
    setMoves((count) => count + 1);
    setState(next);
  }

  return {
    step,
    /** Steps taken since the page opened. Zero for a step only restored from the last visit. */
    moves,
    isAnswered: (question: Step) => answered.includes(question),
    /** Where completing a question leads, for the key that goes there to say so. */
    after: (question: Step) => nextQuestion(order, end, [...answered, question]),
    go: (next: Step) => move({ step: next, answered: [...answered] }),
    /** Records an answer and goes to the next open question. */
    complete(question: Step) {
      const all = [...new Set([...answered, question])];
      move({ step: nextQuestion(order, end, all), answered: all });
    },
    /** Leaves the other questions as they are and goes to the result. */
    finish: () => move({ step: end, answered: [...order] }),
    restart: () => move({ step: order[0], answered: [] }),
  };
}

export type Guide<Step extends string> = ReturnType<typeof useGuide<Step>>;
