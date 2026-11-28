import { hexKey } from "./hex.js";
import { maxStrength } from "./units.js";

//checks all condition and only return true if the move is valid
export function isMoveValid(fromTile, toTile, state) {
    if (fromTile == undefined || toTile == undefined) {
        return { isValid: false, reason: "Tile not existing" };
    }
    if (fromTile == toTile) {
        return { isValid: false, reason: "Can not move to the same tile" };
    }
    if (fromTile.unit == null) {
        return { isValid: false, reason: "No soldier on the tile" };
    }
    if (fromTile.owner != state.currentPlayer) {
        return { isValid: false, reason: "This is not your soldier" }
    }
    if (fromTile.unit.moved == true) {
        return { isValid: false, reason: "Soldier already moved" };
    }
    let territory = state.territories.get(fromTile.territoryId);
    if (territory == undefined || territory.active == false) {
        return { isValid: false, reason: "Inactive territory" };
    }
    if (toTile.owner == fromTile.owner) {
        if (toTile.territoryId != fromTile.territoryId) {
            return { isValid: false, reason: "destination is another territory" };
        }
        let targetTileKey = hexKey(toTile.q, toTile.r);
        if (territory.capitalKey == targetTileKey) {
            return { isValid: false, reason: "can not move to a capital" };
        }
        if (toTile.castle == true) {
            return { isValid: false, reason: " Can not move to castle" };
        }
        if (toTile.unit != null) { //merging
            let totalStrength = fromTile.unit.strength + toTile.unit.strength;
            if (totalStrength > maxStrength) {
                return { isValid: false, reason: "Can not exceed max strength" };
            }
            return { isValid: true, type: "merge" };
        }
        return { isValid: true, type: "move" }
    }
    return { isValid: false, reason: "Cant attack yet" };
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
    return false;
}