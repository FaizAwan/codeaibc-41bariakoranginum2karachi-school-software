/* app.js — router, sidebar, roles, dashboard. */
(function () {
  const App = {
    role: "admin",

    groups: [
      { label: "People", keys: ["students", "parents", "admissions", "teachers"] },
      { label: "Academics", keys: ["classes", "subjects", "timetable", "homework", "exams", "marks"] },
      { label: "Finance", keys: ["feeStructures", "challans", "payments", "scholarships"] },
      { label: "Operations", keys: ["studentAttendance", "staffAttendance", "library", "transport"] },
    ],

    visible() {
      return window.MODULES.filter(m => m.roles.includes(App.role));
    },

    renderNav() {
      const nav = document.getElementById("nav");
      nav.innerHTML = "";
      for (const g of App.groups) {
        const mods = App.visible().filter(m => g.keys.includes(m.key));
        if (!mods.length) continue;
        nav.append(UI.el("div", { class: "nav-group" }, g.label));
        for (const m of mods) {
          nav.append(UI.el("a", { href: "#/" + m.key, "data-key": m.key },
            m.icon(), m.title));
        }
      }
      const active = location.hash.replace("#/", "") || "dashboard";
      nav.querySelectorAll("a").forEach(a =>
        a.classList.toggle("active", a.dataset.key === active));
    },

    render() {
      const main = document.getElementById("main");
      const pageTitle = document.getElementById("pageTitle");
      main.innerHTML = "";
      const key = location.hash.replace("#/", "");
      const mod = App.visible().find(m => m.key === key);
      if (mod) {
        pageTitle.textContent = mod.title;
        document.title = mod.title + " — CloudiSchool";
        mod.render(main);
      } else {
        pageTitle.textContent = "Dashboard";
        App.renderDashboard(main);
      }
      App.renderNav();
      main.focus({ preventScroll: true });
    },

    renderDashboard(main) {
      const kpis = [
        ["Students", DB.students.length, "enrolled this term"],
        ["Teachers", DB.teachers.length, "on staff"],
        ["Fee challans", DB.challans.filter(c => c.status === "Unpaid").length, "awaiting payment"],
        ["Library books", DB.books.reduce((n, b) => n + Number(b.copies || 0), 0), "copies in catalogue"],
      ];
      const kpiRow = UI.el("div", { class: "kpis" },
        kpis.map(([label, num, sub]) =>
          UI.el("div", { class: "kpi" },
            UI.el("h3", {}, label),
            UI.el("div", { class: "num" }, String(num)),
            UI.el("div", { class: "sub" }, sub))));

      const grid = UI.el("div", { class: "dash-grid" },
        UI.el("div", { class: "card" },
          UI.el("h2", {}, "Homework due soon"),
          UI.el("ul", {}, DB.homework.map(h =>
            UI.el("li", {}, UI.el("span", {}, h.title + " — " + h.class),
              UI.el("span", {}, "due " + h.due))))),
        UI.el("div", { class: "card" },
          UI.el("h2", {}, "Recent admissions"),
          UI.el("ul", {}, DB.admissions.map(a =>
            UI.el("li", {}, UI.el("span", {}, a.applicant + " — " + a.class),
              UI.el("span", {}, a.stage))))),
        UI.el("div", { class: "card" },
          UI.el("h2", {}, "Unpaid challans"),
          UI.el("ul", {}, DB.challans.filter(c => c.status === "Unpaid").map(c =>
            UI.el("li", {}, UI.el("span", {}, c.student + " — " + c.month),
            UI.el("span", {}, "₦" + Number(c.amount).toLocaleString()))))));

      main.append(
        UI.el("div", { class: "module-head" },
          UI.el("div", {},
            UI.el("h2", {}, "Good day — here is the school at a glance"),
            UI.el("p", {}, "Demo data is stored in this browser only. Use the sidebar to open any module, and the role selector to view the workspace as admin, teacher, student or parent."))),
        kpiRow, grid,
        UI.el("p", { style: "color:var(--muted);font-size:13px" },
          "Demo data — these figures are sample records, not real school figures. ",
          UI.el("button", { class: "btn", onclick: () => UI.confirm("Reset all demo data in this browser?", () => Store.reset()) }, "Reset demo data")));
    },

    boot() {
      window.MODULES = window.MODULES || [];

      const sidebar = document.getElementById("sidebar");
      const menuBtn = document.getElementById("menuBtn");
      menuBtn.addEventListener("click", () => {
        const open = sidebar.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      document.getElementById("main").addEventListener("click", () => sidebar.classList.remove("open"));

      document.getElementById("roleSelect").addEventListener("change", (e) => {
        App.role = e.target.value;
        const visible = App.visible().map(m => m.key);
        if (!visible.includes(location.hash.replace("#/", ""))) location.hash = "";
        App.render();
      });

      window.addEventListener("hashchange", () => App.render());
      App.render();
    },
  };

  window.App = App;
  document.addEventListener("DOMContentLoaded", App.boot);
})();