import { plainsImage, forestImage, hillsImage, graveImage, treeImage, castleImage, houseImage, peasantImage, spearmanImage, knightImage, baronImage } from "./draw.js";
import { gameEngine } from "./engine.js";
import { createGameState } from "./state.js";

const canvas = document.getElementById("gameBoard");
const ctx = canvas.getContext("2d");
const aiCountSelect = document.getElementById("aiCount");
const newGameButton = document.getElementById("newGame");
const endTurnButton = document.getElementById("endTurn");
const castleButton = document.getElementById("buildCastle");
const playAgainButton = document.getElementById("playAgain");
const recruitmentButton = document.getElementById("recruit")
const replayMapButton = document.getElementById("replayMap");
const replayAgainButton = document.getElementById("replayAgain");
const rulesButton = document.getElementById("rulesButton");
const closeRulesButton = document.getElementById("closeRulesButton");
const gameRules = document.getElementById("gameRules")

let state = createGameState();
let game = new gameEngine(state, ctx);
houseImage.onload = function drawHouse() {
    game.draw();
}
peasantImage.onload = function drawPeasant() {
    game.draw();
}
spearmanImage.onload = function drawSpearman() {
    game.draw();
}
knightImage.onload = function drawKnight() {
    game.draw();
}
baronImage.onload = function drawBaron() {
    game.draw();
}
castleImage.onload = function drawCastle() {
    game.draw();
}
treeImage.onload = function drawTree() {
    game.draw();
}
graveImage.onload = function drawGrave() {
    game.draw();
}
plainsImage.onload = function drawPlains() {
    game.draw();
}
forestImage.onload = function drawForest() {
    game.draw();
}
hillsImage.onload = function drawHills() {
    game.draw();
}

canvas.addEventListener("click", function mouseClick(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let action = {
        type: "canvasClick",
        x: event.offsetX,
        y: event.offsetY
    }
    game.input(action);
})
newGameButton.addEventListener("click", function newGame(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let aiCount = parseInt(aiCountSelect.value);
    let action = {
        type: "newGame",
        aiCount: aiCount
    }
    game.input(action);
})
replayMapButton.addEventListener("click", function repayMap(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let action = {
        type: "replayMap",
    }
    game.input(action);
})
replayAgainButton.addEventListener("click", function repayAgain(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let action = {
        type: "replayMap",
    }
    game.input(action);
})
rulesButton.addEventListener("click", function openRules(event) {
    gameRules.hidden = false;
})
closeRulesButton.addEventListener("click", function closeRules(event) {
    gameRules.hidden = true;
})
endTurnButton.addEventListener("click", function endTurn(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let action = {
        type: "endTurn"
    }
    game.input(action);
})
recruitmentButton.addEventListener("click", function recruitment(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let action = {
        type: "recruitUnit",
        strength: 1
    }
    game.input(action);
})
castleButton.addEventListener("click", function buildCastle(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let action = {
        type: "buildCastle"
    }
    game.input(action);
})
playAgainButton.addEventListener("click", function playAgain(event) {
    if (gameRules.hidden == false) {
        return;
    }
    let aiCount = parseInt(aiCountSelect.value)
    let action = {
        type: "newGame",
        aiCount: aiCount
    }
    game.input(action);
})


let action = {
    type: "newGame",
    aiCount: parseInt(aiCountSelect.value)
}
game.input(action);

console.log(state);