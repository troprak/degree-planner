# Program files

Each JSON file here describes one degree program. [`index.json`](index.json) lists the files the planner loads, in tab order.

If your department isn't here, importing your transcript gives you a tab with only the courses you've taken. A program file adds the rest: the courses you still need, electives and prerequisites. Start from your department's official curriculum page and copy one of the existing files. Write course codes as on your transcript, without spaces (`ME201`), so imported grades land on the right courses. You can test your file by dropping it into Import in the live planner before opening a pull request.

## Fields

| Field | Required | What it is |
|---|---|---|
| `id` | yes | Unique id, also used in the page address (`#iztech-me-2024`) and for saved plans. Don't change it once people use it. |
| `name` | yes | Program name, shown in the tab and title. |
| `school` | yes | University and faculty. |
| `short` | no | Short school name for the tab, like `IZTECH`. |
| `match` | no | Other names the program goes by on transcripts, like `["Makina Mühendisliği"]`. Helps transcript import pick this program. |
| `curriculum` | no | Which curriculum or year the list is from. |
| `source` | no | Link to the official curriculum page. |
| `credits` | no | `true` if the school has its own credits besides ECTS (shows a Credits column and weights GPA by credits). `false` for ECTS only. Default `true`. |
| `creditName` | no | Label for the credit field, like `IZTECH credits`. |
| `totalECTS` | no | ECTS needed to graduate, shown as "x of total" for ECTS-only programs. |
| `maxSemesters` | no | Maximum regular semesters. Default 14. |
| `pool` | no | How the course pool groups required courses: by year (default) or `"semester"`. |
| `load` | no | Course-load limits per term, shown as a warning on planned terms that go over: `{"term": {"courses": 10, "ects": 45}, "summer": {"courses": 5}}`. `term` is fall and spring. Leave out any limit that doesn't apply. |
| `offering.kinds` | no | Course kinds that follow the fall/spring rule: odd `semester` runs in fall, even in spring. |
| `grades` | yes | The grade scale, below. |
| `kinds` | no | Names for elective kinds, like `{"te": "technical elective"}`. `req` (required) and `other` always exist. |
| `electives` | no | Elective rules, below. |
| `groups` | no | Pick-one groups, like `{"int1": "Internship I: choose one"}`. Courses join one with `group`. |
| `summer` | no | Summer school details, below. |
| `equivalents` | no | Courses from other departments that can replace yours, below. |
| `example` | no | Path to an example plan in `examples/`, offered on the start screen. |
| `courses` | yes | The course list, below. |

### `grades`

```json
"grades": {
 "points": {"AA": 4, "BA": 3.5, "BB": 3, "CB": 2.5, "CC": 2, "DC": 1.5, "DD": 1, "FF": 0},
 "pass": ["AA", "BA", "BB", "CB", "CC", "DC", "DD", "S"],
 "fail": ["FF", "U", "W"],
 "options": ["AA", "BA", "BB", "CB", "CC", "DC", "DD", "FF", "S", "U", "W", "P"],
 "nonGpa": ["S", "U"],
 "notTaken": ["W"],
 "withdrawn": ["W"]
}
```

- `points`: grades that count in the GPA, with their points.
- `pass` / `fail`: which grades complete a course and which don't.
- `options`: the grades offered in the grade menu, in order. `P` always means "pending".
- `nonGpa`: results that count as taking the course but stay out of the GPA (satisfactory, exempt).
- `notTaken`: grades that don't count as having taken a course, for "must have taken" prerequisites.
- `withdrawn`: grades whose credits don't count as attempted.

### `courses`

```json
{"code": "ME302", "name": "Fluid Mechanics II", "credits": 3, "ects": 6, "semester": 6, "needsPass": ["ME301"]}
```

| Field | What it is |
|---|---|
| `code`, `name`, `ects` | Required. |
| `credits` | Local credits. Leave out for ECTS-only programs. |
| `semester` | Curriculum semester, 1 to 8. Leave out for electives that can go anywhere. |
| `kind` | `req` (default) or one of your `kinds`, like `te` or `el`. |
| `needsPass` | Prerequisites that need a passing grade. |
| `needsTaken` | Prerequisites that only need to have been taken. |
| `group` | Pick-one group id from `groups`. |
| `background` | Courses that would help but aren't required (shown as a hint). |

### `electives`

Either count courses:

```json
{"kind": "te", "label": "Technical electives", "count": 5, "note": "Shown above the list."}
```

or fill each curriculum semester up to a set ECTS with that semester's electives:

```json
{"kind": "el", "label": "Electives", "perSemester": 30}
```

### `summer`

```json
"summer": {
 "history": {"MATH142": [2025, 2026]},
 "historyLabel": "the 2025 or 2026 summer schools",
 "internshipGroup": "int2",
 "internshipRule": "Summer school is not allowed in the same summer as an internship."
}
```

`history` lists which summers a course ran, so the planner can flag courses unlikely to open. `internshipGroup` adds an Internship switch to summer terms; a summer with it on can't take summer-school courses.

### `equivalents`

```json
"equivalents": {
 "department": "ME",
 "failGrades": ["FF", "FD"],
 "blockGrades": ["W", "NA"],
 "list": {"ME301": [["CE272", "Fluid Mechanics", 3, 4]]}
}
```

Each entry is `[code, name, credits, ECTS]`. An equivalent counts only after failing your own course with one of `failGrades`, and never after `blockGrades`. Leave the whole field out if your department has no such list.
