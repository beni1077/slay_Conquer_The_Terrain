import { hexKey, hexDistance } from "./hex.js";
import { getNeighbors } from "./map.js";
import { canRecruit, recruitUnit, unitCosts, unitUpkeep } from "./units.js";
import { calculateIncome, calculateUpkeep } from "./economy.js";
import { getDefenseStrength, isMoveValid, executeMove } from "./combat.js";
import { canBuildCastle, buildCastle, castleCost } from "./buildings.js";

//return enemy tiles for ai.including neutral tiles, helper function
function getEnemyNeighbors(tile) {
    let enemyTiles = [];
    let neighbors = getNeighbors(tile.q, tile.r);

    for (let neighbor of neighbors) {
        if (neighbor.owner != tile.owner) {
            enemyTiles.push(neighbor);
        }
    }
    return enemyTiles
}

//find every enemy and neutral tile bordering a whole territory
function getBorderTargets(territory, state) {
    let targetTiles = new Map(); //every tile only once

    for (let key of territory.tileKeys) {
        let currentTile = state.tiles.get(key);
        if (currentTile == undefined) {
            continue;
        }
        let neighbors = getEnemyNeighbors(currentTile);
        for (let neighbor of neighbors) {
            let neighborKey = hexKey(neighbor.q, neighbor.r);
            targetTiles.set(neighborKey, neighbor);
        }
    }
    let neighboringTiles = [];
    for (let targetTile of targetTiles.values()) {
        neighboringTiles.push(targetTile);
    }
    return neighboringTiles;
}

//calcultes how far a unit is from the nearest friendly tile bordering  enemy tile
function getDistanceToTerritoryBorder(tile, territory, state) {
    let bestDistance = null;
    for (let key of territory.tileKeys) {
        let currentTile = state.tiles.get(key);
        if (currentTile == undefined) {
            continue;
        }
        let enemyTiles = getEnemyNeighbors(currentTile);
        if (enemyTiles.length == 0) {
            continue;
        }
        let distance = hexDistance(tile.q, tile.r, currentTile.q, currentTile.r);
        if (bestDistance == null || distance < bestDistance) {
            bestDistance = distance;
        }
    }
    return bestDistance;
}

//find all active territories belolnging to the currenct player
function getActiveTerritories(state) {
    let activeTerritories = [];

    for (let currentTerritory of state.territories.values()) {
        if (currentTerritory.active == true && currentTerritory.owner == state.currentPlayer) {
            activeTerritories.push(currentTerritory);
        }
    }
    return activeTerritories;
}

//find all soldiers for curretn player that havent attacked yet
function getAvailableSoldiers(state) {
    let availableSoldierKeys = [];

    for (let tile of state.tiles.values()) {
        if (tile.owner == state.currentPlayer && tile.unit != null && tile.unit.moved == false) {
            let key = hexKey(tile.q, tile.r);
            availableSoldierKeys.push(key);
        }
    }
    return availableSoldierKeys;
}

//seacrhes for the best tile to recruit and recruits for it
function recruitForTerritory(territory, state) {
    if (territory.active == false) {
        return false;
    }
    let income = calculateIncome(territory, state.tiles);
    let upkeep = calculateUpkeep(territory, state.tiles);
    let unitCost = unitCosts[1];
    let futureUpkeep = unitUpkeep[1];

    if (territory.gold < unitCost) {
        return false;
    }
    let availableGold = territory.gold + income - upkeep;
    if (availableGold < (unitCost + futureUpkeep)) {  //can afford recruitment and future upkeep
        return false;
    }

    let bestTileToRecruitTo = null;
    let bestScore = 0;
    for (let key of territory.tileKeys) { //collect valid recruitment positions
        let currentTile = state.tiles.get(key);
        if (canRecruit(currentTile, territory, 1, state.currentPlayer) == false) {
            continue;
        }
        let currentScore = 0;
        if (currentTile.tree == true) {
            currentScore += 6;
        }
        let targetTiles = getEnemyNeighbors(currentTile);
        for (let targetTile of targetTiles) { //calculate recruitment position scores
            let defense = getDefenseStrength(targetTile, state.tiles, state.territories);
            if (defense == 0) {
                if (targetTile.owner == null) {
                    currentScore += 2;
                }
                else {
                    currentScore += 4;
                }
            }
            else {
                currentScore += 1;
            }
        }
        if (bestTileToRecruitTo == null || currentScore > bestScore) { //chooses and stoires the best
            bestTileToRecruitTo = currentTile;
            bestScore = currentScore;
        }
    }
    if (bestTileToRecruitTo == null) {
        return false;
    }
    return recruitUnit(bestTileToRecruitTo, territory, 1, state.currentPlayer);
}

