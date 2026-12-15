// ⚠️⚠️⚠️ REPLACE THESE TWO LINES WITH YOUR REAL VALUES ⚠️⚠️⚠️
// Get them from: Supabase Dashboard → Settings → API
const SUPABASE_URL = "https://qfgbruxmhcqhsuwkpslk.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_n_UttSEJVn8nB1nkEFZghQ_AIJwDWjD";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function loadData() {
  const status = document.getElementById("status");

  const { data: marks, error } = await supabaseClient
    .from("marks")
    .select(`
      marks,
      exam_type,
      students (name, class, gender),
      subjects (subject_name)
    `);

  if (error) {
    status.textContent = "❌ Error: " + error.message;
    console.error(error);
    return;
  }

  if (!marks || marks.length === 0) {
    status.textContent = "⚠️ No data found. Run the SQL seed in Supabase.";
    return;
  }

  status.textContent = `✅ Loaded ${marks.length} records from Supabase`;

  const rows = marks.map(m => ({
    marks: m.marks,
    exam_type: m.exam_type,
    name: m.students?.name,
    class: m.students?.class,
    gender: m.students?.gender,
    subject: m.subjects?.subject_name,
  }));

  drawChart1(rows);
  drawChart2(rows);
  drawChart3(rows);
  drawChart4(rows);
  drawChart5(rows);
  drawChart6(rows);
  drawChart7(rows);
  drawChart8(rows);
}

function groupAvg(rows, key) {
  const map = {};
  rows.forEach(r => {
    if (!r[key]) return;
    if (!map[r[key]]) map[r[key]] = { sum: 0, count: 0 };
    map[r[key]].sum += r.marks;
    map[r[key]].count += 1;
  });
  return Object.fromEntries(
    Object.entries(map).map(([k, v]) => [k, +(v.sum / v.count).toFixed(1)])
  );
}

function drawChart1(rows) {
  const avgs = groupAvg(rows, "subject");
  const sorted = Object.entries(avgs).sort((a, b) => a[1] - b[1]);
  new Chart(document.getElementById("chart1"), {
    type: "bar",
    data: {
      labels: sorted.map(x => x[0]),
      datasets: [{ label: "Avg Marks", data: sorted.map(x => x[1]), backgroundColor: "#3b82f6" }],
    },
  });
}

function drawChart2(rows) {
  const avgs = groupAvg(rows, "name");
  const top5 = Object.entries(avgs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  new Chart(document.getElementById("chart2"), {
    type: "bar",
    data: {
      labels: top5.map(x => x[0]),
      datasets: [{ label: "Avg Marks", data: top5.map(x => x[1]), backgroundColor: "#22c55e" }],
    },
    options: { indexAxis: "y" },
  });
}

function drawChart3(rows) {
  const bins = [0, 0, 0, 0, 0];
  rows.forEach(r => {
    if (r.marks < 40) bins[0]++;
    else if (r.marks < 60) bins[1]++;
    else if (r.marks < 75) bins[2]++;
    else if (r.marks < 90) bins[3]++;
    else bins[4]++;
  });
  new Chart(document.getElementById("chart3"), {
    type: "bar",
    data: {
      labels: ["<40", "40-59", "60-74", "75-89", "90+"],
      datasets: [{ label: "Count", data: bins, backgroundColor: "#f97316" }],
    },
  });
}

function drawChart4(rows) {
  const avgs = groupAvg(rows, "class");
  new Chart(document.getElementById("chart4"), {
    type: "bar",
    data: {
      labels: Object.keys(avgs),
      datasets: [{ label: "Avg Marks", data: Object.values(avgs), backgroundColor: "#a855f7" }],
    },
  });
}

function drawChart5(rows) {
  let pass = 0, fail = 0;
  rows.forEach(r => (r.marks >= 40 ? pass++ : fail++));
  new Chart(document.getElementById("chart5"), {
    type: "doughnut",
    data: {
      labels: ["Pass", "Fail"],
      datasets: [{ data: [pass, fail], backgroundColor: ["#16a34a", "#dc2626"] }],
    },
  });
}

function drawChart6(rows) {
  const exams = ["Quiz", "Midterm", "Final"];
  const avgs = exams.map(e => {
    const subset = rows.filter(r => r.exam_type === e);
    if (!subset.length) return 0;
    return +(subset.reduce((s, r) => s + r.marks, 0) / subset.length).toFixed(1);
  });
  new Chart(document.getElementById("chart6"), {
    type: "bar",
    data: {
      labels: exams,
      datasets: [{ label: "Avg Marks", data: avgs, backgroundColor: "#0ea5e9" }],
    },
  });
}

function drawChart7(rows) {
  const avgs = groupAvg(rows, "gender");
  new Chart(document.getElementById("chart7"), {
    type: "bar",
    data: {
      labels: Object.keys(avgs).map(g => g === "M" ? "Male" : "Female"),
      datasets: [{ label: "Avg Marks", data: Object.values(avgs), backgroundColor: ["#ec4899", "#6366f1"] }],
    },
  });
}

function drawChart8(rows) {
  const subjects = [...new Set(rows.map(r => r.subject))].sort();
  const exams = ["Quiz", "Midterm", "Final"];
  const colors = ["#f59e0b", "#3b82f6", "#10b981"];

  const datasets = exams.map((exam, i) => ({
    label: exam,
    data: subjects.map(sub => {
      const subset = rows.filter(r => r.subject === sub && r.exam_type === exam);
      if (!subset.length) return 0;
      return +(subset.reduce((s, r) => s + r.marks, 0) / subset.length).toFixed(1);
    }),
    backgroundColor: colors[i],
  }));

  new Chart(document.getElementById("chart8"), {
    type: "bar",
    data: { labels: subjects, datasets },
    options: {
      plugins: { legend: { position: "bottom" } },
      scales: { x: { ticks: { maxRotation: 30, minRotation: 0 } } },
    },
  });
}

loadData();
