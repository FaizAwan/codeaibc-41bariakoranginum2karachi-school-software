/* academics.js — Classes, Subjects, Timetable, Homework, Exams, Marks. */
(function () {
  const icon = (d) => () => UI.el("svg", { viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true", fill: "currentColor" }, UI.el("path", { d }));
  const classOptions = () => DB.classes.map(c => c.name);
  const subjectOptions = () => DB.subjects.map(s => s.name);

  const TRASH = "M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z";

  function crud(title, desc, item, columns, fields, collection) {
    return function (main) {
      UI.renderCRUD(main, { collection, itemName: item, title, description: desc, columns, fields });
    };
  }

  window.MODULES = window.MODULES || [];

  /* ---------- Timetable: weekly grid editor ---------- */
  function renderTimetable(main) {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
    const periods = ["P1", "P2", "P3", "P4", "P5"];
    const classSel = UI.el("select", { class: "role-select", "aria-label": "Choose class" },
      classOptions().map(c => UI.el("option", { value: c }, c)));

    const grid = UI.el("div", { class: "tt-grid", role: "table" });
    const container = UI.el("div", { class: "module-head" },
      UI.el("div", {},
        UI.el("h2", {}, "Timetable"),
        UI.el("p", {}, "Pick a class and set the subject for each period. Changes save instantly.")),
      classSel);

    function draw() {
      grid.innerHTML = "";
      grid.append(UI.el("div", { class: "tt-cell head" }, ""));
      days.forEach(d => grid.append(UI.el("div", { class: "tt-cell head" }, d)));
      for (const p of periods) {
        grid.append(UI.el("div", { class: "tt-cell head" }, p));
        for (const d of days) {
          const cell = UI.el("div", { class: "tt-cell", role: "cell" });
          const slot = DB.timetable.find(t => t.class === classSel.value && t.day === d && t.period === p);
          const sel = UI.el("select", { "aria-label": d + " " + p + " subject" },
            UI.el("option", { value: "" }, "— free —"),
            subjectOptions().map(s => UI.el("option", { value: s }, s)));
          sel.value = slot ? slot.subject : "";
          sel.addEventListener("change", () => {
            DB.timetable = DB.timetable.filter(t => !(t.class === classSel.value && t.day === d && t.period === p));
            if (sel.value) {
              const teacher = DB.teachers.find(t => t.subject === sel.value);
              DB.timetable.push({ id: "tt" + Date.now(), class: classSel.value, day: d, period: p, subject: sel.value, teacher: teacher ? teacher.name : "Unassigned" });
            }
            Store.save(DB);
            UI.toast("Timetable updated");
          });
          cell.append(sel);
          grid.append(cell);
        }
      }
    }
    classSel.addEventListener("change", draw);
    main.append(container, grid);
    draw();
  }

  /* ---------- Marks & result cards ---------- */
  function renderMarks(main) {
    const examSel = UI.el("select", { class: "role-select", "aria-label": "Choose exam" },
      DB.exams.map(e => UI.el("option", { value: e.name }, e.name + " — " + e.term)));

    const head = UI.el("div", { class: "module-head" },
      UI.el("div", {},
        UI.el("h2", {}, "Marks and result cards"),
        UI.el("p", {}, "Enter scores per exam, then generate a result card for any student.")),
      UI.el("div", { class: "toolbar" }, examSel,
        UI.el("button", { class: "btn", onclick: addMark }, "Add mark"),
        UI.el("button", { class: "btn btn-primary", onclick: resultCard }, "Result card")));

    const tableWrap = UI.el("div", { class: "table-wrap" });

    function addMark() {
      UI.formModal({
        title: "Add mark",
        fields: [
          { key: "student", label: "Student", type: "select", options: DB.students.map(s => s.name), required: true },
          { key: "subject", label: "Subject", type: "select", options: subjectOptions(), required: true },
          { key: "score", label: "Score (0–100)", type: "number", required: true },
        ],
        values: { exam: examSel.value },
        onSubmit(v) {
          DB.marks.push({ id: "m" + Date.now(), exam: examSel.value, student: v.student, subject: v.subject, score: v.score });
          Store.save(DB);
          UI.toast("Mark saved");
          draw();
        },
      });
    }

    function resultCard() {
      UI.formModal({
        title: "Generate result card",
        fields: [{ key: "student", label: "Student", type: "select", options: DB.students.map(s => s.name), required: true }],
        values: {},
        onSubmit(v) {
          const rows = DB.marks.filter(m => m.student === v.student && m.exam === examSel.value);
          if (!rows.length) { UI.toast("No marks recorded for this student in this exam.", true); return; }
          const total = rows.reduce((n, m) => n + Number(m.score), 0);
          const avg = Math.round(total / rows.length);
          const grade = avg >= 75 ? "A" : avg >= 60 ? "B" : avg >= 50 ? "C" : avg >= 40 ? "D" : "F";
          const overlay = UI.el("div", { class: "overlay" });
          const list = UI.el("ul", { class: "att-list" });
          for (const m of rows) {
            list.append(UI.el("div", { class: "att-row" },
              UI.el("div", { class: "who" }, UI.el("strong", {}, m.subject)),
              UI.el("span", {}, m.score + " / 100")));
          }
          list.append(UI.el("div", { class: "att-row" },
            UI.el("div", { class: "who" }, UI.el("strong", {}, "Average")),
            UI.el("span", { class: "badge " + (avg >= 50 ? "ok" : "err") }, avg + "% — grade " + grade)));
          const modal = UI.el("div", { class: "modal", role: "dialog", "aria-modal": "true", "aria-label": "Result card" },
            UI.el("h2", {}, "Result card — " + v.student),
            UI.el("p", {}, examSel.value),
            list,
            UI.el("div", { class: "modal-actions" },
              UI.el("button", { class: "btn btn-primary", onclick: () => overlay.remove() }, "Close")));
          overlay.addEventListener("click", (e) => { if (e.target === overlay) overlay.remove(); });
          overlay.append(modal);
          document.getElementById("modalRoot").append(overlay);
        },
      });
    }

    function draw() {
      tableWrap.innerHTML = "";
      const list = DB.marks.filter(m => m.exam === examSel.value);
      if (!list.length) {
        tableWrap.append(UI.el("p", { class: "empty" }, "No marks for this exam yet. Use Add mark."));
        return;
      }
      const tbody = UI.el("tbody");
      for (const m of list) {
        const delBtn = UI.el("button", {
          class: "icon-btn", "aria-label": "Delete mark",
          onclick: () => {
            UI.confirm("Delete this mark?", () => {
              DB.marks = DB.marks.filter(x => x !== m); Store.save(DB); draw(); UI.toast("Mark deleted");
            });
          },
        }, UI.el("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "currentColor", "aria-hidden": "true" }, UI.el("path", { d: TRASH })));
        tbody.append(UI.el("tr", {},
          UI.el("td", {}, m.student),
          UI.el("td", {}, m.subject),
          UI.el("td", {}, m.score),
          UI.el("td", {}, UI.el("span", { class: "badge " + (Number(m.score) >= 50 ? "ok" : "err") }, Number(m.score) >= 50 ? "Pass" : "Fail")),
          UI.el("td", { class: "actions" }, delBtn)));
      }
      tableWrap.append(UI.el("table", {},
        UI.el("thead", {}, UI.el("tr", {},
          UI.el("th", {}, "Student"), UI.el("th", {}, "Subject"), UI.el("th", {}, "Score"), UI.el("th", {}, "Result"), UI.el("th", {}, "Actions"))),
        tbody));
    }

    examSel.addEventListener("change", draw);
    main.append(head, tableWrap);
    draw();
  }

  window.MODULES.push(
    {
      key: "classes", title: "Classes", roles: ["admin", "teacher", "student", "parent"],
      icon: icon("M4 5h16v2H4zm0 6h16v2H4zm0 6h16v2H4z"),
      render: crud("Classes and sections", "Each class with its sections.", "class",
        [{ key: "name", label: "Class" }, { key: "sections", label: "Sections" }],
        [{ key: "name", label: "Class name", required: true }, { key: "sections", label: "Sections (comma separated)" }], "classes"),
    },
    {
      key: "subjects", title: "Subjects", roles: ["admin", "teacher", "student"],
      icon: icon("M4 4h16v4H4zm0 6h16v10H4zm2 2v6h5v-6zm9 0h3v2h-3zm0 4h3v2h-3z"),
      render: crud("Subjects", "Subjects taught across the school.", "subject",
        [{ key: "name", label: "Subject" }, { key: "code", label: "Code" }],
        [{ key: "name", label: "Subject name", required: true }, { key: "code", label: "Code", required: true }], "subjects"),
    },
    {
      key: "timetable", title: "Timetable", roles: ["admin", "teacher", "student", "parent"],
      icon: icon("M7 2v2H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3V2h-2v2H9V2zm12 8v10H5V10zM7 12v2h2v-2zm4 0v2h2v-2zm4 0v2h2v-2z"),
      render: renderTimetable,
    },
    {
      key: "homework", title: "Homework", roles: ["admin", "teacher", "student", "parent"],
      icon: icon("M19 2H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-9 4h7v2h-7zm0 4h7v2h-7zm0 4h5v2h-5zM4 6H2v14a2 2 0 0 0 2 2h14v-2H4z"),
      render: crud("Homework", "Assignments with class, subject and due date.", "homework",
        [{ key: "title", label: "Title" }, { key: "class", label: "Class" }, { key: "subject", label: "Subject" }, { key: "due", label: "Due" }],
        [
          { key: "title", label: "Title", required: true },
          { key: "class", label: "Class", type: "select", options: classOptions(), required: true },
          { key: "subject", label: "Subject", type: "select", options: subjectOptions(), required: true },
          { key: "due", label: "Due date", type: "date", required: true },
        ], "homework"),
    },
    {
      key: "exams", title: "Exams", roles: ["admin", "teacher", "student"],
      icon: icon("M9 2h6v2h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4zm2 4v3h2V6h-2zm-5 6h12v8H6z"),
      render: crud("Exams", "Exam sittings per term.", "exam",
        [{ key: "name", label: "Exam" }, { key: "term", label: "Term" }],
        [
          { key: "name", label: "Exam name", required: true },
          { key: "term", label: "Term", type: "select", options: ["First Term 2025/26", "Second Term 2025/26", "Third Term 2025/26"], required: true },
        ], "exams"),
    },
    {
      key: "marks", title: "Marks", roles: ["admin", "teacher"],
      icon: icon("M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm2 5v2h10V8zm0 4v2h7v-2zm0 4v2h4v-2z"),
      render: renderMarks,
    }
  );
})();