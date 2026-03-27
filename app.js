const STORAGE_KEY = "flc_state_v1";

const baseCourses = [
  {
    id: "js-foundations",
    title: "JavaScript Foundations",
    level: "Beginner",
    track: "Web Development",
    description: "Syntax, functions, arrays, objects, DOM basics.",
    lessons: [
      { id: "js-1", title: "Variables and Types", quiz: "Which keyword creates a block-scoped variable?", answer: "let" },
      { id: "js-2", title: "Control Flow", quiz: "What loop runs while a condition is true?", answer: "while" },
      { id: "js-3", title: "Functions", quiz: "How do you return data from a function?", answer: "return" }
    ],
    project: "Build a to-do app",
    runtime: "javascript"
  },
  {
    id: "python-core",
    title: "Python Core",
    level: "Beginner",
    track: "Computer Science",
    description: "Data types, loops, functions, and file handling.",
    lessons: [
      { id: "py-1", title: "Variables", quiz: "Which symbol starts a comment in Python?", answer: "#" },
      { id: "py-2", title: "Loops", quiz: "Name the loop type used for collections.", answer: "for" },
      { id: "py-3", title: "Functions", quiz: "Which keyword defines a function?", answer: "def" }
    ],
    project: "Build a terminal budget tracker",
    runtime: "python"
  },
  {
    id: "sql-anlytics",
    title: "SQL for Data Analysis",
    level: "Intermediate",
    track: "Data Science",
    description: "Select, joins, aggregations, and window functions.",
    lessons: [
      { id: "sql-1", title: "SELECT and WHERE", quiz: "Which clause filters rows?", answer: "where" },
      { id: "sql-2", title: "GROUP BY", quiz: "Which function counts rows?", answer: "count" },
      { id: "sql-3", title: "JOINs", quiz: "Which join keeps all rows from left table?", answer: "left join" }
    ],
    project: "Explore ecommerce transactions",
    runtime: "sql"
  }
];

function generateUnlimitedCoursePool(count = 120) {
  const topics = ["React", "TypeScript", "Node.js", "Java", "C#", "Go", "Rust", "Machine Learning", "Docker", "Kubernetes"];
  const tracks = ["Web Development", "Computer Science", "Data Science", "DevOps", "Game Development"];
  const levels = ["Beginner", "Intermediate", "Advanced"];
  return Array.from({ length: count }).map((_, idx) => {
    const topic = topics[idx % topics.length];
    return {
      id: `gen-${idx + 1}`,
      title: `${topic} Sprint ${idx + 1}`,
      level: levels[idx % levels.length],
      track: tracks[idx % tracks.length],
      description: `Hands-on ${topic} practice with labs and projects.`,
      lessons: [
        { id: `g-${idx + 1}-1`, title: `${topic} fundamentals`, quiz: "Type done to complete this checkpoint", answer: "done" },
        { id: `g-${idx + 1}-2`, title: `${topic} practice lab`, quiz: "Type lab to verify understanding", answer: "lab" }
      ],
      project: `Ship a ${topic} mini-capstone`,
      runtime: "javascript"
    };
  });
}

const defaultState = {
  xp: 0,
  streak: 0,
  lastActiveDate: null,
  enrollments: {},
  completedLessons: {},
  notes: {},
  wishlist: [],
  runs: 0,
  customCourses: [],
  forumPosts: [
    { id: "p1", author: "Ada", title: "How do you stay consistent?", body: "I do 20 mins/day and track my streak.", likes: 5 }
  ]
};

let state = loadState();
const app = document.querySelector("#app");
const navButtons = document.querySelectorAll("[data-view]");

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : structuredClone(defaultState);
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function allCourses() {
  return [...baseCourses, ...generateUnlimitedCoursePool(), ...state.customCourses];
}

