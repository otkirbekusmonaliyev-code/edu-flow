# edu-flow TODO

- [x] Reached understanding of current `/dashboard/tests` demo UI
- [x] Updated `/dashboard/tests/page.tsx` Start button placeholder
- [x] Implement Tests flow (modal) for students/teachers/admin (attempts flow)
  - [x] On Start: call `testService.startAttempt(testId)`
  - [x] Load questions: `testService.getAttemptQuestions(attemptId)`
  - [x] Render one question at a time with Next/Prev + progress
  - [x] Capture selected options per question
  - [x] Submit: `testService.submitAttempt(attemptId, answers)`
  - [x] Display score/result (foundation prepared)
  - [x] Ensure answer mapping shape matches backend: `[{ questionId, optionId }]`
- [ ] Student page UI’ni qayta ishlash (variant 2 + 3)
  - [ ] Modern header + filters (status/search/sort)
  - [ ] Student table ko‘rinishini refactor qilish
  - [ ] Create/Edit modallari UI’ni upgrade qilish
- [ ] Sidebar’ga “Users” bo‘limini qo‘shish
- [ ] UI/animations: improve styling + starry 3D background (global)

