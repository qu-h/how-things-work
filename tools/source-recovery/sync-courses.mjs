// Rewrites course.json modules and lesson.json courseId/moduleId/order for the courses in
// research/conversion/plan.json, listing only lessons whose folder already exists, in planned order.
// Idempotent and safe to run by any agent after adding a lesson: node tools/source-recovery/sync-courses.mjs
// Lessons of these courses that the plan does not list keep their place, after the planned ones.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const plan = JSON.parse(fs.readFileSync(path.join(root, 'research/conversion/plan.json'), 'utf8'));
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const write = (file, value) => {
  const text = JSON.stringify(value, null, 2) + '\n';
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) { fs.writeFileSync(file, text); console.log('updated', path.relative(root, file)); }
};

for (const [courseId, course] of Object.entries(plan.courses)) {
  const dir = path.join(root, 'content', courseId);
  const lessonFile = id => path.join(dir, id, 'lesson.json');
  const planned = plan.lessons.filter(l => l.courseId === courseId && fs.existsSync(lessonFile(l.lessonId)));
  const file = path.join(dir, 'course.json');
  const previous = fs.existsSync(file) ? json(file) : null;
  const plannedIds = new Set(plan.lessons.map(l => l.lessonId));
  const modules = Object.entries(course.modules).map(([id, title]) => ({ id, title, lessonIds: planned.filter(l => l.moduleId === id).map(l => l.lessonId) }));
  for (const old of previous?.modules ?? []) {
    const extra = old.lessonIds.filter(id => !plannedIds.has(id) && fs.existsSync(lessonFile(id)));
    if (!extra.length) continue;
    const target = modules.find(m => m.id === old.id);
    if (target) target.lessonIds.push(...extra); else modules.push({ ...old, lessonIds: extra });
  }
  const used = modules.filter(m => m.lessonIds.length);
  if (!used.length) continue;
  write(file, { ...previous, schemaVersion: 1, id: courseId, slug: courseId, title: previous?.title ?? course.title, modules: used });
  for (const module of used) module.lessonIds.forEach((id, index) => {
    const lesson = json(lessonFile(id));
    write(lessonFile(id), { ...lesson, courseId, moduleId: module.id, order: index + 1 });
  });
}