function touchDailyStreak() {
  const today = new Date().toISOString().slice(0, 10);
  if (state.lastActiveDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  state.streak = state.lastActiveDate === yesterday ? state.streak + 1 : 1;
  state.lastActiveDate = today;
  saveState();
}

function updateHeader() {
  document.querySelector("#xp-count").textContent = `XP ${state.xp}`;
  document.querySelector("#streak-count").textContent = `🔥 ${state.streak}`;
}

function navigate(view, params = {}) {
  touchDailyStreak();
  updateHeader();
  const routes = {
    home: renderHome,
    catalog: renderCatalog,
    paths: renderPaths,
    dashboard: renderDashboard,
    playground: renderPlayground,
    community: renderCommunity,
    course: () => renderCourse(params.id)
  };
  (routes[view] || renderHome)();
}

navButtons.forEach((btn) => btn.addEventListener("click", () => navigate(btn.dataset.view)));
document.body.addEventListener("click", (e) => {
  const jump = e.target.closest("[data-view-jump]");
  if (jump) navigate(jump.dataset.viewJump);
  const openCourseBtn = e.target.closest("[data-course-open]");
  if (openCourseBtn) navigate("course", { id: openCourseBtn.dataset.courseOpen });
  const enrollBtn = e.target.closest("[data-enroll]");
  if (enrollBtn) enroll(enrollBtn.dataset.enroll);
  const wishBtn = e.target.closest("[data-wishlist]");
  if (wishBtn) toggleWishlist(wishBtn.dataset.wishlist);
  const completeBtn = e.target.closest("[data-complete-lesson]");
  if (completeBtn) completeLesson(completeBtn.dataset.completeLesson, completeBtn.dataset.courseId);
});

function renderHome() {
  const template = document.querySelector("#hero-template").content.cloneNode(true);
  app.innerHTML = "";
  app.append(template);

  const enrolled = Object.keys(state.enrollments).length;
  app.insertAdjacentHTML(
    "beforeend",
    `<section class="panel"><h2>Platform Highlights</h2><div class="grid">
      <article class="card"><h3>Unlimited Course Library</h3><p class="small">Access generated and custom courses with no cap.</p></article>
      <article class="card"><h3>Interactive Lessons + Quizzes</h3><p class="small">Mark lessons complete and validate quiz answers instantly.</p></article>
      <article class="card"><h3>Unlimited Code Runs</h3><p class="small">Run JavaScript in the browser with no run limit. Total runs: ${state.runs}</p></article>
      <article class="card"><h3>Progress & Certificates</h3><p class="small">Track XP, streaks, and unlock completion certificates.</p></article>
    </div>
    <p class="meta">You are currently enrolled in ${enrolled} courses.</p></section>`
  );
}

function renderCatalog() {
  const courses = allCourses();
  app.innerHTML = `<section class="panel">
    <h2>Course Catalog (${courses.length}+)</h2>
    <p class="small">Includes core catalog + generated curriculum for unlimited exploration.</p>
    <div class="row">
      <input id="catalog-search" placeholder="Search by title, track, or level" />
      <button id="create-course" class="primary">Create Course</button>
    </div>
    <div class="grid" id="catalog-grid"></div>
  </section>`;

  const grid = document.querySelector("#catalog-grid");
  const renderCards = (query = "") => {
    const q = query.toLowerCase();
    grid.innerHTML = courses
      .filter((c) => [c.title, c.track, c.level].join(" ").toLowerCase().includes(q))
      .slice(0, 150)
      .map((c) => {
        const enrolled = Boolean(state.enrollments[c.id]);
        const wished = state.wishlist.includes(c.id);
        return `<article class="card">
          <div class="row"><h3>${c.title}</h3><span class="pill">${c.level}</span></div>
          <p>${c.description}</p>
          <p class="meta">Track: ${c.track} • Lessons: ${c.lessons.length}</p>
          <div class="row">
            <button data-course-open="${c.id}">Open</button>
            <button data-enroll="${c.id}" ${enrolled ? "disabled" : ""}>${enrolled ? "Enrolled" : "Enroll"}</button>
            <button data-wishlist="${c.id}">${wished ? "Wishlisted" : "Wishlist"}</button>
          </div>
        </article>`;
      })
      .join("");
  };

  renderCards();
  document.querySelector("#catalog-search").addEventListener("input", (e) => renderCards(e.target.value));
  document.querySelector("#create-course").addEventListener("click", () => openCourseCreator());
}

function openCourseCreator() {
  app.insertAdjacentHTML(
    "beforeend",
    `<section class="panel"><h3>Create a Custom Course</h3>
      <div class="row"><input id="new-title" placeholder="Course title" /><input id="new-track" placeholder="Track" /></div>
      <div class="row"><input id="new-level" placeholder="Level" /><input id="new-project" placeholder="Capstone project" /></div>
      <textarea id="new-desc" placeholder="Description"></textarea>
      <button class="primary" id="save-course">Save Course</button>
    </section>`
  );
  document.querySelector("#save-course").addEventListener("click", () => {
    const title = document.querySelector("#new-title").value.trim();
    if (!title) return;
    const id = `custom-${Date.now()}`;
    state.customCourses.push({
      id,
      title,
      track: document.querySelector("#new-track").value || "Custom",
      level: document.querySelector("#new-level").value || "All",
      project: document.querySelector("#new-project").value || "Create your project",
      description: document.querySelector("#new-desc").value || "Custom author content",
      lessons: [
        { id: `${id}-l1`, title: "Lesson 1", quiz: "Type ready", answer: "ready" },
        { id: `${id}-l2`, title: "Lesson 2", quiz: "Type complete", answer: "complete" }
      ],
      runtime: "javascript"
    });
    state.xp += 30;
    saveState();
    renderCatalog();
  });
}

function enroll(courseId) {
  state.enrollments[courseId] = { enrolledAt: Date.now() };
  state.xp += 10;
  saveState();
  renderCatalog();
}

function toggleWishlist(courseId) {
  if (state.wishlist.includes(courseId)) {
    state.wishlist = state.wishlist.filter((x) => x !== courseId);
  } else {
    state.wishlist.push(courseId);
  }
  saveState();
  renderCatalog();
}

function completeLesson(lessonId, courseId) {
  state.completedLessons[lessonId] = true;
  state.xp += 25;
  if (!state.notes[courseId]) state.notes[courseId] = "";
  saveState();
  renderCourse(courseId);
}

function renderCourse(courseId) {
  const course = allCourses().find((c) => c.id === courseId);
  if (!course) return navigate("catalog");
  const completed = course.lessons.filter((l) => state.completedLessons[l.id]).length;
  const progress = Math.round((completed / course.lessons.length) * 100);
  const isCertified = progress === 100;

  app.innerHTML = `<section class="panel">
      <button data-view-jump="catalog">← Back to catalog</button>
      <h2>${course.title}</h2>
      <p>${course.description}</p>
      <div class="progress"><div style="width:${progress}%"></div></div>
      <p class="small">${completed}/${course.lessons.length} lessons complete (${progress}%)</p>
      ${isCertified ? `<p class="good">🏅 Certificate unlocked for ${course.title}</p>` : ""}
      <h3>Lessons</h3>
      ${course.lessons
        .map(
          (l) => `<article class="lesson">
            <h4>${l.title}</h4>
            <p class="small">Quiz checkpoint: ${l.quiz}</p>
            <input placeholder="Type answer" data-quiz-input="${l.id}" />
            <div class="row">
              <button data-check-quiz="${l.id}" data-expected="${l.answer}">Check Quiz</button>
              <button data-complete-lesson="${l.id}" data-course-id="${course.id}">Mark Complete</button>
              ${state.completedLessons[l.id] ? '<span class="good">✓ completed</span>' : ""}
            </div>
          </article>`
        )
        .join("")}
      <h3>Project</h3>
      <p>${course.project}</p>
      <h3>Notes</h3>
      <textarea id="course-notes" placeholder="Write study notes...">${state.notes[course.id] || ""}</textarea>
      <button id="save-notes">Save Notes</button>
    </section>`;

  document.querySelectorAll("[data-check-quiz]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lessonId = btn.dataset.checkQuiz;
      const expected = btn.dataset.expected.trim().toLowerCase();
      const value = document.querySelector(`[data-quiz-input='${lessonId}']`).value.trim().toLowerCase();
      alert(value === expected ? "Correct! +15 XP" : "Not yet. Try again.");
      if (value === expected) {
        state.xp += 15;
        saveState();
        updateHeader();
      }
    });
  });

  document.querySelector("#save-notes").addEventListener("click", () => {
    state.notes[course.id] = document.querySelector("#course-notes").value;
    saveState();
  });
}

