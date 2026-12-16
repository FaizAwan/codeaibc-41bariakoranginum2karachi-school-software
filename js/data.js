/* data.js — localStorage store + demo seed. Data lives only in this browser. */
(function () {
  const KEY = "cloudischool.v1";

  const seed = {
    classes: [
      { id: "c1", name: "Grade 6", sections: "A, B" },
      { id: "c2", name: "Grade 7", sections: "A" },
      { id: "c3", name: "Grade 8", sections: "A, B" },
      { id: "c4", name: "Grade 9", sections: "A" },
      { id: "c5", name: "Grade 10", sections: "A" },
    ],
    subjects: [
      { id: "s1", name: "Mathematics", code: "MATH" },
      { id: "s2", name: "English", code: "ENG" },
      { id: "s3", name: "Science", code: "SCI" },
      { id: "s4", name: "History", code: "HIST" },
      { id: "s5", name: "Computer Studies", code: "CS" },
    ],
    students: [
      { id: "st1", name: "Amina Yusuf", class: "Grade 6", section: "A", roll: "6A-01", parent: "Halima Yusuf", phone: "0801 234 5678", status: "Active" },
      { id: "st2", name: "Daniel Okoro", class: "Grade 6", section: "A", roll: "6A-02", parent: "Grace Okoro", phone: "0802 345 6789", status: "Active" },
      { id: "st3", name: "Sara Khan", class: "Grade 7", section: "A", roll: "7A-01", parent: "Imran Khan", phone: "0803 456 7890", status: "Active" },
      { id: "st4", name: "Tobi Adeyemi", class: "Grade 8", section: "B", roll: "8B-01", parent: "Bola Adeyemi", phone: "0804 567 8901", status: "Active" },
      { id: "st5", name: "Leila Haddad", class: "Grade 9", section: "A", roll: "9A-01", parent: "Nadia Haddad", phone: "0805 678 9012", status: "Suspended" },
    ],
    parents: [
      { id: "p1", name: "Halima Yusuf", student: "Amina Yusuf", phone: "0801 234 5678", email: "halima@example.com" },
      { id: "p2", name: "Grace Okoro", student: "Daniel Okoro", phone: "0802 345 6789", email: "grace@example.com" },
      { id: "p3", name: "Imran Khan", student: "Sara Khan", phone: "0803 456 7890", email: "imran@example.com" },
    ],
    admissions: [
      { id: "ad1", applicant: "Zainab Bello", class: "Grade 6", date: "2026-01-12", stage: "Interview" },
      { id: "ad2", applicant: "Peter Mensah", class: "Grade 8", date: "2026-01-15", stage: "Form submitted" },
      { id: "ad3", applicant: "Fatima Sani", class: "Grade 7", date: "2026-01-18", stage: "Accepted" },
    ],
    teachers: [
      { id: "t1", name: "Mr. Kelechi Nwosu", subject: "Mathematics", phone: "0701 111 2222", status: "Active" },
      { id: "t2", name: "Mrs. Rita Bello", subject: "English", phone: "0702 333 4444", status: "Active" },
      { id: "t3", name: "Mr. Samuel Dada", subject: "Science", phone: "0703 555 6666", status: "Active" },
      { id: "t4", name: "Ms. Ngozi Eze", subject: "History", phone: "0704 777 8888", status: "On leave" },
    ],
    timetable: [], // filled below: { class, day, period, subject, teacher }
    homework: [
      { id: "h1", title: "Fractions worksheet", class: "Grade 6", subject: "Mathematics", due: "2026-02-02" },
      { id: "h2", title: "Book report: Things Fall Apart", class: "Grade 8", subject: "English", due: "2026-02-05" },
    ],
    exams: [
      { id: "e1", name: "First Term Mid-Term", term: "First Term 2025/26" },
      { id: "e2", name: "First Term Final", term: "First Term 2025/26" },
    ],
    marks: [ // { examId, studentId, subject, score }
      { id: "m1", exam: "First Term Mid-Term", student: "Amina Yusuf", subject: "Mathematics", score: "88" },
      { id: "m2", exam: "First Term Mid-Term", student: "Amina Yusuf", subject: "English", score: "76" },
      { id: "m3", exam: "First Term Mid-Term", student: "Daniel Okoro", subject: "Mathematics", score: "64" },
    ],
    feeStructures: [
      { id: "f1", class: "Grade 6", tuition: "45000", other: "5000" },
      { id: "f2", class: "Grade 7", tuition: "48000", other: "5000" },
      { id: "f3", class: "Grade 8", tuition: "52000", other: "6000" },
    ],
    challans: [
      { id: "ch1", student: "Amina Yusuf", month: "January 2026", amount: "50000", status: "Unpaid" },
      { id: "ch2", student: "Sara Khan", month: "January 2026", amount: "53000", status: "Paid" },
    ],
    payments: [
      { id: "pay1", challan: "ch2", student: "Sara Khan", amount: "53000", method: "Bank transfer", date: "2026-01-20" },
    ],
    scholarships: [
      { id: "sc1", student: "Tobi Adeyemi", type: "Merit scholarship", percent: "40" },
      { id: "sc2", student: "Leila Haddad", type: "Sibling discount", percent: "15" },
    ],
    books: [
      { id: "b1", title: "New General Mathematics 6", author: "M.F. Macrae", copies: "12", available: "8" },
      { id: "b2", title: "Effective English Grammar", author: "A. Ogunyemi", copies: "10", available: "10" },
      { id: "b3", title: "Basic Science for Junior Schools", author: "S. Nwabuoku", copies: "6", available: "3" },
    ],
    routes: [
      { id: "r1", name: "Route A — Ikeja loop", driver: "Musa Danladi", vehicle: "Bus 01 (KA-45-AA)", stops: "6" },
      { id: "r2", name: "Route B — Yaba loop", driver: "Chinedu Obi", vehicle: "Bus 02 (KA-67-BC)", stops: "4" },
    ],
    attendance: {}, // "YYYY-MM-DD|class" -> { studentId: "P"|"A"|"L" }
    staffAttendance: {}, // "YYYY-MM-DD" -> { teacherId: "P"|"A"|"L" }
  };

  // seed a simple timetable for Grade 6
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
  const subs = ["Mathematics", "English", "Science", "History", "Computer Studies"];
  days.forEach((day, di) => {
    for (let p = 1; p <= 5; p++) {
      seed.timetable.push({
        id: "tt" + day + p,
        class: "Grade 6",
        day,
        period: "P" + p,
        subject: subs[(di + p) % 5],
        teacher: "Mr. Kelechi Nwosu",
      });
    }
  });

  const Store = {
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) { /* corrupt data: reseed */ }
      localStorage.setItem(KEY, JSON.stringify(seed));
      return JSON.parse(JSON.stringify(seed));
    },
    save(db) {
      try { localStorage.setItem(KEY, JSON.stringify(db)); }
      catch (e) { UI.toast("Could not save (storage full or blocked)", true); }
    },
    reset() {
      localStorage.removeItem(KEY);
      location.reload();
    },
  };

  window.DB = Store.load();
  window.Store = Store;
})();