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
- Login is not implemented. Account access would need an OAuth/OIDC identity provider and a server that validates identity tokens.
- Cloud progress would need an authenticated API plus a database with per-user access controls.
- Anonymous server analytics are disabled on GitHub Pages. To enable them, host an aggregate-count API separately, allow the Pages origin through CORS, and explicitly configure an `integral-analytics-endpoint` HTML meta tag. The browser honors Do Not Track and Global Privacy Control. It never sends drafts or answers to that endpoint.
- `.env.example` documents optional future services. This static site does not load environment variables automatically. Never include passwords, private API keys, database credentials, or personal access tokens in website files.

No user records, credentials, or production secrets are included.

## Source maintenance

Root HTML/JS/CSS files are the Chinese source; `en/` contains generated English files. Translations are prebuilt in `scripts/english-catalog.json`; visitors do not send text to a translation service. PDFs remain Chinese and are labeled in English pages.

After editing source JavaScript, refresh translation ranges with Acorn 8.19.0:

```sh
ACORN_PATH=/absolute/path/to/acorn/dist/acorn.js node scripts/localize-site.cjs --extract
node scripts/localize-site.cjs
```

Review new translations and keep grading fields, IDs, reference answers, and Java code consistent. With Node.js 18+:

```sh
node tests/check-math.cjs
node tests/check-exams.cjs
node tests/check-quadrature.cjs
node tests/check-localization.cjs
```

## Scope and attribution

An independent study tool, not an official UW product. Actual exam coverage depends on the instructor. The answer checker uses numerical differentiation and evaluation; it does not prove equivalence or grade written reasoning.

PDFs are original review notes and exercises; official UW examinations are linked as references. Third-party rendering licenses are preserved in `vendor/`.
