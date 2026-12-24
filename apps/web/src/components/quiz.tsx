import { isCorrectAnswer, type Locale, type Quiz } from "@htw/learning-engine";
import { Button } from "@htw/ui";
import { useState } from "react";

export type Answers = Record<string, string[]>;

export function LessonQuiz({ quiz, locale, answers, onAnswer }: {
  quiz: Quiz; locale: Locale; answers: Answers; onAnswer: (answers: Answers, score: number) => void;
}) {
  const vi = locale === "vi";
  const [pending, setPending] = useState<Answers>({});
  function score(values: Answers) {
    return quiz.questions.filter(q => isCorrectAnswer(q, values[q.id] ?? [])).length;
  }
  function submit(id: string, selected: string[]) {
    const next = { ...answers, [id]: selected };
    onAnswer(next, score(next));
  }
  return (
    <div className="space-y-5">
      <p className="font-bold">{vi ? "Điểm" : "Score"} · {score(answers)}/{quiz.questions.length}</p>
      {quiz.questions.map(q => {
        const multi = q.type === "multiple-choice";
        const answer = answers[q.id];
        const selected = pending[q.id] ?? answer ?? [];
        const correct = answer && isCorrectAnswer(q, answer);
        return (
          <fieldset key={q.id} className="min-w-0 border-t border-line pt-2">
            <legend className="font-semibold">{q.prompt[locale]}</legend>
            {multi && <p>{vi ? "Chọn tất cả đáp án đúng." : "Select all correct answers."}</p>}
            {q.options.map(option => (
              <label key={option.id} className="flex min-h-11 items-center gap-3">
                <input type={multi ? "checkbox" : "radio"} name={q.id} checked={selected.includes(option.id)}
                  onChange={event => {
                    if (!multi) return submit(q.id, [option.id]);
                    const values = event.target.checked ? [...selected, option.id] : selected.filter(id => id !== option.id);
                    setPending({ ...pending, [q.id]: values });
                  }} />
                {option.label[locale]}
              </label>
            ))}
            {multi && <Button disabled={!selected.length} onClick={() => submit(q.id, selected)}>
              {vi ? "Kiểm tra" : "Check answer"}
            </Button>}
            <div role="status">
              {answer && answer === selected && <p className="mt-2 rounded-lg bg-tint p-3">
                <strong>{correct ? (vi ? "Chính xác!" : "Correct!") : (vi ? "Chưa đúng." : "Incorrect.")}</strong>{" "}
                {q.explanation[locale]}
              </p>}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
