import { hexKey } from "./hex.js";
import { getTerrainDetails } from "./terrain.js";
import { tiles } from "./map.js";

export const castleDefense = 2;
export const castleCost = 15;
export const maxCastlesPerTerritory = 2;

//counts how many castles are there in the given territory
export function countCastlesPerTerritory(territory) {
    if (territory == null || territory == undefined) {
        return 0;
    }
    let castleCount = 0;
    for (let key of territory.tileKeys) {
        let currentTile = tiles.get(key);
        if (currentTile != undefined && currentTile.castle == true) {
            castleCount += 1;
        }
    }
    return castleCount;
}

//return true only if every condition allows the building of a castle on the given tile
export function canBuildCastle(tile, territory, currentPlayer) {
    if (tile == null || tile == undefined || territory == null || territory == undefined) {
        return false;
    }
    if (territory.active == false) {
        return false;
    }
    if (tile.owner != currentPlayer) {
        return false;
    }
    if (territory.owner != currentPlayer) {
        return false;
    }
    if (tile.territoryId != territory.id) {
        return false;
    }
    if (tile.unit != null || tile.tree == true || tile.castle == true || tile.grave == true) {
        return false;
    }
    let key = hexKey(tile.q, tile.r);
    if (territory.capitalKey == key) {
        return false;
    }
    let terrainDetails = getTerrainDetails(tile.terrain);
    if (terrainDetails.allowCastle == false) {
        return false;
    }
    let castleCount = countCastlesPerTerritory(territory);
    if (castleCount >= maxCastlesPerTerritory) {
        return false;
    }
    return territory.gold >= castleCost;
}

//builds the castle if allowed
export function buildCastle(tile, territory, currentPlayer) {
    let isBuildingAllowed = canBuildCastle(tile, territory, currentPlayer);
    if (isBuildingAllowed == false) {
        return false;
    }
    territory.gold -= castleCost;
    tile.castle = true;
    return true;
}