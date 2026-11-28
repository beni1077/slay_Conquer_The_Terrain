import { hexDistance, hexKey } from "./hex.js";
import { getNeighbors } from "./map.js";

//returns a group of connected tiles if they have the same owner
export function findConnectedGroups(tiles) {
    let groups = [];
    let visitedTiles = new Set();

    for (let tile of tiles.values()) {
        if (tile.owner == null) {
            continue;
        }
        let startKey = hexKey(tile.q, tile.r);
        if (visitedTiles.has(startKey)) { //searches until find an invisited starting tile
            continue;
        }
        let group = {
            owner: tile.owner,
            tileKeys: []
        }
        let queue = [tile]; //storing tiles to go through
        let index = 0;
        visitedTiles.add(startKey);
        while (index < queue.length) { //exploring one entire group
            let currentTile = queue[index];
            index += 1;
            let currentKey = hexKey(currentTile.q, currentTile.r);
            group.tileKeys.push(currentKey);
            let neighbors = getNeighbors(currentTile.q, currentTile.r);
            for (let neighbor of neighbors) { //selecting connected friendly tiles of current iteration tile
                let key = hexKey(neighbor.q, neighbor.r);
                if (visitedTiles.has(key)) {
                    continue;
                }
                if (neighbor.owner != group.owner) {
                    continue
                }
                visitedTiles.add(key);
                queue.push(neighbor);
            }
        }
        groups.push(group);
    }
    return groups;
}

//converting groups into territories
export function calculateTerritories(tiles, oldTerritories, nextId, initilaSetup = false) {
    let groups = findConnectedGroups(tiles);
    let territories = new Map();
    let inherited = matchOldTerritories(groups, oldTerritories);

    for (let tile of tiles.values()) { //resetting territory id-s
        tile.territoryId = null;
    }
    for (let i = 0; i < groups.length; i++) { //create one territtory per connected group
        let currentGroup = groups[i];
        let parents = inherited.get(i);
        if (parents == undefined) {
            parents = [];
        }
        let currentId = null;
        if (parents.length > 0) {  //if has parents, inherit id
            currentId = parents[0].id;
        }
        else { //else get a new id
            currentId = nextId;
            nextId += 1;
        }
        let groupSize = currentGroup.tileKeys.length;
        let isGroupActive = false;

        if (groupSize >= 2) {
            isGroupActive = true;
        }
        let gold = 0;
        let capitalKey = null;
        if (isGroupActive == true) {
            if (parents.length > 0) {
                for (let parent of parents) { //one group inherit all gold form all parents
                    gold += parent.gold;
                }
                capitalKey = findExistingCapital(parents, currentGroup, tiles);
            }
            else if (initilaSetup == true) {
                gold = 10;
            }
            if (capitalKey == null) {//only choose new capital when neccessary
                capitalKey = chooseCapital(currentGroup.tileKeys, tiles);
            }
            let capitalTile = tiles.get(capitalKey);
            capitalTile.tree = false;
            capitalTile.grave = false;
            capitalTile.castle = false;
            if (capitalTile.unit != null) {
                moveSoldierAwayFromCapital(capitalTile, currentGroup.tileKeys, tiles);
            }
        }
        let territory = {
            id: currentId,
            owner: currentGroup.owner,
            tileKeys: currentGroup.tileKeys,
            size: groupSize,
            gold: gold,
            capitalKey: capitalKey,
            active: isGroupActive,
        }
        territories.set(currentId, territory);
        for (let key of currentGroup.tileKeys) {//assing current territory ids to its tiles
            let tile = tiles.get(key);
            tile.territoryId = currentId;
        }
    }
    let result = {
        territories: territories,
        nextId: nextId
    }
    return result;
}

//return a tile's territory
export function getTileTerritory(tile, territories) {
    if (tile == null || tile == undefined) {
        return null;
    }
    if (tile.territoryId == null) {
        return null;
    }
    let territory = territories.get(tile.territoryId); //retrieving the actula territory
    if (territory == undefined) {
        return null;
    }
    return territory;
}

//returns true if the capital is free and false if not
function isCapitalTileFree(tile) {
    if (tile == null || tile == undefined) {
        return false;
    }
    if (tile.unit != null || tile.castle == true || tile.tree == true || tile.grave == true) {
        return false;
    }
    return true;
}

