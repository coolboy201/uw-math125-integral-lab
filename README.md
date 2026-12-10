# Integral Lab · UW Calculus & Java

**[打开网站 / Open the website](https://coolboy201.github.io/uw-math125-integral-lab/)**

中英文学习网站：UW Seattle **MATH 124、MATH 125、MATH 126、CSE 121**。

课程专区、分章节复习、原创练习、逐步提示与完整解析、模拟考试、错题回顾，以及 17 份可下载的中文 PDF。点击页面上方 **English / 中文** 切换语言。

A bilingual study website with chapter reviews, original exercises, progressive hints, worked solutions, practice exams, a mistake review queue, and 17 Chinese PDF downloads. Mathematical notation is typeset; Java examples remain code.

## 从 GitHub 打开 / Open from GitHub

Click **Open the website** above, or **Website** in the About panel. The Code tab shows source files; the link opens the interactive website.

GitHub Pages publishes **main → / (root)**. Pushing or uploading changes to `main` updates the site automatically. Repository **Settings → Pages** shows publication status.

## Run locally

No installation, build step, API keys, or login are required:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/`. Keep the `en/`, `vendor/`, and `resources/` folders with `index.html`.

## Learning records and backend services

- Answers, drafts, notes, review history, and exam deadlines are saved in the visitor’s browser using localStorage. Both languages share records. Clearing browser data removes them; there is no cross-device sync.
- Use **备份 / 导入 / Backup / import** on any page to export all four courses as JSON. Import previews the courses and record counts, validates course/question IDs, then offers merge (keep local work) or replacement of the included courses. A recovery backup downloads before applying. Backups contain private answers and drafts; keep them safe. Existing exam deadlines are preserved. Old single-course mathematical backups are supported when their course is identifiable.
- Each course and exam module uses its own storage key. Languages share the same course records.
- Wrong answers support cause tags, filtering and training by cause, independent retry status, and related-topic challenges. Pending math reviews require two consecutive independent rounds. Rechecking the same round cannot advance the streak; a mistake or assistance resets it. Existing mastered records are preserved. Only opposite-sign and constant-factor errors are automatically diagnosed; other causes are self-assessed. Omitting + C in the input is accepted.
- Exam reports group answer-based scores by topic and Stewart section. These exclude written partial credit; CSE test checks do not represent UW E / S / N grades.
- Login is not implemented. Account access would need an OAuth/OIDC identity provider and a server that validates identity tokens.
- Cloud progress would need an authenticated API plus a database with per-user access controls.
- Anonymous server analytics are disabled on GitHub Pages. To enable them, host an aggregate-count API separately, allow the Pages origin through CORS, and explicitly configure an `integral-analytics-endpoint` HTML meta tag. The browser honors Do Not Track and Global Privacy Control. It never sends drafts or answers to that endpoint.
- `.env.example` documents optional future services. This static site does not load environment variables automatically. Never include passwords, private API keys, database credentials, or personal access tokens in website files.

No user records, credentials, or production secrets are included.

## Source maintenance

Root HTML/JS/CSS files are the Chinese source; `en/` contains generated English files. Translations are prebuilt in `scripts/english-catalog.json`; visitors do not send text to a translation service. PDFs remain Chinese and are labeled in English pages.

The math-course header keeps the current course and review notes visible; other courses and the full Stewart bank live under the native More courses menu. The sidebar has separate export/import controls, and the bank overview derives counts, difficulty distribution, and time estimates from live course data. Formula cards use vendored KaTeX with MathML output.

After editing source JavaScript, refresh translation ranges with Acorn 8.19.0:

```sh
ACORN_PATH=/absolute/path/to/acorn/dist/acorn.js node scripts/localize-site.cjs --extract
node scripts/version-study-assets.cjs
node scripts/localize-site.cjs
```

Review new translations and keep grading fields, IDs, reference answers, and Java code consistent. With Node.js 18+:

```sh
node tests/check-math.cjs
node tests/check-exams.cjs
node tests/check-quadrature.cjs
node tests/check-localization.cjs
node tests/check-study-state.cjs
```

## Scope and attribution

An independent study tool, not an official UW product. Actual exam coverage depends on the instructor. The answer checker uses numerical differentiation and evaluation; it does not prove equivalence or grade written reasoning.

PDFs are original review notes and exercises; official UW examinations are linked as references. Third-party rendering licenses are preserved in `vendor/`.

Regenerate stable question ID validation after changing question banks: `node scripts/build-study-banks.cjs`. Then refresh translations and run the checks above. Shared study UI lives in `study-tools.js`, validation/merging in `study-state.js`. No backend or cloud sync is enabled by these features.

## MATH 125 redesign integration

The uploaded redesign is applied only to the Chinese and English MATH 125 home pages. Its local stylesheet is `math125-redesign.css`; MATH 124, MATH 126, CSE 121 and PDF/review pages keep their existing styles and content. The redesigned course menu links to the live MATH 124 and 126 sections, rather than the upload’s placeholder items. Current grading data, two-round review progression, backups, source notices, language switching, formula cards and MathML rendering are retained. Desktop and mobile drawers provide backup/import access. The original Worker/backend files from the upload are not required by GitHub Pages and are not installed.

Optional redesign DOM checks (LinkeDOM 0.18.12 in a separate development install): `LINKEDOM_PATH=/absolute/path/to/linkedom node tests/check-redesign.cjs`. These verify navigation wiring, example insertion, retained two-round review state, formula-card navigation, exam reports, drawer controls, and style isolation; they do not emulate browser layout.


### MATH 125 curated source materials

`math125-materials.html` organizes 63 selected resources (74 distinct PDFs) from [Dr. Andy Loveless’s UW MATH 125 materials](https://sites.math.washington.edu/~aloveles/Math125Materials/). Each record in `math125-materials-data.js` preserves the official PDF URL, section mapping, checked page count, and separately published solutions where available. The page supports chapter/type filters, search, Midterm 2 and final review routes, and Chinese/English navigation. Query filters survive a language switch.

The PDFs remain on the author’s official host; this repository does not redistribute third-party PDF copies or DOC duplicates. All 74 selected URLs were downloaded and checked as readable PDFs on 2026-12-09. Historical schedules and assessment policies are excluded; review notes may still contain historical course instructions, which are not current course policy. No promise is made that every test-preparation sheet includes solutions, or that historical exams match a current instructor’s scope. Use the paired-practice route for documents with separately linked solutions. Original PDFs are English and retain the author’s typography.

To refresh the selection, edit the catalog, verify the referenced PDFs and solution pairings, update page counts and the displayed verification date, refresh asset hashes with `node scripts/version-study-assets.cjs`, extract/update localization, and run `node tests/check-materials.cjs` plus the localization and navigation checks.