function renderPaths() {
  const paths = [
    { name: "Front-End Engineer", courses: ["js-foundations", "gen-1", "gen-11", "gen-21"] },
    { name: "Back-End Developer", courses: ["python-core", "gen-2", "gen-12", "gen-22"] },
    { name: "Data Analyst", courses: ["sql-anlytics", "gen-3", "gen-13", "gen-23"] }
  ];
  app.innerHTML = `<section class="panel"><h2>Learning Paths</h2><div class="grid">
    ${paths
      .map((p) => {
        const done = p.courses.filter((id) => state.enrollments[id]).length;
        return `<article class="card"><h3>${p.name}</h3><p class="small">${p.courses.length} suggested courses</p>
        <div class="progress"><div style="width:${(done / p.courses.length) * 100}%"></div></div>
        <p class="small">${done}/${p.courses.length} enrolled</p>
        <button data-course-open="${p.courses[0]}">Start Path</button></article>`;
      })
      .join("")}
  </div></section>`;
}

function renderDashboard() {
  const enrolledIds = Object.keys(state.enrollments);
  const wishlistCourses = allCourses().filter((c) => state.wishlist.includes(c.id));
  app.innerHTML = `<section class="panel">
      <h2>Learner Dashboard</h2>
      <div class="grid">
        <article class="card"><h3>XP</h3><p>${state.xp}</p></article>
        <article class="card"><h3>Streak</h3><p>${state.streak} days</p></article>
        <article class="card"><h3>Code Runs</h3><p>${state.runs}</p></article>
        <article class="card"><h3>Enrollments</h3><p>${enrolledIds.length}</p></article>
      </div>
      <h3>My Courses</h3>
      <div class="grid">${enrolledIds
        .slice(0, 50)
        .map((id) => {
          const c = allCourses().find((course) => course.id === id);
          if (!c) return "";
          return `<article class="card"><h4>${c.title}</h4><button data-course-open="${c.id}">Resume</button></article>`;
        })
        .join("")}</div>
      <h3>Wishlist</h3>
      <div class="grid">${wishlistCourses
        .slice(0, 20)
        .map((c) => `<article class="card"><h4>${c.title}</h4><button data-course-open="${c.id}">Open</button></article>`)
        .join("") || "<p class='small'>No wishlist courses yet.</p>"}</div>
    </section>`;
}

