//Launcher 

// getElementById reference:
// https://www.w3schools.com/jsref/met_document_getelementbyid.asp
function getSettings() {
  let playerName = document.getElementById("playerName").value.trim();

  // prompt reference:
  // https://www.w3schools.com/jsref/met_win_prompt.asp
  if (playerName === "") {
    playerName = prompt("Enter your name");
  }

  let difficulty = document.getElementById("difficulty").value;
  let mazeSize = document.getElementById("mazeSize").value;

  // querySelector reference:
  // https://www.w3schools.com/jsref/met_document_queryselector.asp
  let themeChoice = document.querySelector("input[name='theme']:checked");
  let theme = themeChoice ? themeChoice.value : "jungle";

  // safe checkbox handling
  let showPathHint = document.getElementById("showPathHint")?.checked || false;
  let showTrapWarning = document.getElementById("showTrapWarning")?.checked || false;
  let timerEnabled = document.getElementById("timerEnabled")?.checked || false;

  return {
    playerName,
    difficulty,
    mazeSize,
    theme,
    showPathHint,
    showTrapWarning,
    timerEnabled
  };
}

//PREVIEW BOX

// textContent reference:
// https://www.w3schools.com/jsref/prop_node_textcontent.asp
function updatePreview() {
  let s = getSettings();

  let preview = document.getElementById("previewText");
  if (!preview) return;

  preview.textContent =
    "Player: " + (s.playerName || "N/A") +
    " | Difficulty: " + s.difficulty +
    " | Size: " + s.mazeSize +
    " | Theme: " + s.theme +
    " | Timer: " + (s.timerEnabled ? "On" : "Off");
}

// DOMContentLoaded reference:
// https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event
window.addEventListener("DOMContentLoaded", function () {

  let form = document.getElementById("setupForm");

  if (form) {
    form.addEventListener("input", updatePreview);
    form.addEventListener("change", updatePreview);
  }

 
  // OPEN GAME BUTTON
  document.getElementById("openGameBtn")?.addEventListener("click", function () {

    let settings = getSettings();

    // https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie
    document.cookie = "playerName=" + encodeURIComponent(settings.playerName) + "; path=/";

    if (!settings.playerName) {
      alert("Please enter name");
      return;
    }

    // sessionStorage reference:
    // https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage
    sessionStorage.setItem("mazeSettings", JSON.stringify(settings));

    // window.open reference:
    // https://www.w3schools.com/jsref/met_win_open.asp
    window.open("game.html", "_blank");

    alert("Game opened");
  });

 
  // SAVE SETTINGS
  // https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
  document.getElementById("saveSettingsBtn")?.addEventListener("click", function () {
    localStorage.setItem("savedMazeSettings", JSON.stringify(getSettings()));
    alert("Settings saved");
  });

  
  // LOAD SETTINGS
  document.getElementById("loadSettingsBtn")?.addEventListener("click", function () {

    let data = JSON.parse(localStorage.getItem("savedMazeSettings"));

    if (!data) {
      alert("No saved settings");
      return;
    }

    document.getElementById("playerName").value = data.playerName;
    document.getElementById("difficulty").value = data.difficulty;
    document.getElementById("mazeSize").value = data.mazeSize;

    // restore theme
    let themeRadio = document.querySelector(
      "input[name='theme'][value='" + data.theme + "']"
    );
    if (themeRadio) themeRadio.checked = true;

    document.getElementById("showPathHint").checked = data.showPathHint;
    document.getElementById("showTrapWarning").checked = data.showTrapWarning;
    document.getElementById("timerEnabled").checked = data.timerEnabled;

    updatePreview();
  });


  // RESET SETTINGS
  document.getElementById("resetSettingsBtn")?.addEventListener("click", function () {

    // https://www.w3schools.com/jsref/met_win_confirm.asp
    if (confirm("Reset all settings?")) {
      document.getElementById("setupForm")?.reset();
      updatePreview();
    }
  });

  // first preview load
  updatePreview();
});