//the function decides if merge is needed or not
function decideToMerge(tile, state) {
    let currentTerritory = state.territories.get(tile.territoryId);
    if (currentTerritory == undefined || currentTerritory.active == false) {
        return null;
    }
    let borderTargets = getBorderTargets(currentTerritory, state);
    let bestMerge = null;
    let bestScore = 0;

    for (let key of currentTerritory.tileKeys) { //find suitable soldiers to merge
        let destinationTile = state.tiles.get(key);
        if (destinationTile == undefined || destinationTile == tile) {
            continue;
        }
        if (destinationTile.unit == null || destinationTile.unit.moved == true) {
            continue;
        }
        let move = isMoveValid(tile, destinationTile, state);
        if (move.isValid == false || move.type != "merge") {
            continue;
        }
        let totalStrength = tile.unit.strength + destinationTile.unit.strength;
        let currentScore = null;
        for (let targetTile of borderTargets) {//potential attacks
            let defense = getDefenseStrength(targetTile, state.tiles, state.territories);
            if (tile.unit.strength <= defense && totalStrength > defense) {
                let targetScore = 10;
                if (targetTile.owner == null) { //enemy territory prior over neutral
                    targetScore = 5;
                }
                targetScore -= defense;
                if (currentScore == null || targetScore > currentScore) {
                    currentScore = targetScore;
                }
            }
        }
        if (currentScore == null) {
            continue;
        }
        if (bestMerge == null || currentScore > bestScore) { //store the best result
            bestScore = currentScore;
            bestMerge = { target: destinationTile, move: move };
        }
    }
    return bestMerge;
}

//the function decides where to move a soldier if it cant attack
function findReposition(tile, state) {
    let currentTerritory = state.territories.get(tile.territoryId);
    if (currentTerritory == undefined || currentTerritory.active == false) {
        return null;
    }
    for (let key of currentTerritory.tileKeys) {
        let destinationTile = state.tiles.get(key);
        if (destinationTile == undefined || destinationTile.tree == false) {
            continue;
        }
        let move = isMoveValid(tile, destinationTile, state);
        if (move.isValid == true && move.type == "move") { //first priority: remove trees
            return { target: destinationTile, move: move };
        }
    }
    let bestDistance = getDistanceToTerritoryBorder(tile, currentTerritory, state); //calculate current border dist
    if (bestDistance == null) {
        return null;
    }
    let bestMove = null;
    for (let key of currentTerritory.tileKeys) { //find a better position to move to
        let destinationTile = state.tiles.get(key);
        if (destinationTile == undefined || destinationTile == tile) {
            continue;
        }
        if (destinationTile.unit != null || destinationTile.castle == true) {
            continue;
        }
        let move = isMoveValid(tile, destinationTile, state);
        if (move.isValid == false || move.type != "move") {
            continue;
        }
        let distance = getDistanceToTerritoryBorder(destinationTile, currentTerritory, state);
        if (distance == null) {
            continue;
        }
        else if (distance < bestDistance) {
            bestDistance = distance;
            bestMove = { target: destinationTile, move: move };
        }
    }
    return bestMove;
}

//finds the most desirable tile to attack based on owner, capital, tree
function bestTileAttackScore(target, state) {
    let defense = getDefenseStrength(target, state.tiles, state.territories);
    let score = 10;
    if (target.owner == null) {
        score = 5;
    }
    score -= defense;
    if (target.tree == true) {
        score += 1;
    }
    let enemyTerritory = state.territories.get(target.territoryId);
    let targetKey = hexKey(target.q, target.r);

    if (enemyTerritory != undefined && enemyTerritory.active == true && enemyTerritory.capitalKey == targetKey) {
        score += 8;
    }
    return score;
}

