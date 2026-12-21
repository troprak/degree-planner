# Degree Planner

A course planner laid out like a transcript. Plan your semesters, track grades and GPA, and catch prerequisite problems before course registration.

**Live demo:** [troprak.github.io/degree-planner](https://troprak.github.io/degree-planner/) · [open it with the example plan](https://troprak.github.io/degree-planner/?example#iztech-me-2024)

![Degree Planner showing a mechanical engineering plan](screenshot.png)

## What it does

- **Semester tables** with code, course name, credits, ECTS and grade, plus term and cumulative GPA, like a transcript.
- **Course pool** of the curriculum courses you haven't taken. Click or drag one into a semester; remove it and it goes back.
- **Warnings** for missing prerequisites, courses that only run in fall or spring, equivalency rules, and planned terms that go over the school's course-load limit.
- **Retakes and substitutes:** a later grade replaces the earlier one in the GPA, and a course can count as another one.
- **Summer school and exchange semesters**, including host-university courses recognised as your own.
- **More than one program** at a time, each in its own tab, for double majors.
- **Themes:** Retro, Ishtar, Bingsu, Iceberg light and VS Code, with colours from [Monkeytype](https://monkeytype.com), plus the original Orange. Use one theme everywhere, or switch that off to give each program tab its own. Add `?theme=vscode` to the address to try one.
- **Transcript import:** press Import transcript and drop your transcript PDF. The planner finds your program and fills in your completed semesters and grades. It checks itself by recomputing every term GPA and comparing it with the GPAs printed on the transcript. If your program isn't included yet, you still get a working tab built from the transcript.
- Plans are saved in your browser. Export and Import move a plan between devices as a JSON file. Import also takes a program file, for trying out a new program before it's added here.

## Programs included

| Program | File |
|---|---|
| İzmir Institute of Technology, Mechanical Engineering, 2024–2025 curriculum (with an example plan) | [`programs/iztech-me-2024.json`](programs/iztech-me-2024.json) |
| Anadolu University Open Education (distance learning), Business Administration (English), 2025–2026 course list | [`programs/anadolu-aof-business-en.json`](programs/anadolu-aof-business-en.json) |

The data is typed in from published curricula and can go out of date. Check your department's official list before you register.

### Course-load limits

A planned term that goes over its limit shows a red warning. It doesn't stop you adding the course.

| Program | Fall and spring | Summer | Source |
|---|---|---|---|
| IZTECH Mechanical Engineering | none set | 3 courses, no credit limit | [Yaz Öğretimi Yönetmeliği (2025), article 11](https://ogrenciisleri.iyte.edu.tr/wp-content/uploads/sites/99/2025/05/%C4%B0YTE-Yaz-%C3%96%C4%9Fretimi-Y%C3%B6netmeli%C4%9Fi-27.05.2025.pdf) |
| Anadolu AÖF Business Administration | 10 courses and 45 ECTS | 5 courses, no ECTS limit | [AÖF 2025–2026 student guide](https://globalcampus.anadolu.edu.tr/pluginfile.php/464084/mod_page/content/10/2025-2026%20%C3%96%C4%9Fretim%20Y%C4%B1l%C4%B1%20%C3%96%C4%9Frenci%20K%C4%B1lavuzu.pdf) |

Limits are set per program with the `load` field, so they only apply to the programs above. Regulations change, so check your school's current rules.

## Add your department

Each program is one JSON file in [`programs/`](programs/). To add yours:

1. Copy the program file closest to yours. Use `iztech-me-2024.json` if your school has its own credits as well as ECTS, or `anadolu-aof-business-en.json` if it uses ECTS only.
2. Change the `id`, names and grade scale, and replace the `courses` list with your curriculum. Set `load` to your school's course-load limits, or remove it if there are none.
3. Add the file name to [`programs/index.json`](programs/index.json).
4. Open the planner and check that your courses show up in the pool.

To try a program file without a local server, drop it into Import in the live planner. It's kept in that browser only.

[`programs/README.md`](programs/README.md) explains every field. Pull requests with new programs are welcome. Please link the official curriculum page in `source`.

## Transcript import

The transcript is read in your browser with [pdf.js](https://mozilla.github.io/pdf.js/) and never uploaded. Only semesters, course codes, credits and grades are kept; names, ID numbers and other personal details are ignored.

It works without per-school setup when the transcript is a digital PDF (not a scan) with:

- term headings with the academic year and term, like `2025-2026 Fall Semester` or `2024-2025 Yılı Güz Dönemi`
- one course per line, starting with the course code and followed by its credits and letter grade

Two-column layouts, with two terms side by side, are handled. Tested with IZTECH and Anadolu University transcripts. If yours doesn't import, open an issue with a sample that has your personal details blacked out.

**Finding the program.** The planner picks the included program that shares the most course codes with the transcript, using the program name printed on it (like `Program : Makina Mühendisliği`) as a check. Courses that aren't in that program's file are added as "other" courses, or as equivalents when they're on the program's equivalency list or the transcript notes which course they replaced.

**When your program isn't included.** The import still works: it opens a new tab whose course list is the courses on your transcript. GPA, retakes and Custom course work as usual, and the grade scale is picked by checking which one reproduces the GPAs on your transcript. What it can't know is everything you haven't taken yet: upcoming required courses, electives and prerequisites. **The full course list is up to you.** Write a program file for your department as described in [Add your department](#add-your-department), with your school's published curriculum as the source. Then:

1. Drop the program file into Import. A tab for it opens, kept in your browser.
2. Press Import transcript again. Your transcript now matches the new program.
3. Remove the transcript-only tab with the button on its yellow notice.

Consider opening a pull request with the file so the next student from your department gets the full list straight away.

**Course-load limits after importing.** Only planned semesters are checked against the limits. Completed semesters filled in from your transcript never show a warning, even if they hold more courses than the rule allows (a semester with grades still pending is imported as planned, so it is checked). A tab built from a transcript has no limits at all: if your school caps summer or regular semesters, add a `load` field to your program file (see [`programs/README.md`](programs/README.md)), or keep an eye on the counts yourself while planning.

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
