---
title: Sorting climbing grades
description: Why a grade needs an order, not a distance.
date: "2026-12-07"
---

Which is harder, 6A+ or 6B? The order is clear. How much harder is a different question.

For the log, all we need is a sequence. A small slice of it looks like this:

```js
const grades = ['6A', '6A+', '6B', '6B+', '6C']
const byDifficulty = (a, b) => grades.indexOf(a) - grades.indexOf(b)
```

The indices give us a way to sort. They don't tell us that the jump from 6A to 6A+ feels the same as the jump from 6B+ to 6C. That's why the log counts climbs and sums lengths, but doesn't average grades.
