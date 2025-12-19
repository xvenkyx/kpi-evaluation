const employeeSelect = document.getElementById("employeeSelect");

/* ============================
   LOAD EMPLOYEES FROM JSON
============================ */
async function loadEmployees() {
  try {
    const res = await fetch("employees.json");
    const data = await res.json();

    employeeSelect.innerHTML = "";
    data.employees.forEach(emp => {
      const opt = document.createElement("option");
      opt.value = emp.id;
      opt.textContent = `${emp.name} (${emp.role})`;
      employeeSelect.appendChild(opt);
    });
  } catch (e) {
    alert("Failed to load employees.json");
    console.error(e);
  }
}

/* ============================
   LOCAL STORAGE
============================ */
function loadDB() {
  return JSON.parse(localStorage.getItem("kpiDB")) || {};
}

function saveDB(db) {
  localStorage.setItem("kpiDB", JSON.stringify(db));
}

/* ============================
   KPI CALCULATION
============================ */
function calculateKPI() {
  const inputs = document.querySelectorAll("input[type='number']");
  const scores = { delivery: [], quality: [], ownership: [], collaboration: [] };

  inputs.forEach(i => {
    scores[i.dataset.category].push(Number(i.value || 0));
  });

  const delivery = (sum(scores.delivery) / 40) * 40;
  const quality = (sum(scores.quality) / 30) * 25;
  const ownership = (sum(scores.ownership) / 30) * 20;
  const collaboration = (sum(scores.collaboration) / 30) * 15;

  const finalScore = Math.round(delivery + quality + ownership + collaboration);
  const rating = getRating(finalScore);

  saveResult(scores, finalScore, rating);
  showResult(finalScore, rating, scores);
}

function sum(arr) {
  return arr.reduce((a, b) => a + b, 0);
}

function getRating(score) {
  if (score >= 85) return "Outstanding";
  if (score >= 70) return "Strong Performer";
  if (score >= 55) return "Average";
  return "Needs Improvement";
}

/* ============================
   SAVE RESULT
============================ */
function saveResult(scores, finalScore, rating) {
  const db = loadDB();
  const empId = employeeSelect.value;
  const empLabel = employeeSelect.options[employeeSelect.selectedIndex].text;

  if (!db[empId]) db[empId] = { employee: empLabel, evaluations: [] };

  db[empId].evaluations.push({
    period: new Date().toISOString().slice(0, 7),
    scores,
    finalScore,
    rating
  });

  saveDB(db);
}

/* ============================
   UI + PDF
============================ */
function showResult(finalScore, rating, scores) {
  document.getElementById("result").classList.remove("hidden");
  document.getElementById("pdfBtn").classList.remove("hidden");

  document.getElementById("finalScore").innerText = `${finalScore} / 100`;
  document.getElementById("rating").innerText = rating;

  document.getElementById("pEmployee").innerText =
    employeeSelect.options[employeeSelect.selectedIndex].text;

  document.getElementById("pPeriod").innerText =
    new Date().toISOString().slice(0, 7);

  document.getElementById("pDelivery").innerText = sum(scores.delivery) + " / 40";
  document.getElementById("pQuality").innerText = sum(scores.quality) + " / 30";
  document.getElementById("pOwnership").innerText = sum(scores.ownership) + " / 30";
  document.getElementById("pCollaboration").innerText = sum(scores.collaboration) + " / 30";
  document.getElementById("pFinal").innerText = finalScore;
  document.getElementById("pRating").innerText = rating;
}

function exportPDF() {
  document.getElementById("printArea").style.display = "block";
  window.print();
  document.getElementById("printArea").style.display = "none";
}

/* INIT */
loadEmployees();
