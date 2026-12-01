import { hexKey } from "./hex.js";
import { maxStrength } from "./units.js";
import { castleDefense } from "./buildings.js";
import { getTerrainDetails } from "./terrain.js";
import { getNeighbors } from "./map.js";

//checks all condition and only return true if the move is valid
export function isMoveValid(fromTile, toTile, state) {
    if (fromTile == undefined || toTile == undefined) {
        return { isValid: false, reason: "The tile is not existing" };
    }
    else if (fromTile == toTile) {
        return { isValid: false, reason: "Can't move to the same tile" };
    }
    else if (fromTile.unit == null) {
        return { isValid: false, reason: "No available soldier on the tile" };
    }
    else if (fromTile.owner != state.currentPlayer) {
        return { isValid: false, reason: "This is not your soldier" }
    }
    else if (fromTile.unit.moved == true) {
        return { isValid: false, reason: "Soldier already moved" };
    }
    let territory = state.territories.get(fromTile.territoryId);
    if (territory == undefined || territory.active == false) {
        return { isValid: false, reason: "Inactive territory" };
    }
    if (toTile.owner == fromTile.owner) {
        if (toTile.territoryId != fromTile.territoryId) {
            return { isValid: false, reason: "Destination is another territory" };
        }
        let targetTileKey = hexKey(toTile.q, toTile.r);
        if (territory.capitalKey == targetTileKey) {
            return { isValid: false, reason: "Can't move on a capital" };
        }
        if (toTile.castle == true) {
            return { isValid: false, reason: " Can't move on a castle." };
        }
        if (toTile.unit != null) { //merging
            let totalStrength = fromTile.unit.strength + toTile.unit.strength;
            if (totalStrength > maxStrength) {
                return { isValid: false, reason: "Can't exceed baron strength." };
            }
            return { isValid: true, type: "merge" };
        }
        return { isValid: true, type: "move" }
    }
    let isBordering = isTileBordersTerritory(toTile, territory, state.tiles);
    if (isBordering == false) { //checking if an attack is valid or not
        return { isValid: false, reason: "Invalid target." };
    }
    let defenseStrength = getDefenseStrength(toTile, state.tiles, state.territories);
    let attackStrength = fromTile.unit.strength;
    if (attackStrength <= defenseStrength) {//attacking
        return { isValid: false, reason: "Attacker's strength is too low." };
    }
    return { isValid: true, type: "capture" };
}

//executes the moved IF valid
export function executeMove(fromTile, toTile, move, state) {
    if (move.isValid == false || fromTile.unit == null) {
        return false;
    }
    let soldier = fromTile.unit;
    if (move.type == "move") {
        toTile.unit = soldier;
        fromTile.unit = null;
        if (toTile.tree == true || toTile.grave == true) {
            toTile.unit.moved = true;
        }
        toTile.tree = false;
        toTile.grave = false;
        return true;
    }
    if (move.type == "merge") {
        let isDestinationUnitMoved = toTile.unit.moved;
        toTile.unit.strength += soldier.strength;
        toTile.unit.moved = soldier.moved || isDestinationUnitMoved; //prevent resetting the soldiers attack status
        fromTile.unit = null;
        toTile.tree = false;
        toTile.grave = false;

        return true;
    }
    if (move.type == "capture") {
        let defendingTerritory = state.territories.get(toTile.territoryId);
        let targetKey = hexKey(toTile.q, toTile.r);
        if (defendingTerritory != undefined && defendingTerritory.active == true) {
            if (defendingTerritory.owner != state.currentPlayer && defendingTerritory.capitalKey == targetKey) { //destroying capital
                defendingTerritory.gold = 0;
            }
        }
        toTile.owner = state.currentPlayer;
        toTile.castle = false;
        toTile.tree = false;
        toTile.grave = false;
        toTile.unit = {
            strength: soldier.strength,
            moved: true
        }
        fromTile.unit = null;
        return true;
    }
    return false;
}

//return a tile's total defensive strength
export function getDefenseStrength(tile, tiles, territories) {
    if (tile == null || tile.owner == null) {
        return 0;
    }
    let defenseStrength = 0;
    let terrainDetails = getTerrainDetails(tile.terrain);//unit standing ona tile
    if (tile.unit != null) {
        defenseStrength = tile.unit.strength + terrainDetails.defense;
    }
    let territory = territories.get(tile.territoryId);
    let key = hexKey(tile.q, tile.r);
    if (territory != undefined && territory.active == true) { //capital's defense
        if (territory.capitalKey == key && defenseStrength < 1) {
            defenseStrength = 1
        }
    }
    if (tile.castle == true) {//castle defense
        let totalCastleDefense = castleDefense + terrainDetails.defense;
        if (totalCastleDefense > defenseStrength) {
            defenseStrength = totalCastleDefense;
        }
    }
    let neighbors = getNeighbors(tile.q, tile.r);
    for (let neighbor of neighbors) {
        if (neighbor.owner != tile.owner) {
            continue;
        }
        if (neighbor.unit != null) { //if a friendly unit is neghboring
            let unitStrenght = neighbor.unit.strength;
            if (unitStrenght > defenseStrength) {
                defenseStrength = unitStrenght;
            }
        }
        if (neighbor.castle == true && castleDefense > defenseStrength) { //neighboring castle
            defenseStrength = castleDefense;
        }
    }
    return defenseStrength;
}

//return boolean based on if a soldier's territory touches the targetTile
export function isTileBordersTerritory(targetTile, territory, tiles) {
    if (targetTile == null || territory == null) {
        return false;
    }
    let neighbors = getNeighbors(targetTile.q, targetTile.r);
    for (let neighbor of neighbors) {
        if (neighbor.owner == territory.owner && neighbor.territoryId == territory.id) {
            return true;
        }
    }
    return false;
}