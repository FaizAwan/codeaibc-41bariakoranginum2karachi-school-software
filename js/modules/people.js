/* people.js — Students, Parents, Admissions, Teachers. */
(function () {
  const icon = (d) => () => UI.el("svg", { viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true", fill: "currentColor" }, UI.el("path", { d }));

  const classOptions = () => DB.classes.map(c => c.name);

  window.MODULES = window.MODULES || [];
  window.MODULES.push(
    {
      key: "students", title: "Students", roles: ["admin", "teacher"],
      icon: icon("M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-3.3 0-8 1.7-8 5v2h16v-2c0-3.3-4.7-5-8-5z"),
      render(main) {
        UI.renderCRUD(main, {
          collection: "students", itemName: "student",
          title: "Students",
          description: "Every enrolled student with class, section and guardian contact.",
          columns: [
            { key: "roll", label: "Roll no" },
            { key: "name", label: "Name" },
            { key: "class", label: "Class" },
            { key: "section", label: "Section" },
            { key: "parent", label: "Guardian" },
            { key: "status", label: "Status" },
          ],
          format(row, key) {
            if (key === "status") {
              return UI.el("span", { class: "badge " + (row.status === "Active" ? "ok" : "err") }, row.status);
            }
            return undefined;
          },
          fields: [
            { key: "name", label: "Full name", required: true },
            { key: "roll", label: "Roll number", required: true },
            { key: "class", label: "Class", type: "select", options: classOptions(), required: true },
            { key: "section", label: "Section", type: "select", options: ["A", "B", "C"] },
            { key: "parent", label: "Guardian name" },
            { key: "phone", label: "Guardian phone" },
            { key: "status", label: "Status", type: "select", options: ["Active", "Suspended", "Graduated"] },
          ],
        });
      },
    },
    {
      key: "parents", title: "Parents", roles: ["admin", "teacher"],
      icon: icon("M16 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm-8 0a3 3 0 1 0-3-3 3 3 0 0 0 3 3zm0 2c-2.7 0-6 1.3-6 4v2h12v-2c0-2.7-3.3-4-6-4zm8 0c-.3 0-.7 0-1 .1 1.2 1 2 2.2 2 3.9v2h6v-2c0-2.7-3.3-4-7-4z"),
      render(main) {
        UI.renderCRUD(main, {
          collection: "parents", itemName: "parent",
          title: "Parents and guardians",
          description: "Contact records linked to each student.",
          columns: [
            { key: "name", label: "Name" },
            { key: "student", label: "Student" },
            { key: "phone", label: "Phone" },
            { key: "email", label: "Email" },
          ],
          fields: [
            { key: "name", label: "Full name", required: true },
            { key: "student", label: "Student", type: "select", options: DB.students.map(s => s.name), required: true },
            { key: "phone", label: "Phone" },
            { key: "email", label: "Email", type: "email" },
          ],
        });
      },
    },
    {
      key: "admissions", title: "Admissions", roles: ["admin"],
      icon: icon("M19 3h-4.2a3 3 0 0 0-5.6 0H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-7 2a1 1 0 1 1 1 1 1 1 0 0 1-1-1zm2 14H7v-2h7zm0-4H7v-2h7zm0-4H7V9h7zm4 8h-2v-2h2zm0-4h-2v-2h2zm0-4h-2V9h2z"),
      render(main) {
        UI.renderCRUD(main, {
          collection: "admissions", itemName: "application",
          title: "Admissions pipeline",
          description: "Track applicants from form submission to acceptance.",
          columns: [
            { key: "applicant", label: "Applicant" },
            { key: "class", label: "Class applied" },
            { key: "date", label: "Applied" },
            { key: "stage", label: "Stage" },
          ],
          format(row, key) {
            if (key === "stage") {
              const cls = row.stage === "Accepted" ? "ok" : row.stage === "Rejected" ? "err" : "warn";
              return UI.el("span", { class: "badge " + cls }, row.stage);
            }
            return undefined;
          },
          fields: [
            { key: "applicant", label: "Applicant name", required: true },
            { key: "class", label: "Class", type: "select", options: classOptions(), required: true },
            { key: "date", label: "Application date", type: "date", required: true },
            { key: "stage", label: "Stage", type: "select", options: ["Form submitted", "Entrance exam", "Interview", "Accepted", "Rejected"] },
          ],
        });
      },
    },
    {
      key: "teachers", title: "Teachers", roles: ["admin"],
      icon: icon("M20 6h-2.2a3 3 0 0 0-5.6 0H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zM12 4a1.5 1.5 0 1 1-1.5 1.5A1.5 1.5 0 0 1 12 4zm4 12H8v-2h8zm0-4H8v-2h8z"),
      render(main) {
        UI.renderCRUD(main, {
          collection: "teachers", itemName: "teacher",
          title: "Teaching staff",
          description: "Staff records with subject assignment.",
          columns: [
            { key: "name", label: "Name" },
            { key: "subject", label: "Subject" },
            { key: "phone", label: "Phone" },
            { key: "status", label: "Status" },
          ],
          fields: [
            { key: "name", label: "Full name", required: true },
            { key: "subject", label: "Subject", type: "select", options: DB.subjects.map(s => s.name), required: true },
            { key: "phone", label: "Phone" },
            { key: "status", label: "Status", type: "select", options: ["Active", "On leave", "Resigned"] },
          ],
        });
      },
    }
  );
})();