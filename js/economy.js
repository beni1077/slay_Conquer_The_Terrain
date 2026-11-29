import { getTerrainDetails } from "./terrain.js";
import { unitUpkeep } from "./units.js";

//return the income of an individual tile
export function getTileIncome(tile) {
    if (tile == null || tile == undefined) {
        return 0;
    }
    if (tile.tree == true || tile.grave == true) {
        return 0;
    }
    let terrainDetails = getTerrainDetails(tile.terrain);

    return terrainDetails.income;
}

//returns an entire territory's income
export function calculateIncome(territory, tiles) {
    if (territory == null || territory == undefined) {
        return 0;
    }
    if (territory.active == false) {
        return 0;
    }
    let totalIncome = 0;

    for (let key of territory.tileKeys) {
        let currentTile = tiles.get(key);
        let currentTileIncome = getTileIncome(currentTile);
        totalIncome += currentTileIncome;
    }
    return totalIncome;
}

//processes all active territories  belonging to a player
export function processPlayerEconomy(state, playerId) {
    let playerEconomyDetails = { //player's economy
        playerId: playerId,
        totalIncome: 0,
        totalUpkeep: 0,
        bankruptcies: 0,
        deadSoldier: 0,
        territories: []
    }
    for (let territory of state.territories.values()) {
        if (territory.active == false || territory.owner != playerId) {
            continue;
        }
        let income = calculateIncome(territory, state.tiles);
        let upkeep = calculateUpkeep(territory, state.tiles);
        let startingGold = territory.gold;
        let availableGold = startingGold + income;
        let isBankrupt = false;
        let deadSoldier = 0;
        if (availableGold < upkeep) {
            isBankrupt = true;
            deadSoldier = bankruptTerritory(territory, state.tiles);
            playerEconomyDetails.bankruptcies += 1;
            playerEconomyDetails.deadSoldier += deadSoldier;
        }
        else {
            territory.gold = availableGold - upkeep;
        }
        playerEconomyDetails.totalIncome += income;
        playerEconomyDetails.totalUpkeep += upkeep;
        let territoryEconomy = { //only 1 territory's economy
            id: territory.id,
            startingGold: startingGold,
            income: income,
            upkeep: upkeep,
            endingGold: territory.gold,
            isBankrupt: isBankrupt,
            deadSoldier: deadSoldier
        }
        playerEconomyDetails.territories.push(territoryEconomy)
    }
    return playerEconomyDetails;
}

//return the total units upkeep of a territory
export function calculateUpkeep(territory, tiles) {
    if (territory == null || territory == undefined) {
        return 0;
    }
    if (territory.active == false) {
        return 0;
    }
    let totalUpkeep = 0;
    for (let key of territory.tileKeys) {
        let currentTile = tiles.get(key);
        if (currentTile == undefined || currentTile.unit == null) {
            continue;
        }
        let strength = currentTile.unit.strength;
        let upkeep = unitUpkeep[strength];
        if (upkeep != undefined) {
            totalUpkeep += upkeep;
        }
    }
    return totalUpkeep;
}

//sets a territory's properties according to bankruptcy rules, return number of dead soldiers
export function bankruptTerritory(territory, tiles) {
    let deadSoldier = 0;
    for (let key of territory.tileKeys) {
        let currentTile = tiles.get(key);
        if (currentTile == undefined || currentTile.unit == null) {
            continue;
        }
        currentTile.unit = null;
        currentTile.grave = true;
        currentTile.tree = false;
        deadSoldier += 1;
    }
    territory.gold = 0;
    return deadSoldier;
}