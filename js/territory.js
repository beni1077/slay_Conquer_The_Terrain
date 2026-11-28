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
export function calculateTerritories(tiles, nextId, initilaSetup = false) {
    let groups = findConnectedGroups(tiles);
    let territories = new Map();

    for (let tile of tiles.values()) { //resetting territory id-s
        tile.territoryId = null;
    }
    for (let group of groups) { //create one territtory per connected group
        let currentId = nextId;
        nextId += 1;
        let groupSize = group.tileKeys.length;
        let isGroupActive = false;

        if (groupSize >= 2) {
            isGroupActive = true;
        }
        let gold = 0;
        let capitalKey = null;
        if (isGroupActive == true) {
            if (initilaSetup == true) {
                gold = 10;
            }
            capitalKey = chooseCapital(group.tileKeys, tiles);
            let capitalTile = tiles.get(capitalKey);
            capitalTile.tree = false;
            capitalTile.grave = false;
            capitalTile.castle = false;
        }
        let territory = {
            id: currentId,
            owner: group.owner,
            tileKeys: group.tileKeys,
            size: groupSize,
            gold: gold,
            capitalKey: capitalKey,
            active: isGroupActive,
        }
        territories.set(currentId, territory);
        for (let key of group.tileKeys) {//assing current territory ids to its tiles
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

