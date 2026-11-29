import { hexKey } from "./hex.js";
import { getNeighbors } from "./map.js";
import { randomItem } from "./random.js";

export const initialTreeChance = 0.12;
export const treeSpreadingChance = 0.08;

//check if a tile can have a tree according to the rules
export function canGrowTree(tile, territories) {
    if (tile == null || tile == undefined) {
        return false;
    }
    if (tile.tree == true || tile.grave == true || tile.unit != null || tile.castle == true) {
        return false;
    }
    let currentTerritory = territories.get(tile.territoryId);
    let key = hexKey(tile.q, tile.r);
    if (currentTerritory != undefined && currentTerritory.active == true && currentTerritory.capitalKey == key) {
        return false;
    }
    return true;
}

//return the number of starting trees created
export function generateStartingTrees(state) {
    let createdTrees = 0;

    for (let tile of state.tiles.values()) {
        if (Math.random() < initialTreeChance && canGrowTree(tile, state.territories) == true) {
            tile.tree = true;
            createdTrees += 1;
        }
    }
    return createdTrees;
}

//return number of graves converted to trees
export function convertGravesToTrees(state, playerId) {
    let convertedGraves = 0;

    for (let tile of state.tiles.values()) {
        if (tile.owner == playerId && tile.grave == true) {
            tile.grave = false;
            tile.tree = true;
            convertedGraves += 1;
        }
    }
    return convertedGraves;
}

//if a tree has suitable neighbor and the random chance succeeds spread that tree there
export function spreadTrees(state) {
    let existingTrees = [];

    for (let tile of state.tiles.values()) {//collecting trees from the map
        if (tile.tree == true) {
            existingTrees.push(tile);
        }
    }
    let newTreeKeys = new Set();
    for (let tree of existingTrees) { //sorting trees by randomchance
        if (Math.random() >= treeSpreadingChance) {
            continue;
        }
        let candidates = [];
        let neighbors = getNeighbors(tree.q, tree.r)
        for (let neighbor of neighbors) { //collecting suitable neighbors
            if (canGrowTree(neighbor, state.territories) == true) {
                candidates.push(neighbor);
            }
        }
        if (candidates.length == 0) {
            continue;
        }
        let chosenTile = randomItem(candidates); //choosing randomly from the suitables
        let key = hexKey(chosenTile.q, chosenTile.r);
        newTreeKeys.add(key);
    }
    for (let key of newTreeKeys) { //spreading(creating) the new tree
        let currentTile = state.tiles.get(key);
        if (canGrowTree(currentTile, state.territories) == true) {
            currentTile.tree = true;
        }
    }
    return newTreeKeys.size;
}