function runJavascript(code) {
  const logs = [];
  const originalLog = console.log;
  console.log = (...args) => logs.push(args.join(" "));
  let result = "";
  try {
    result = Function(`"use strict"; ${code}`)() ?? "(completed)";
  } catch (err) {
    result = `Error: ${err.message}`;
  }
  console.log = originalLog;
  return `${logs.join("\n")}\n${String(result)}`.trim();
}

function renderPlayground() {
  app.innerHTML = `<section class="panel">
      <h2>Code Playground (Unlimited Runs)</h2>
      <p class="small">Run JavaScript with no quota. Python and SQL templates are included for practice notes.</p>
      <div class="row">
        <select id="lang"><option value="javascript">JavaScript (Runnable)</option><option value="python">Python (Practice)</option><option value="sql">SQL (Practice)</option></select>
        <button class="primary" id="run-btn">Run Code</button>
      </div>
      <div class="split">
        <textarea id="code" rows="18">console.log('Hello, learner!');
const nums = [1,2,3];
console.log(nums.map(n => n * 2));</textarea>
        <pre id="output">Output will appear here...</pre>
      </div>
      <p class="meta">Total runs so far: <span id="run-count">${state.runs}</span></p>
      <p class="warn" id="playground-note"></p>
    </section>`;

  const codeEl = document.querySelector("#code");
  const outEl = document.querySelector("#output");
  const runCount = document.querySelector("#run-count");
  const note = document.querySelector("#playground-note");
  const lang = document.querySelector("#lang");

  const templates = {
    javascript: "console.log('Hello, learner!');\nlet score = 100;\nconsole.log(score);",
    python: "# Practice space for Python\n# This environment currently executes JavaScript only\nfor i in range(3):\n    print(i)",
    sql: "-- Practice SQL queries\nSELECT course_name, level\nFROM courses\nWHERE level = 'Beginner';"
  };

  lang.addEventListener("change", () => {
    codeEl.value = templates[lang.value];
    note.textContent = lang.value === "javascript" ? "" : "Tip: switch to JavaScript to execute code instantly.";
  });

  document.querySelector("#run-btn").addEventListener("click", () => {
    state.runs += 1;
    state.xp += 2;
    let output = "";
    if (lang.value === "javascript") {
      output = runJavascript(codeEl.value);
      note.textContent = "";
    } else {
      output = "This language is in practice mode in this build. You can still write and save snippets.";
      note.textContent = "Execution engine currently enabled for JavaScript runtime.";
    }
    outEl.textContent = output || "(no output)";
    runCount.textContent = state.runs;
    saveState();
    updateHeader();
  });
}

function renderCommunity() {
  app.innerHTML = `<section class="panel">
    <h2>Community Forum</h2>
    <div class="row"><input id="post-title" placeholder="Post title" /><input id="post-body" placeholder="Ask a question or share a tip" /><button id="publish" class="primary">Publish</button></div>
    <div id="posts"></div>
  </section>`;

  const postsEl = document.querySelector("#posts");
  const draw = () => {
    postsEl.innerHTML = state.forumPosts
      .map(
        (p) => `<article class="card"><h4>${p.title}</h4><p>${p.body}</p><p class="small">By ${p.author} • ❤️ ${p.likes}</p><button data-like="${p.id}">Like</button></article>`
      )
      .join("");
    document.querySelectorAll("[data-like]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const post = state.forumPosts.find((x) => x.id === btn.dataset.like);
        post.likes += 1;
        saveState();
        draw();
      });
    });
  };
  draw();

  document.querySelector("#publish").addEventListener("click", () => {
    const title = document.querySelector("#post-title").value.trim();
    const body = document.querySelector("#post-body").value.trim();
    if (!title || !body) return;
    state.forumPosts.unshift({ id: `post-${Date.now()}`, title, body, author: "You", likes: 0 });
    state.xp += 5;
    saveState();
    updateHeader();
    draw();
  });
}

updateHeader();
navigate("home");
