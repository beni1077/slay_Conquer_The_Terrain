import { getTerrainDetails } from "./terrain.js";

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
        territories: []
    }
    for (let territory of state.territories.values()) {
        if (territory.active == false || territory.owner != playerId) {
            continue;
        }
        let income = calculateIncome(territory, state.tiles);
        let startingGold = territory.gold;
        territory.gold += income;
        playerEconomyDetails.totalIncome += income;
        let territoryEconomy = { //only 1 territory's economy
            id: territory.id,
            startingGold: startingGold,
            income: income,
            endingGold: territory.gold
        }
        playerEconomyDetails.territories.push(territoryEconomy)
    }
    return playerEconomyDetails;
}