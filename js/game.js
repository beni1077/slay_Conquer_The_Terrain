import { graveImage, treeImage, castleImage, houseImage, peasantImage, spearmanImage, knightImage, baronImage } from "./draw.js";
import { gameEngine } from "./engine.js";
import { createGameState } from "./state.js";

const canvas = document.getElementById("gameBoard");
const ctx = canvas.getContext("2d");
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

canvas.addEventListener("click", function mouseClick(event) {
    let action = {
        type: "canvasClick",
        x: event.offsetX,
        y: event.offsetY
    }
    game.input(action);
})
document.addEventListener("keydown", function recruitInput(event) {
    if (event.key == "r") {
        let action = {
            type: "recruitUnit",
            strength: 1
        }
        game.input(action);
    }
    if (event.key == "c") {
        let action = {
            type: "buildCastle",
        }
        game.input(action);
    }
    if (event.key == "e") {
        let action = {
            type: "endTurn",
        }
        game.input(action);
    }
})

let action = {
    type: "newGame",
    aiCount: 3
}
game.input(action);

console.log(state);