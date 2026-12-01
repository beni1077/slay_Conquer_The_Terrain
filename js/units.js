import { hexKey } from "./hex.js";

export const unitCosts = { 1: 10 }
export const maxStrength = 4;
export const unitNames = {
    1: "Peasant",
    2: "Spearman",
    3: "Knight",
    4: "Baron",
};
export const unitUpkeep = {
    1: 2,
    2: 6,
    3: 18,
    4: 54
}

//creates a unit with the given strength
export function creatUnit(strength) {
    if (strength != 1 && strength != 2 && strength != 3 && strength != 4) {
        return null;
    }
    let unit = {
        strength: strength,
        moved: false
    }
    return unit;
}

//returns peasants recruitment cost if exists
export function getRecruitmentCost(tile, strength) {
    if (tile == null || tile == undefined || strength != 1) {
        return null;
    }
    if (tile.unit != null || tile.castle == true || tile.grave == true || tile.tree == true) {
        return null;
    }
    return unitCosts[1];
}

//return true if all the conditions needed are true
export function canRecruit(tile, territory, strenght, currentPlayer) {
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
    if (strenght != 1) {
        return false;
    }
    if (tile.unit != null || tile.castle == true || tile.grave == true || tile.tree == true) {
        return false;
    }
    let key = hexKey(tile.q, tile.r);
    if (territory.capitalKey == key) {
        return false;
    }
    return territory.gold >= unitCosts[1];
}

//recruits unit on the given tile
export function recruitUnit(tile, territory, strenght, currentPlayer) {
    let isRecruitmentAllowed = canRecruit(tile, territory, strenght, currentPlayer);

    if (isRecruitmentAllowed == false) {
        return false;
    }
    territory.gold -= unitCosts[1];
    tile.unit = creatUnit(strenght);
    return true;
}
//resets unit movements of a player
export function resetMovement(state, playerId) {
    for (let tile of state.tiles.values()) {
        if (tile.owner == playerId && tile.unit != null) {
            tile.unit.moved = false;
        }
    }
}