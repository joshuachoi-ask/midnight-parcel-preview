const parcels = [
  {
    id: "MP-01-4827",
    contents: "Antique desk lamp",
    destination: "North Pier Office",
    weight: "4 KG",
    clue: "The return address is this warehouse.",
    scan: "Label ink predates the building.",
    anomaly: true,
    result: "The parcel has been contained."
  },
  {
    id: "MP-01-1539",
    contents: "Three wool scarves",
    destination: "Willow Street Bakery",
    weight: "2 KG",
    clue: "Seal intact. Weight and routing code match.",
    scan: "Ordinary wool and cardboard profile.",
    anomaly: false,
    result: "The delivery is safely on its way."
  },
  {
    id: "MP-01-6166",
    contents: "Porcelain bird",
    destination: "Apartment 2B",
    weight: "1 KG",
    clue: "Its shadow points toward the ceiling lights.",
    scan: "The shadow persists when the lamp is blocked.",
    anomaly: true,
    result: "Containment shutters are holding."
  },
  {
    id: "MP-01-9081",
    contents: "Replacement doorbell",
    destination: "Redwood Community Hall",
    weight: "3 KG",
    clue: "The manifest and physical seal are valid.",
    scan: "No unusual thermal or audio activity.",
    anomaly: false,
    result: "A normal parcel reaches its destination."
  }
];

let parcelIndex = 0;
let score = 0;
let lives = 3;

const $ = (selector) => document.querySelector(selector);
const overlay = $("#resultOverlay");

function renderParcel() {
  const parcel = parcels[parcelIndex % parcels.length];
  $("#parcelNumber").textContent = parcel.id;
  $("#contents").textContent = parcel.contents;
  $("#destination").textContent = parcel.destination;
  $("#weight").textContent = parcel.weight;
  $("#clue").textContent = parcel.clue;
  $("#scanClue").textContent = parcel.scan;
  $("#progressBar").style.width = `${Math.min((parcelIndex + 1) * 12.5, 100)}%`;
  $("#scoreText").textContent = `$${score}`;
  $("#livesText").textContent = lives > 0 ? "♥ ".repeat(lives).trim() : "SHIFT LOST";
}

function decide(action) {
  const parcel = parcels[parcelIndex % parcels.length];
  const correct = (action === "quarantine") === parcel.anomaly;
  overlay.classList.toggle("wrong", !correct);
  $("#resultIcon").textContent = correct ? "✓" : "×";
  $("#resultTitle").textContent = correct ? "CORRECT CALL" : "WRONG CALL";
  $("#resultCopy").textContent = correct
    ? parcel.result
    : parcel.anomaly
      ? "That parcel should never have left the desk."
      : "A normal delivery was destroyed.";

  if (correct) score += 20;
  else lives = Math.max(0, lives - 1);

  overlay.classList.add("show");
  $("#scoreText").textContent = `$${score}`;
  $("#livesText").textContent = lives > 0 ? "♥ ".repeat(lives).trim() : "SHIFT LOST";
}

document.querySelectorAll(".decision").forEach((button) => {
  button.addEventListener("click", () => decide(button.dataset.decision));
});

$("#nextParcel").addEventListener("click", () => {
  if (lives === 0) {
    score = 0;
    lives = 3;
    parcelIndex = 0;
  } else {
    parcelIndex += 1;
  }
  overlay.classList.remove("show", "wrong");
  renderParcel();
});

document.addEventListener("keydown", (event) => {
  if (overlay.classList.contains("show")) {
    if (event.key === "Enter") $("#nextParcel").click();
    return;
  }
  if (event.key === "1") decide("accept");
  if (event.key === "2") decide("quarantine");
});

function showToast(message) {
  const toast = $("#shareToast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

async function sharePreview() {
  const shareData = {
    title: "Midnight Parcel - Roblox concept",
    text: "Would you play this Roblox anomaly-inspection game with me?",
    url: window.location.href
  };

  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
    showToast("Link copied. Ask them if they'd clock in.");
  } catch {
    window.prompt("Copy this link to share:", window.location.href);
  }
}

["#shareTop", "#shareHero", "#shareBottom"].forEach((selector) => {
  $(selector).addEventListener("click", sharePreview);
});

const repo = "joshuachoi-ask/midnight-parcel-preview";
document.querySelectorAll("[data-vote]").forEach((link) => {
  const vote = link.dataset.vote;
  const title = encodeURIComponent(`[PLAYER VOTE] ${vote}`);
  const body = encodeURIComponent(
    `My vote: **${vote}**\n\nWhat grabbed me:\n\nWhat I would change or add:\n\nWho I would play with:\n`
  );
  link.href = `https://github.com/${repo}/issues/new?title=${title}&body=${body}&labels=player-vote`;
});

renderParcel();
