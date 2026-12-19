# Degree Planner

A course planner laid out like a transcript. Plan your semesters, track grades and GPA, and catch prerequisite problems before course registration.

**Live demo:** [troprak.github.io/degree-planner](https://troprak.github.io/degree-planner/) · [open it with the example plan](https://troprak.github.io/degree-planner/?example#iztech-me-2024)

![Degree Planner showing a mechanical engineering plan](screenshot.png)

## What it does

- **Semester tables** with code, course name, credits, ECTS and grade, plus term and cumulative GPA, like a transcript.
- **Course pool** of the curriculum courses you haven't taken. Click or drag one into a semester; remove it and it goes back.
- **Warnings** for missing prerequisites, courses that only run in fall or spring, and equivalency rules.
- **Retakes and substitutes:** a later grade replaces the earlier one in the GPA, and a course can count as another one.
- **Summer school and exchange semesters**, including host-university courses recognised as your own.
- **More than one program** at a time, each in its own tab, for double majors.
- **Themes:** Retro, Ishtar, Bingsu, Iceberg light and VS Code, with colours from [Monkeytype](https://monkeytype.com), plus the original Orange. Use one theme everywhere, or switch that off to give each program tab its own. Add `?theme=vscode` to the address to try one.
- **Transcript import:** drop your transcript PDF into Import and your completed semesters and grades fill in. It checks itself by recomputing every term GPA and comparing it with the GPAs printed on the transcript.
- Plans are saved in your browser. Export and Import move a plan between devices as a JSON file.

## Programs included

| Program | File |
|---|---|
| İzmir Institute of Technology, Mechanical Engineering, 2024–2025 curriculum (with an example plan) | [`programs/iztech-me-2024.json`](programs/iztech-me-2024.json) |
| Anadolu University Open Education, Business Administration (English), 2026–2027 course list | [`programs/anadolu-aof-business-en.json`](programs/anadolu-aof-business-en.json) |

The data is typed in from published curricula and can go out of date. Check your department's official list before you register.

## Add your department

Each program is one JSON file in [`programs/`](programs/). To add yours:

1. Copy the program file closest to yours. Use `iztech-me-2024.json` if your school has its own credits as well as ECTS, or `anadolu-aof-business-en.json` if it uses ECTS only.
2. Change the `id`, names and grade scale, and replace the `courses` list with your curriculum.
3. Add the file name to [`programs/index.json`](programs/index.json).
4. Open the planner and check that your courses show up in the pool.

[`programs/README.md`](programs/README.md) explains every field. Pull requests with new programs are welcome. Please link the official curriculum page in `source`.

## Transcript import

The transcript is read in your browser with [pdf.js](https://mozilla.github.io/pdf.js/) and never uploaded. Only semesters, course codes, credits and grades are kept; names, ID numbers and other personal details are ignored.

It works without per-school setup when the transcript is a digital PDF (not a scan) with:

- term headings with the academic year and term, like `2025-2026 Fall Semester` or `2024-2025 Yılı Güz Dönemi`
- one course per line, starting with the course code and followed by its credits and letter grade

Two-column layouts, with two terms side by side, are handled. Courses that aren't in the program file are added as "other" courses, or as equivalents when they're on the program's equivalency list. Tested with IZTECH and Anadolu University transcripts. If yours doesn't import, open an issue with a sample that has your personal details blacked out.

## Run it locally

The planner is a single `index.html` that loads its programs with `fetch`, so it needs a web server rather than opening the file directly:

```bash
git clone https://github.com/troprak/degree-planner.git
```

```bash
cd degree-planner && python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## License

[MIT](LICENSE)
