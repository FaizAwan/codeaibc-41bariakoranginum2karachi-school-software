/* operations.js — Student attendance, Staff attendance, Library, Transport. */
(function () {
  const icon = (d) => () => UI.el("svg", { viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true", fill: "currentColor" }, UI.el("path", { d }));
  const today = () => new Date().toISOString().slice(0, 10);

  /* Shared attendance renderer: list of people, P/A/L segmented control */
  function attendanceView({ title, description, people, storeKey, idKey, subKey }) {
    return function (main) {
      const dateInput = UI.el("input", { class: "search", type: "date", value: today(), "aria-label": "Attendance date" });
      const head = UI.el("div", { class: "module-head" },
        UI.el("div", {},
          UI.el("h2", {}, title),
          UI.el("p", {}, description)),
        dateInput);
      const list = UI.el("div", { class: "att-list" });
      const summary = UI.el("p", { style: "color:var(--muted)" });

      function key() { return dateInput.value || today(); }

      function draw() {
        DB[storeKey][key()] = DB[storeKey][key()] || {};
        const marks = DB[storeKey][key()];
        list.innerHTML = "";
        for (const p of people()) {
          const mark = marks[p.id] || "";
          const seg = UI.el("div", { class: "seg", role: "group", "aria-label": "Attendance for " + p.name });
          [["P", "Present"], ["A", "Absent"], ["L", "Late"]].forEach(([code, label]) => {
            const b = UI.el("button", {
              class: (mark === code ? "on " : "") + code.toLowerCase(),
              "aria-label": label + " — " + p.name,
              "aria-pressed": String(mark === code),
              onclick: () => { marks[p.id] = code; Store.save(DB); draw(); },
            }, code);
            seg.append(b);
          });
          list.append(UI.el("div", { class: "att-row" },
            UI.el("div", { class: "who" },
              UI.el("strong", {}, p.name),
              UI.el("span", {}, p[subKey])),
            seg));
        }
        const vals = Object.values(marks);
        const present = vals.filter(v => v === "P").length;
        const total = people().length;
        summary.textContent = `${present} of ${total} marked present on ${key()} — ${total - vals.length} not yet marked.`;
      }

      dateInput.addEventListener("change", draw);
      main.append(head, summary, list);
      draw();
    };
  }

  window.MODULES = window.MODULES || [];
  window.MODULES.push(
    {
      key: "studentAttendance", title: "Student attendance", roles: ["admin", "teacher"],
      icon: icon("M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-8 0a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-3 0-6 1.5-6 4v2h12v-2c0-2.5-3-4-6-4zm8 0c-.4 0-.9 0-1.3.1 1.4 1 2.3 2.3 2.3 3.9v2h6v-2c0-2.5-3-4-7-4z"),
      render: attendanceView({
        title: "Student attendance",
        description: "Pick a date, then mark each student present, absent or late. Saves to this browser.",
        people: () => DB.students,
        storeKey: "attendance",
        subKey: "class",
      }),
    },
    {
      key: "staffAttendance", title: "Staff attendance", roles: ["admin"],
      icon: icon("M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 5v6l5 3-1 1.7-6-3.7V7z"),
      render: attendanceView({
        title: "Staff attendance",
        description: "Daily register for teaching staff.",
        people: () => DB.teachers,
        storeKey: "staffAttendance",
        subKey: "subject",
      }),
    },
    {
      key: "library", title: "Library", roles: ["admin", "teacher", "student"],
      icon: icon("M4 4h7v16H6a2 2 0 0 1-2-2zm9 0h7v14a2 2 0 0 1-2 2h-5zM6 6v10h3V6zm9 0v10h3V6z"),
      render(main) {
        UI.renderCRUD(main, {
          collection: "books", itemName: "book",
          title: "Library catalogue",
          description: "Books with copy counts and availability.",
          columns: [
            { key: "title", label: "Title" },
            { key: "author", label: "Author" },
            { key: "copies", label: "Copies" },
            { key: "available", label: "Available" },
          ],
          format(row, key) {
            if (key === "available") {
              const avail = Number(row.available || 0);
              return UI.el("span", { class: "badge " + (avail > 0 ? "ok" : "err") },
                avail > 0 ? avail + " on shelf" : "all on loan");
            }
            return undefined;
          },
          fields: [
            { key: "title", label: "Title", required: true },
            { key: "author", label: "Author", required: true },
            { key: "copies", label: "Total copies", type: "number", required: true },
            { key: "available", label: "Available copies", type: "number", required: true },
          ],
        });
      },
    },
    {
      key: "transport", title: "Transport", roles: ["admin", "parent"],
      icon: icon("M4 16c0 .9.4 1.7 1 2.2V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.8c.6-.5 1-1.3 1-2.2V6c0-3.5-3.6-4-8-4s-8 .5-8 4zm3.5 1A1.5 1.5 0 1 1 9 15.5 1.5 1.5 0 0 1 7.5 17zm9 0A1.5 1.5 0 1 1 18 15.5 1.5 1.5 0 0 1 16.5 17zM18 11H6V6h12z"),
      render(main) {
        UI.renderCRUD(main, {
          collection: "routes", itemName: "route",
          title: "Transport routes",
          description: "Bus routes with drivers, vehicles and stop counts.",
          columns: [
            { key: "name", label: "Route" },
            { key: "driver", label: "Driver" },
            { key: "vehicle", label: "Vehicle" },
            { key: "stops", label: "Stops" },
          ],
          fields: [
            { key: "name", label: "Route name", required: true },
            { key: "driver", label: "Driver", required: true },
            { key: "vehicle", label: "Vehicle", required: true },
            { key: "stops", label: "Number of stops", type: "number" },
          ],
        });
      },
    }
  );
})();