//the function finds the best possible attack for ai
function findBestAttack(tile, state) {
    let currentTerritory = state.territories.get(tile.territoryId);//collect candidates
    if (currentTerritory == undefined || currentTerritory.active == false) {
        return null;
    }
    let targetTiles = getBorderTargets(currentTerritory, state);
    let bestAttack = null;
    let bestScore = 0;

    for (let targetTile of targetTiles) {
        let move = isMoveValid(tile, targetTile, state); //validate candidates
        if (move.isValid == false || move.type != "capture") {
            continue;
        }
        let currentScore = bestTileAttackScore(targetTile, state);
        if (bestAttack == null || currentScore > bestScore) { //find and store the best attack
            bestScore = currentScore;
            bestAttack = { target: targetTile, move: move, score: currentScore }
        }
    }
    return bestAttack;
}

//this function searches for the best tile to build a castle on and executes the construction
function buildCastleForTerritory(territory, state) {
    if (territory.active == false) {
        return false;
    }
    let income = calculateIncome(territory, state.tiles);
    let upkeep = calculateUpkeep(territory, state.tiles);
    let reserveMoney = 10;

    if (territory.gold < castleCost + reserveMoney) {
        return false;
    }
    let remainingGold = territory.gold + income - upkeep - castleCost;

    if (remainingGold < reserveMoney) {
        return false;
    }
    let bestTileToBuildTo = null;
    let bestScore = 0;

    for (let key of territory.tileKeys) { //go through all possible tiles in territory
        let currentTile = state.tiles.get(key);
        if (canBuildCastle(currentTile, territory, state.currentPlayer) == false) { //validate candidates
            continue;
        }
        let currentScore = 0;
        let neighbors = getNeighbors(currentTile.q, currentTile.r);
        for (let neighbor of neighbors) { //scoring system
            if (neighbor.owner != null && neighbor.owner != territory.owner) {
                currentScore += 5;
            }
            else {
                currentScore += 1;
            }
            if (neighbor.castle == true) {
                currentScore -= 800;
            }
        }
        if (bestTileToBuildTo == null || currentScore > bestScore) { //store the best score so far
            bestTileToBuildTo = currentTile;
            bestScore = currentScore;
        }
    }
    if (bestTileToBuildTo == null || bestScore <= 0) {
        return false;
    }
    return buildCastle(bestTileToBuildTo, territory, state.currentPlayer);
}

//this function connect the 3 possible actions for an ai soldier
function performSoldierAction(soldierTile, state, recalculateTerritories, report) {
    let attack = findBestAttack(soldierTile, state);
    if (attack != null) { //search for and attempt an attack
        let captured = executeMove(soldierTile, attack.target, attack.move, state);
        if (captured == true) {
            recalculateTerritories();
            report.captured += 1;
        }
        return;
    }
    let merge = decideToMerge(soldierTile, state);
    if (merge != null) { //search for and attempt a merge
        let merged = executeMove(soldierTile, merge.target, merge.move, state);
        if (merged == true) { //if merge successful, try a merged attack
            report.merged += 1;
            let mergedAttack = findBestAttack(merge.target, state);
            if (mergedAttack != null) {
                let captured = executeMove(merge.target, mergedAttack.target, mergedAttack.move, state);
                if (captured == true) {
                    recalculateTerritories();
                    report.captured += 1;
                }
            }
        }
        return;
    }
    let repositioned = findReposition(soldierTile, state);
    if (repositioned != null) { //search for and attemp a move
        let moved = executeMove(soldierTile, repositioned.target, repositioned.move, state);
        if (moved == true) {
            report.repositioned += 1;
        }
    }
}

export function performAiTurn(state, recalculateTerritories) {
    let report = {
        recruited: 0,
        captured: 0,
        repositioned: 0,
        merged: 0,
        castleBuilt: 0
    }
    let territories = getActiveTerritories(state);
    for (let territory of territories) { //recruit soldiers
        let recruited = recruitForTerritory(territory, state);

        if (recruited == true) {
            report.recruited += 1;
        }
    }
    let availableSoldierKeys = getAvailableSoldiers(state);
    for (let key of availableSoldierKeys) { //perform soldier actions
        let soldierTile = state.tiles.get(key);
        if (soldierTile == undefined || soldierTile.unit == null) {
            continue;
        }
        if (soldierTile.unit.moved == true || soldierTile.owner != state.currentPlayer) {
            continue;
        }
        performSoldierAction(soldierTile, state, recalculateTerritories, report);
        if (state.phase == "gameover") {
            return report;
        }
    }
    let currentTerritories = getActiveTerritories(state);
    for (let territory of currentTerritories) {
        let built = buildCastleForTerritory(territory, state);
        if (built == true) {
            report.castleBuilt += 1;
        }
    }
    return report;
}