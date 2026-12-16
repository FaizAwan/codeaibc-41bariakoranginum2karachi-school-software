/* finance.js — Fee structures, Challans, Payments, Scholarships. */
(function () {
  const icon = (d) => () => UI.el("svg", { viewBox: "0 0 24 24", width: "18", height: "18", "aria-hidden": "true", fill: "currentColor" }, UI.el("path", { d }));
  const classOptions = () => DB.classes.map(c => c.name);
  const naira = (v) => "₦" + Number(v || 0).toLocaleString();

  const TRASH = "M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z";

  function crud(title, desc, item, columns, fields, collection, format) {
    return function (main) {
      UI.renderCRUD(main, { collection, itemName: item, title, description: desc, columns, fields, format });
    };
  }

  /* ---------- Challans with generate action ---------- */
  function renderChallans(main) {
    const head = UI.el("div", { class: "module-head" },
      UI.el("div", {},
        UI.el("h2", {}, "Fee challans"),
        UI.el("p", {}, "Monthly fee slips. Generate them from the fee structure, then record payment.")),
      UI.el("button", { class: "btn btn-primary", onclick: generate }, "Generate challans"));

    function generate() {
      UI.formModal({
        title: "Generate challans",
        fields: [
          { key: "class", label: "Class", type: "select", options: classOptions(), required: true },
          { key: "month", label: "Month label", required: true },
        ],
        values: { month: "February 2026" },
        onSubmit(v) {
          const fs = DB.feeStructures.find(f => f.class === v.class);
          const amount = fs ? Number(fs.tuition) + Number(fs.other) : 50000;
          const students = DB.students.filter(s => s.class === v.class);
          if (!students.length) { UI.toast("No students in that class.", true); return; }
          let made = 0;
          for (const s of students) {
            if (DB.challans.some(c => c.student === s.name && c.month === v.month)) continue;
            DB.challans.push({ id: "ch" + Date.now() + made, student: s.name, month: v.month, amount: String(amount), status: "Unpaid" });
            made++;
          }
          Store.save(DB);
          UI.toast(made + " challan(s) generated at " + naira(amount) + " each");
          draw();
        },
      });
    }

    const tableWrap = UI.el("div", { class: "table-wrap" });

    function draw() {
      tableWrap.innerHTML = "";
      if (!DB.challans.length) {
        tableWrap.append(UI.el("p", { class: "empty" }, "No challans yet. Use Generate challans."));
        return;
      }
      const tbody = UI.el("tbody");
      for (const c of DB.challans) {
        const actions = UI.el("td", { class: "actions" });
        if (c.status === "Unpaid") {
          actions.append(UI.el("button", { class: "btn", onclick: () => pay(c) }, "Record payment"));
        } else {
          actions.append(UI.el("span", { class: "badge ok" }, "Settled"));
        }
        actions.append(UI.el("button", {
          class: "icon-btn", "aria-label": "Delete challan",
          onclick: () => {
            UI.confirm("Delete this challan?", () => {
              DB.challans = DB.challans.filter(x => x !== c); Store.save(DB); draw(); UI.toast("Challan deleted");
            });
          },
        }, UI.el("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "currentColor", "aria-hidden": "true" }, UI.el("path", { d: TRASH }))));
        tbody.append(UI.el("tr", {},
          UI.el("td", {}, c.student),
          UI.el("td", {}, c.month),
          UI.el("td", {}, naira(c.amount)),
          UI.el("td", {}, UI.el("span", { class: "badge " + (c.status === "Paid" ? "ok" : "warn") }, c.status)),
          actions));
      }
      tableWrap.append(UI.el("table", {},
        UI.el("thead", {}, UI.el("tr", {},
          UI.el("th", {}, "Student"), UI.el("th", {}, "Month"), UI.el("th", {}, "Amount"), UI.el("th", {}, "Status"), UI.el("th", {}, "Actions"))),
        tbody));
    }

    function pay(c) {
      UI.formModal({
        title: "Record payment",
        fields: [
          { key: "method", label: "Method", type: "select", options: ["Cash", "Bank transfer", "Card", "POS"], required: true },
          { key: "date", label: "Date", type: "date", required: true },
        ],
        values: { date: new Date().toISOString().slice(0, 10) },
        onSubmit(v) {
          c.status = "Paid";
          DB.payments.push({ id: "pay" + Date.now(), challan: c.id, student: c.student, amount: c.amount, method: v.method, date: v.date });
          Store.save(DB);
          UI.toast("Payment recorded for " + c.student);
          draw();
        },
      });
    }

    main.append(head, tableWrap);
    draw();
  }

  window.MODULES = window.MODULES || [];
  window.MODULES.push(
    {
      key: "feeStructures", title: "Fee structures", roles: ["admin"],
      icon: icon("M11.8 2 3 6.5v2l16-8V20h2V5zM3 10v9a3 3 0 0 0 3 3h6v-9H6v-2H3zm9 3v9h9v-9z"),
      render: crud("Fee structures", "Tuition and other charges per class.", "fee structure",
        [{ key: "class", label: "Class" }, { key: "tuition", label: "Tuition" }, { key: "other", label: "Other charges" }],
        [
          { key: "class", label: "Class", type: "select", options: classOptions(), required: true },
          { key: "tuition", label: "Tuition (₦)", type: "number", required: true },
          { key: "other", label: "Other charges (₦)", type: "number" },
        ], "feeStructures",
        (row, key) => key === "tuition" || key === "other" ? naira(row[key]) : undefined),
    },
    {
      key: "challans", title: "Fee challans", roles: ["admin", "parent"],
      icon: icon("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm-7 9h10v2H7zm0 4h10v2H7zm0-8h4v2H7z"),
      render: renderChallans,
    },
    {
      key: "payments", title: "Payments", roles: ["admin"],
      icon: icon("M2 5h20v14H2zm2 4v8h16V9zm2 2h5v4H6zm7 0h5v2h-5zm0 3h5v1h-5z"),
      render: crud("Fee payments", "Receipts for every payment received.", "payment",
        [{ key: "student", label: "Student" }, { key: "amount", label: "Amount" }, { key: "method", label: "Method" }, { key: "date", label: "Date" }],
        [
          { key: "student", label: "Student", type: "select", options: DB.students.map(s => s.name), required: true },
          { key: "amount", label: "Amount (₦)", type: "number", required: true },
          { key: "method", label: "Method", type: "select", options: ["Cash", "Bank transfer", "Card", "POS"], required: true },
          { key: "date", label: "Date", type: "date", required: true },
        ], "payments",
        (row, key) => key === "amount" ? naira(row[key]) : undefined),
    },
    {
      key: "scholarships", title: "Scholarships", roles: ["admin"],
      icon: icon("M12 2 9.5 8.5 3 9.3l4.7 4.6L6.5 21 12 17.8 17.5 21l-1.2-7.1L21 9.3l-6.5-.8z"),
      render: crud("Scholarships and discounts", "Fee relief awarded to students.", "scholarship",
        [{ key: "student", label: "Student" }, { key: "type", label: "Type" }, { key: "percent", label: "Discount" }],
        [
          { key: "student", label: "Student", type: "select", options: DB.students.map(s => s.name), required: true },
          { key: "type", label: "Type", type: "select", options: ["Merit scholarship", "Need-based scholarship", "Sibling discount", "Staff child discount"], required: true },
          { key: "percent", label: "Discount %", type: "number", required: true },
        ], "scholarships",
        (row, key) => key === "percent" ? row[key] + "%" : undefined),
    }
  );
})();