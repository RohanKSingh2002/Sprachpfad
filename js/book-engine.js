// Pure checking and progress calculations for the coursebook's native exercises.
import { norm } from './utils.js';

export const bookAnswer = value => norm(Array.isArray(value) ? value.join(' ') : value)
  .replace(/[–—\-]/g, ' ').replace(/[|/→]/g, ' ').replace(/\s+/g, ' ').trim();

export function checkBookTask(task, response) {
  if (task.type === 'write') return null;
  if (task.type === 'choice') return Number.isInteger(response) && response === task.answer;
  const actual = bookAnswer(response);
  return actual.length > 0 && task.answers.some(answer => bookAnswer(answer) === actual);
}

export function bookSummary(tasks, records) {
  const objective = tasks.filter(task => task.type !== 'write').length;
  let answered = 0, correct = 0, reviewed = 0, earned = 0, automaticTotal = 0, selfEarned = 0, selfTotal = 0;
  tasks.forEach((task, index) => {
    const record = records[index], points = task.points ?? 1;
    if (task.type === 'write') {
      selfTotal += points;
      if (record?.reviewed && typeof record.response === 'string' && record.response.trim()) {
        reviewed++;
        selfEarned += Math.max(0, Math.min(points, Number(record.selfScore) || 0));
      }
    } else {
      automaticTotal += points;
      if (record) {
        answered++;
        if (checkBookTask(task, record.response)) { correct++; earned += points; }
      }
    }
  });
  return { objective, answered, correct, reviewed, earned, automaticTotal, selfEarned, selfTotal,
    complete: answered === objective && reviewed === tasks.length - objective,
    percent: automaticTotal + selfTotal ? (earned + selfEarned) / (automaticTotal + selfTotal) * 100 : 0 };
}
