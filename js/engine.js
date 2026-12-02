import { drawMap, treeImage } from "./draw.js";
import { hexKey, pixelToHex } from "./hex.js";
import { generateMap } from "./map.js";
import { createPlayers, countPlayerTiles } from "./player.js";
import { calculateTerritories, getTileTerritory } from "./territory.js";
import { recruitUnit, unitNames, resetMovement } from "./units.js";
import { isMoveValid, executeMove } from "./combat.js";
import { buildCastle } from "./buildings.js";
import { generateStartingTrees, convertGravesToTrees, spreadTrees } from "./trees.js";
import { processPlayerEconomy } from "./economy.js";
import { performAiTurn } from "./ai.js";
import { drawStatus, drawSelectedTerritory, drawSelectedTile, drawRecruitmentMessage, drawRecruitmentControls, drawGameResult, drawBuildingControls } from "./inspector.js";

export class gameEngine {
    constructor(state, ctx) { //creates an initial object when a new instance of the class is created
        this.state = state;
        this.ctx = ctx;
        this.startingMap = null;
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
            drawRecruitmentMessage(move.reason);
            return;
        }
        let moved = executeMove(fromTile, toTile, move, this.state);
        if (moved == false) {
            drawRecruitmentMessage("Move failed.");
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
    saveStartingMap() { //saves the current maps clone
        this.startingMap = {
            tiles: structuredClone(this.state.tiles),
            territories: structuredClone(this.state.territories),
            nextTerritoryId: this.state.nextTerritoryId,
            aiCount: this.state.players.length - 1
        }
    }
    replayMap() { //restores the map and resets everything else
        if (this.startingMap == null) {
            return;
        }
        let savedTiles = structuredClone(this.startingMap.tiles);
        this.state.tiles.clear();
        for (let [key, tile] of savedTiles) {
            this.state.tiles.set(key, tile);
        }
        createPlayers(this.startingMap.aiCount);
        this.state.territories = structuredClone(this.startingMap.territories);
        this.state.nextTerritoryId = this.startingMap.nextTerritoryId;
        this.state.selectedTile = null;
        this.state.selectedUnitKey = null;
        this.state.currentPlayer = 0;
        this.state.turn = 1;
        this.state.phase = "playing";
        this.state.winner = null;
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
    getNextPlayer() { //returns the id of the next player
        let currentIndex = 0;
        for (let i = 0; i < this.state.players.length; i++) { //find the current playerr's positionin the array
            if (this.state.players[i].id == this.state.currentPlayer) {
                currentIndex = i;
                break;
            }
        }
        let nextIndex = currentIndex;
        for (let i = 0; i < this.state.players.length; i++) { //searches for next surviving player
            nextIndex += 1;
            if (nextIndex >= this.state.players.length) {
                nextIndex = 0;
            }
            let nextPlayer = this.state.players[nextIndex];
            if (nextPlayer.eliminated == false) {
                return nextPlayer.id
            }
        }
        return null;
    }
    finishPlayerTurn() { //end the player's turn and selects next player
        if (this.state.phase != "playing") {
            return
        }
        if (this.checkGameOver() == true) {
            return;
        }
        let currentPlayer = this.state.currentPlayer;
        let convertedGraves = convertGravesToTrees(this.state, currentPlayer);
        let economyDetails = processPlayerEconomy(this.state, currentPlayer);
        let nextPlayer = this.getNextPlayer();
        if (nextPlayer == null) {
            return;
        }
        if (nextPlayer == this.state.players[0].id) {
            spreadTrees(this.state);
            this.state.turn += 1;
        }
        this.state.currentPlayer = nextPlayer;
        resetMovement(this.state, this.state.currentPlayer);
        this.state.selectedTile = null; //deselect tile
        this.state.selectedUnitKey = null;//deseelct unit
        console.log(economyDetails);
        console.log("Converted graves: " + convertedGraves)
        console.log("Round: " + this.state.turn);
        console.log("Current player: " + this.state.currentPlayer);
    }
    performCurrentAiTurn() { //runs ai turn
        function updateTerritories() {
            engine.recalculateTerritories();
        }
        let engine = this;
        let aiDetails = performAiTurn(this.state, updateTerritories);
        console.log("AI player: " + this.state.currentPlayer);
        console.log(aiDetails);
    }
    endTurn() { //connects all end turn actions together
        if (this.state.phase != "playing") {
            return;
        }
        if (this.state.currentPlayer != 0) {
            return;
        }
        if (this.checkGameOver() == true) {
            return
        }
        this.finishPlayerTurn();
        while (this.state.currentPlayer != 0 && this.state.phase == "playing") {
            this.performCurrentAiTurn();
            if (this.state.phase == "gameover") {
                return
            }
            this.finishPlayerTurn();
        }
    }
    updateEliminatedPlayers() { //looks through the player and checks if someone was eliminated
        for (let player of this.state.players) {
            let tileCount = countPlayerTiles(this.state.tiles, player.id);
            if (tileCount == 0) {
                player.eliminated = true;
            }
            else {
                player.eliminated = false;
            }
        }
    }
    countSurvivingAi() { //count how many ai players are not eliminated
        let survivingAi = 0;
        for (let player of this.state.players) {
            if (player.isHuman == false && player.eliminated == false) {
                survivingAi += 1;
            }
        }
        return survivingAi;
    }
    checkGameOver() { //checks if the human or ai won, or if the game could continue
        if (this.state.phase == "gameover") {
            return true;
        }
        this.updateEliminatedPlayers();
        let humanPlayer = this.state.players[0];
        if (humanPlayer.eliminated == true) { //check for ai win
            this.state.phase = "gameover";
            this.state.winner = null;
            this.state.selectedTile = null;
            this.state.selectedUnitKey = null;
            console.log("Defeat")
            return true;
        }
        let survivingAi = this.countSurvivingAi();
        if (survivingAi == 0) { //check for human win
            this.state.phase = "gameover";
            this.state.winner = humanPlayer.id;
            this.state.selectedTile = null;
            this.state.selectedUnitKey = null;
            console.log("Victory");
            return true;
        }
        return false;
    }
    handleRecruitment(strenght) {//handles recruiting in engine
        let tile = this.getSelectedTile();
        let territory = this.getSelectedTerritory();
        let recruitedUunit = recruitUnit(tile, territory, strenght, this.state.currentPlayer);
        if (recruitedUunit == true) {
            this.state.selectedUnitKey = null;
            drawRecruitmentMessage("Peasant recruited.");
        }
        else {
            drawRecruitmentMessage("Can't recruit here");
        }
    }
    handleCastleBuilding() { //handles castle building in engine
        let currentTile = this.getSelectedTile();
        let currentTerritory = this.getSelectedTerritory();
        let builtCastle = buildCastle(currentTile, currentTerritory, this.state.currentPlayer);
        if (builtCastle == true) {
            this.state.selectedUnitKey = null; //deselecting after building
            drawRecruitmentMessage("Castle built.");
        }
        else {
            drawRecruitmentMessage("Can't build castle here.");
        }
    }
    recalculateTerritories(initilaSetup = false) {//connects the result from calculateTerritories to the game engine
        let result = calculateTerritories(this.state.tiles, this.state.territories, this.state.nextTerritoryId, initilaSetup);
        this.state.territories = result.territories;
        this.state.nextTerritoryId = result.nextId;
        if (initilaSetup == false) {
            this.checkGameOver();
        }
    }
    newGame(aiCount) { //resets everything for a new game
        if ((aiCount != 1 && aiCount != 2 && aiCount != 3 && aiCount != 4 && aiCount != 5)) {
            aiCount = 5;
        }
        createPlayers(aiCount);
        let minTileNumber = 180;
        let maxTileNumber = 240;

        if (aiCount == 4) {
            minTileNumber = 240;
            maxTileNumber = 270
        }
        else if (aiCount == 5) {
            minTileNumber = 270;
            maxTileNumber = 300;
        }
        generateMap(minTileNumber, maxTileNumber, this.state.players);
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
        this.saveStartingMap();
    }

    //input, update, draw mathods as main engine
    input(action) {
        drawRecruitmentMessage("")
        this.update(action);
        this.draw();
    }
    update(action) {
        if (action.type == "newGame") {
            this.newGame(action.aiCount);
            return;
        }
        if (action.type == "replayMap") {
            this.replayMap();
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
            case "endTurn":
                this.endTurn();
                break;
            default: console.log("I messed up something...unknown action", action.type);
        }
    }
    draw() {
        drawMap(this.ctx, this.state.selectedTile, this.state.territories, this.state.selectedUnitKey);
        drawStatus(this.state);
        let selectedTile = this.getSelectedTile();
        let selectedTerritory = this.getSelectedTerritory();
        drawSelectedTerritory(selectedTerritory, this.state);
        drawSelectedTile(selectedTile, this.state);
        drawRecruitmentControls(selectedTile, selectedTerritory, this.state);
        drawBuildingControls(selectedTile, selectedTerritory, this.state);
        drawGameResult(this.state);
    }
}
