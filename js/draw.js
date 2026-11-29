import { tiles } from "./map.js";
import { hexSize, hexToPixel, hexKey } from "./hex.js";
import { getPlayer } from "./player.js";

export const houseImage = new Image();
houseImage.src = "./images/house.png";
export const peasantImage = new Image();
peasantImage.src = "./images/peasant.png";
export const spearmanImage = new Image();
spearmanImage.src = "./images/spearman.png";
export const knightImage = new Image();
knightImage.src = "./images/knight.png";
export const baronImage = new Image();
baronImage.src = "./images/baron.png";
export const castleImage = new Image();
castleImage.src = "./images/castle.png";
export const treeImage = new Image();
treeImage.src = "./images/tree.png";
export const graveImage = new Image();
graveImage.src = "./images/grave.png";
export const plainsImage = new Image();
plainsImage.src = "./images/plains.png";
export const forestImage = new Image();
forestImage.src = "./images/forest.png";
export const hillsImage = new Image();
hillsImage.src = "./images/hills.png";

const soldeirImages = {
    1: peasantImage,
    2: spearmanImage,
    3: knightImage,
    4: baronImage
}
//drawing one hexagon
export function drawHexagon(ctx, x, y, size, color) {
    hexPath(ctx, x, y, size);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#405440";
    ctx.lineWidth = 1;
    ctx.stroke();
}

//drawing multiple hexagons and all the objects
export function drawMap(ctx, selectedTile, territories, selectedUnitKey) {
    drawWater(ctx);

    for (let tile of tiles.values()) {
        let position = hexToPixel(tile.q, tile.r);
        let color = "#a5b087"

        if (tile.owner != null) {//setting tile color to playercolor
            let currentPlayer = getPlayer(tile.owner);
            if (currentPlayer != undefined) {
                color = currentPlayer.color
            }
        }
        drawHexagon(ctx, position.x, position.y, hexSize, color)
    }
    drawTerrain(ctx);
    drawTreeAndGrave(ctx);
    drawCastles(ctx);
    drawSoldeirs(ctx);
    drawCapital(ctx, territories);
    drawSelection(ctx, selectedTile, selectedUnitKey);
}

//helper function for drawing the png objects
function drawImage(ctx, image, x, y) {
    let imageSize = hexSize * 1.5;
    let imageX = x - imageSize / 2
    let imageY = y - imageSize / 2;
    ctx.drawImage(image, imageX, imageY, imageSize, imageSize)
}

//helper function for hexagondrawing
function hexPath(ctx, x, y, size) {
    ctx.beginPath();
    for (let i = 0; i <= 5; i++) {
        let angleInRadians = (60 * i - 30) * Math.PI / 180;
        let cornerX = x + size * Math.cos(angleInRadians);
        let cornerY = y + size * Math.sin(angleInRadians);
        if (i == 0) {
            ctx.moveTo(cornerX, cornerY);
        }
        else {
            ctx.lineTo(cornerX, cornerY);
        }
    }
    ctx.closePath();
}

//helper function for selected obj drawing drawing
function drawSelection(ctx, selectedTile, selectedUnitKey) {
    let tile = tiles.get(selectedTile);
    if (tile == undefined) {
        return;
    }
    let position = hexToPixel(tile.q, tile.r);
    hexPath(ctx, position.x, position.y, hexSize);
    ctx.strokeStyle = "white";

    if (selectedUnitKey == selectedTile && tile.unit != null) {
        ctx.strokeStyle = "#71d4ff";
    }
    ctx.lineWidth = 3;
    ctx.stroke();
}

//helper function for drawing water
function drawWater(ctx) {
    ctx.fillStyle = "#244d91";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
}

//drawing the capital in the center of a tile
function drawCapital(ctx, territories) {
    for (let territory of territories.values()) {
        if (territory.active == false) {
            continue;
        }
        let capitalTile = tiles.get(territory.capitalKey);
        if (capitalTile == undefined) {
            continue;
        }
        let position = hexToPixel(capitalTile.q, capitalTile.r);
        drawImage(ctx, houseImage, position.x, position.y);
    }
}

//drawing the soldiers if allowed
function drawSoldeirs(ctx) {
    for (let tile of tiles.values()) {
        if (tile.unit == null) {
            continue;
        }
        let position = hexToPixel(tile.q, tile.r);
        let strength = tile.unit.strength;
        let image = soldeirImages[strength];

        if (tile.owner == 0 && tile.unit.moved == true) {
            ctx.globalAlpha = 0.5;
        }
        drawImage(ctx, image, position.x, position.y);
        ctx.globalAlpha = 1;
    }
}

//drawing the castle if needed
function drawCastles(ctx) {
    for (let tile of tiles.values()) {
        if (tile.castle == false) {
            continue;
        }
        let position = hexToPixel(tile.q, tile.r);
        drawImage(ctx, castleImage, position.x, position.y);
    }
}

//drawing tree and graves where needed
function drawTreeAndGrave(ctx) {
    for (let tile of tiles.values()) {
        if (tile.tree == false && tile.grave == false) {
            continue;
        }
        let position = hexToPixel(tile.q, tile.r);
        if (tile.tree == true) {
            drawImage(ctx, treeImage, position.x, position.y);
        }
        if (tile.grave == true) {
            drawImage(ctx, graveImage, position.x, position.y);
        }
    }
}

//drawing special tiles, helper func.
function drawTerrain(ctx) {
    for (let tile of tiles.values()) {
        if (tile.terrain == "grass") {
            continue;
        }
        let position = hexToPixel(tile.q, tile.r);
        if (tile.terrain == "plains") {
            drawImage(ctx, plainsImage, position.x, position.y);
        }
        else if (tile.terrain == "forest") {
            drawImage(ctx, forestImage, position.x, position.y);
        }
        else if (tile.terrain == "hills") {
            drawImage(ctx, hillsImage, position.x, position.y);
        }
    }
}