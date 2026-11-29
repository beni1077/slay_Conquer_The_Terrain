import { drawMap } from "./draw.js";
import { hexKey, pixelToHex } from "./hex.js";
import { generateMap } from "./map.js";
import { createPlayers } from "./player.js";
import { calculateTerritories, getTileTerritory } from "./territory.js";
import { recruitUnit, unitNames } from "./units.js";
import { isMoveValid, executeMove } from "./combat.js";
import { buildCastle } from "./buildings.js";
import { generateStartingTrees } from "./trees.js";

export class gameEngine {
    constructor(state, ctx) { //creates an initial object when a new instance of the class is created
        this.state = state;
        this.ctx = ctx;
    }
    handleCanvasClick(x, y) { //handles mouse click and selects clicked tile
        let mousePosition = pixelToHex(x, y);
        let key = hexKey(mousePosition.q, mousePosition.r);
        let currentTile = this.state.tiles.get(key);

        if (currentTile == undefined) {
            this.state.selectedTile = null;
            this.state.selectedUnitKey = null;
            return;
        }
        this.state.selectedTile = key;
        this.handleTileClick(key, currentTile);
    }
    handleTileClick(key, toTile) {//decides what happens on click, depending on whether a soldier is selected or not
        let selectedKey = this.state.selectedUnitKey;

        if (selectedKey == null) {//select the unit
            if (toTile.unit != null && toTile.owner == this.state.currentPlayer && toTile.unit.moved == false) {
                this.state.selectedUnitKey = key;
                console.log("Soldier selected");
            }
            return
        }
        if (selectedKey == key) {//deselect hte unit
            this.state.selectedUnitKey = null;
            console.log("soldier deselected");
            return;
        }
        let fromTile = this.state.tiles.get(selectedKey); //retrieve previously selected soldier
        if (fromTile == undefined || fromTile.unit == null) {//safety check
            this.state.selectedUnitKey = null;
            return;
        }
        let move = isMoveValid(fromTile, toTile, this.state);
        if (move.isValid == false) { //validate move
            console.log(move.reason);
            return;
        }
        let moved = executeMove(fromTile, toTile, move, this.state);
        if (moved == false) {
            console.log("Move failed");
            return;
        }
        if (move.type == "move") {
            this.state.selectedUnitKey = key; //update selected unit's key after successful movement
            console.log("soldier in new position")
        }
        else if (move.type == "merge") {
            this.state.selectedUnitKey = null; //deselecting if cant move
            if (toTile.unit != null && toTile.unit.moved == false) {//reselecting if can move
                this.state.selectedUnitKey = key;
            }
        }
        else if (move.type == "capture") {
            this.recalculateTerritories();
            this.state.selectedUnitKey = null;//deselect soldier
            console.log("Captured");
        }
    }
    getSelectedTile() { //return selected tile if exists
        if (this.state.selectedTile == null) {
            return null;
        }
        let tile = this.state.tiles.get(this.state.selectedTile);
        if (tile == undefined) {
            return null;
        }
        return tile;
    }
    getSelectedTerritory() { //finds selected territory from selectedtile
        let tile = this.getSelectedTile();
        let territory = getTileTerritory(tile, this.state.territories);
        return territory;
    }
    handleRecruitment(strenght) {//handles recruiting in engine
        let tile = this.getSelectedTile();
        let territory = this.getSelectedTerritory();
        let recruitedUunit = recruitUnit(tile, territory, strenght, this.state.currentPlayer);
        if (recruitedUunit == true) {
            this.state.selectedUnitKey = null;
            console.log("Recruited for 10 gold");
            console.log(tile.unit);
            console.log(territory.gold);
        }
        else {
            console.log("Cant recruit");
        }
    }
    handleCastleBuilding() { //handles castle building in engine
        let currentTile = this.getSelectedTile();
        let currentTerritory = this.getSelectedTerritory();
        let builtCastle = buildCastle(currentTile, currentTerritory, this.state.currentPlayer);
        if (builtCastle == true) {
            this.state.selectedUnitKey = null; //deselecting after building
            console.log("castle built");
        }
        else {
            console.log("Can not build castle here");
        }
    }
    recalculateTerritories(initilaSetup = false) {//connects the result from calculateTerritories to the game engine
        let result = calculateTerritories(this.state.tiles, this.state.territories, this.state.nextTerritoryId, initilaSetup);
        this.state.territories = result.territories;
        this.state.nextTerritoryId = result.nextId;
    }
    newGame(aiCount) { //resets everything for a new game
        if ((aiCount != 1 && aiCount != 2 && aiCount != 3 && aiCount != 4 && aiCount != 5)) {
            aiCount = 5;
        }
        createPlayers(aiCount);
        generateMap(180, 240, this.state.players);
        this.state.selectedTile = null;
        this.state.selectedUnitKey = null;
        this.state.currentPlayer = 0;
        this.state.turn = 1;
        this.state.phase = "playing";
        this.state.winner = null;
        this.state.territories = new Map();
        this.state.nextTerritoryId = 1;
        this.recalculateTerritories(true);
        generateStartingTrees(this.state);
    }

    //input, update, draw mathods as main engine
    input(action) {
        this.update(action);
        this.draw();
    }
    update(action) {
        if (action.type == "newGame") {
            this.newGame(action.aiCount);
            return;
        }
        if (this.state.phase == "gameover") {
            return;
        }

        switch (action.type) {
            case "canvasClick":
                this.handleCanvasClick(action.x, action.y);
                break;
            case "recruitUnit":
                this.handleRecruitment(action.strength);
                break;
            case "buildCastle":
                this.handleCastleBuilding();
                break;
            default: console.log("I messed up something...unknown action", action.type);
        }
    }
    draw() {
        drawMap(this.ctx, this.state.selectedTile, this.state.territories, this.state.selectedUnitKey);
    }

}
