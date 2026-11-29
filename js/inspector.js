import { getPlayer } from "./player.js";
import { calculateIncome, calculateUpkeep, getTileIncome } from "./economy.js";
import { getDefenseStrength } from "./combat.js";
import { countCastlesPerTerritory, maxCastlesPerTerritory, canBuildCastle, castleCost } from "./buildings.js";
import { canRecruit, unitCosts } from "./units.js";

//helper draw the status on the canvas
export function drawStatus(state) {
    let status = document.getElementById("status");
    let round = state.turn;
    let currentPlayer = getPlayer(state.currentPlayer);
    let playerName = currentPlayer.name;
    if (state.phase == "gameover") {
        playerName = "Game Over"
    }
    status.textContent = "Round: " + round + " | Turn: " + playerName;
}

//helper function for drawing the territory part of the inspector
export function drawSelectedTerritory(territory, state) {
    let selectedTerrittory = document.getElementById("selectedTerritory");
    if (territory == null || territory == undefined || territory.active == false) {
        selectedTerrittory.innerHTML = "<p>No active territory selected</p>";
        return;
    }
    let gold = territory.gold;
    let income = calculateIncome(territory, state.tiles);
    let upkeep = calculateUpkeep(territory, state.tiles);
    let nextIncome = income - upkeep;
    let castles = countCastlesPerTerritory(territory);
    let netClass = "negative";
    let netText = nextIncome;

    if (nextIncome >= 0) {
        netClass = "positive";
        netText = "+" + nextIncome;
    }
    selectedTerrittory.innerHTML = "<p>Available gold: " + gold + "</p>";
    selectedTerrittory.innerHTML += "<p>Income: +" + income + "</p>";
    selectedTerrittory.innerHTML += "<p>Upkeep: -" + upkeep + "</p>";
    selectedTerrittory.innerHTML += "<p>Net income: <span class='" + netClass + "'>" + netText + "</span></p>";
    selectedTerrittory.innerHTML += "<p>Castles: " + castles + " / " + maxCastlesPerTerritory + "</p>";
}

//helper function for drawing the selected tile details to the inspector
export function drawSelectedTile(tile, state) {
    let inspector = document.getElementById("inspector");
    if (tile == null || tile == undefined) {
        inspector.innerHTML = "<p>No tile selected.</p>";
        return;
    }
    let defense = getDefenseStrength(tile, state.tiles, state.territories);
    let income = getTileIncome(tile);
    inspector.innerHTML = "<p>Defense: " + defense + "</p>";
    inspector.innerHTML += "<p>Tile income: +" + income + "</p>";
}

//helper function for drawing the recruitment part of the inspector
export function drawRecruitmentControls(tile, territory, state) {
    let recruitButton = document.getElementById("recruit");
    recruitButton.textContent = "Buy Peasant - " + unitCosts[1] + " Gold";
    let isRecruitmentAllowed = canRecruit(tile, territory, 1, state.currentPlayer);
    if (state.phase == "gameover" || state.currentPlayer != 0 || isRecruitmentAllowed == false) {
        recruitButton.disabled = true;
    }
    else {
        recruitButton.disabled = false;
    }
}

//helper function for drawing the inspectors castle building part
export function drawBuildingControls(tile, territory, state) {
    let buildCastleButton = document.getElementById("buildCastle");
    buildCastleButton.textContent = "Build Castle - " + castleCost + " Gold";
    let isCastleAllowed = canBuildCastle(tile, territory, state.currentPlayer);

    if (state.phase == "gameover" || state.currentPlayer != 0 || isCastleAllowed == false) {
        buildCastleButton.disabled = true;
    }
    else {
        buildCastleButton.disabled = false;
    }
}

//helper function for drawin the recruitment message
export function drawRecruitmentMessage(message) {
    let recruitmentMessage = document.getElementById("recruitmentMessage");
    recruitmentMessage.textContent = message;
}

//helper function for drawing at he end of the game
export function drawGameResult(state) {
    let gameResult = document.getElementById("gameResult");
    let resultTitle = document.getElementById("resultTitle");
    let resultMessage = document.getElementById("resultMessage");
    let endTurnButton = document.getElementById("endTurn");

    if (state.phase != "gameover") {
        gameResult.hidden = true;
        endTurnButton.disabled = false;
        resultTitle.textContent = "";
        resultMessage.textContent = "";
        return;
    }
    gameResult.hidden = false;
    endTurnButton.disabled = true;

    if (state.winner == 0) {
        resultTitle.textContent = "Victory!";
        resultMessage.textContent = "You defeated all AI opponents";
    }
    else {
        resultTitle.textContent = "Defeat!";
        resultMessage.textContent = "You lost all your territory";
    }
}