//gives a priority order to tiles based on how desirable are they for a capital spawn
function getCapitalPriorityNumber(tile) {
    if (isCapitalTileFree(tile) == true) {
        if (tile.terrain == "grass") {
            return 0
        }
        return 1
    }
    if (tile.unit == null && tile.castle == false) {
        if (tile.terrain == "grass") {
            return 2
        }
        return 3
    }
    if (tile.castle == false) {
        return 4;
    }
    return 5;
}

//return the best tile for a capital based on priority number and central position
function chooseCapital(tileKeys, tiles) {
    let bestTileKey = null;
    let bestPriorityNumber = 0;
    let bestDistanceScore = 0;

    for (let key of tileKeys) {
        let currentTile = tiles.get(key);
        let currentPriorityNumber = getCapitalPriorityNumber(currentTile);
        let currentDistanceScore = 0;

        for (let otherKey of tileKeys) {
            let otherTile = tiles.get(otherKey);
            let distanceBetween = hexDistance(currentTile.q, currentTile.r, otherTile.q, otherTile.r);
            currentDistanceScore += distanceBetween;
        }
        if (bestTileKey == null || currentPriorityNumber < bestPriorityNumber || (currentPriorityNumber == bestPriorityNumber && currentDistanceScore < bestDistanceScore)) {
            bestTileKey = key;
            bestPriorityNumber = currentPriorityNumber;
            bestDistanceScore = currentDistanceScore;
        }
    }
    return bestTileKey;
}

//determines which new territory should inherit the properties of an old territroy after map change
function matchOldTerritories(newGroups, oldTerritories) { //compare the map before and after combat
    let inherited = new Map(); //stores which old territories belong to each new grouő
    for (let oldTerritory of oldTerritories.values()) { //examine every old territory
        let bestGroup = -1; //index of best matching group
        let bestNumberOfMatchingTiles = 0; //largest number of matching tiles
        let oldKeys = new Set(oldTerritory.tileKeys); //contains all the old territory's tilekeys

        for (let i = 0; i < newGroups.length; i++) {//examine every new territory to the currenct old territory
            let group = newGroups[i];
            if (group.owner != oldTerritory.owner) {//ignore opponent groups
                continue;
            }
            let numberOfMatchingTiles = 0; //curremt matching tiles
            for (let key of group.tileKeys) {//count matching tiles
                if (oldKeys.has(key)) {
                    numberOfMatchingTiles += 1;

                }
            }
            if (numberOfMatchingTiles > bestNumberOfMatchingTiles) {//store the best goup
                bestNumberOfMatchingTiles = numberOfMatchingTiles;
                bestGroup = i;
            }
        }
        if (bestGroup != -1) {//if not no surviving tiles
            if (inherited.has(bestGroup) != true) {//if winning group doesnt have a new map yet
                inherited.set(bestGroup, []); //create and store it
            }
            let parents = inherited.get(bestGroup);//ancestor of a newly created group
            parents.push(oldTerritory); //store the ancestors
        }
    }
    return inherited;
}

//searches for and returns an existing capital tileKey
function findExistingCapital(parents, group, tiles) {
    for (let parent of parents) {
        if (parent.capitalKey == null) {
            continue;
        }
        if (group.tileKeys.includes(parent.capitalKey) == false) {  //ensure the capital still belongs to the group
            continue;
        }
        let tile = tiles.get(parent.capitalKey);
        if (isCapitalTileFree(tile) == true) { //ensure the capital is unoccupied
            return parent.capitalKey;
        }
    }
    return null;
}

//moves a soldier to another tile when a capital is created there
function moveSoldierAwayFromCapital(capitalTile, tileKeys, tiles) {
    let soldier = capitalTile.unit;
    if (soldier == null) {
        return;
    }
    let bestTileToMoveTo = null;
    let bestDistance = 0;
    for (let key of tileKeys) {
        let currentTile = tiles.get(key);
        if (currentTile == capitalTile || currentTile.unit != null || currentTile.castle == true) {
            continue;
        }
        let distance = hexDistance(capitalTile.q, capitalTile.r, currentTile.q, currentTile.r);
        if (bestTileToMoveTo == null || distance < bestDistance) { //if currentcandidate is better than previouses then set it to best
            bestDistance = distance;
            bestTileToMoveTo = currentTile;
        }
    }
    if (bestTileToMoveTo != null) {
        bestTileToMoveTo.unit = soldier;
        bestTileToMoveTo.tree = false;
        bestTileToMoveTo.grave = false;
    }
    capitalTile.unit = null;
}