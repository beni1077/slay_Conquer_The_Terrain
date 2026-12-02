# slay_Conqueror_The_Terrain
The original "Slay"s recreation and redesign

Slay: Prototype Documentation
Introduction
The development of the prototype was built from 3 bigger steps. The first one was breaking down the whole project to achievable milestone which produced 24 milestones after all. The second step was breaking the milestone down to smaller components and what the milestones should contain. And for the final step creating the actual functions for the milestones and describing what will they do in the code. After that I could write myself even more detailed function descriptions in the forms of pseudocode/ plain English description. And after that I only had to write the actual code, which was easier with all the breakdown beforehand. This document therefore provides and overview of the milestones, what the milestones serve, and all the function which I used in the code with a short description. The documentation was developing both before and after the making of the prototype.
Milestones
1.	Canvas Setup
2.	Drawing Hexagons
3.	Hexagonal Coordinate System
4.	Basic Map Creation
5.	Hexagonal Neighbors and Distance
6.	Mouse Click and Hexagon Selection
7.	Player Creation and Tile Ownership
8.	Weighted Island Generation
9.	Terrain Generation
10.	Starting Territory Generation
11.	Game State and Game Engine
12.	Territory Detection and Capital Placement
13.	Territory Economy and Income
14.	Soldier Creation and Recruitment
15.	Soldier Selection, Movement and Merging
16.	Defense, Combat and Tile Capturing
17.	Territory Recalculation
18.	Castle Construction
19.	Soldier Upkeep and Bankruptcy
20.	Trees and Graves
21.	AI
22.	Turn Management and Game Over
23.	User Interface and Inspector
24.	Final Drawing, Integration and Cleanup

 
1. Canvas Setup
Files used: index.html, style.css, game.js
Idea: Create a canvas in the browser with 2D drawing context before adding any game logic.
No function was needed, only basic HTML and CSS elements
2. Drawing Hexagons
Files used: draw.js
Idea: Create one reusable drawing operation rather than manually drawing each tile.
Function in the code: drawHexagon()
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
3. Hexagonal Coordinate System
Files used: hex.js
Idea: The game logic will use hexagonal (axial) coordinates, but for the drawing I will need pixel coordinates, so I needed a function to convert it. Also, I needed to position the hexagon at the center off the board, so I needed to add offset to them.
Function in the code: hexToPixel()
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)

4. Basic Map Creation
Files used: map.js, hex.js, draw.js
Idea: Store tiles in a Map using coordinates as ID keys and draw them by looping through the stored objects.
Function in code: hexKey()
Purpose: Combine hex coordinates into a string key. Which will later serve is ID-s for the hexagons
Function in code: createTile()
Create a tile object, later extend it with ownership, terrain and other objects on it.
Function in code: createMap()
Purpose: Clear the previous map and create a hexagonal grid within the given radius.
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
Function in code: drawMap()
Purpose: Draw every stored tile on the canvas.
 Later: I expanded it to draw all board layers in order.
5. Hexagonal Neighbors and Distance
Files used: map.js, hex.js
Idea: Use six hexagonal directions for searching for hex neighbors and a calculate tile’s distance from each other
Function in code: getTile()
Purpose: Find a tile by its coordinate key.
Function in code: getNeighbors()
Purpose: Search for existing tiles in the six neighboring directions.
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
Function in code: hexDistance()
Purpose: Calculate the number of hexes between two hexagonal positions.
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
6. Mouse Click and Hexagon Selection
Files used: hex.js, game.js, draw.js
Idea: Transform canvas clicks into the actual hexagonal coordinates, so the game can recognize which tile the player is clicking.
Function in code: pixelToHex()
Purpose: Convert a canvas position into axial coordinates and round it to a tile.
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
Function in code: hexRound()
Purpose rounds axial coordinates while still accounting for the cube coordinates.
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
Function in code: drawMap() (extension)
Purpose: Highlight the selected tile. The canvas click event listener gives the clicked position into highlighting logic.
7. Player Creation and Tile Ownership
Files used: player.js, map.js, draw.js
Idea: Give human and AI players IDs and colors, store ownership on each tile.
Function in code: createPlayers()
Purpose: Reset the players list and create one with one human and the asked number of AI opponents.
Function in code: getPlayer()
Purpose: Find a player by ID.
Function in code: setTileOwner()
Purpose: Change the owner of an existing tile.
Function in code: drawMap() (extension)
Purpose: Use player colors to make a difference between owned tiles and neutral land.
8. Weighted Island Generation
Files used: map.js, random.js
Idea: Replace the simple grid with connected, randomly grown islands. Weight frontier positions to get more varied shape, while still staying mostly connected.
Function in code: randomInt()
Purpose: Return a random integer within a scale.
Research used: [2] https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random  (MDN contributors, 2025)
Function in code: randomItem()
Purpose: Selects a random array element or returns undefined if the array is empty.
Research used: [2] https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random  (MDN contributors, 2025)
Function in code: addTile()
Purpose: Add a tile based on the given coordinates if it’s not existing yet.
Function in code: getEmptyNeighbors()
Purpose: Return unoccupied neighbor coordinates.
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
Function in code: getFrontier()
Purpose: collects unique empty positions next to the existing tiles within the limitations.
Important: I used ChatGPT to help me understand this concept (OpenAI, 2026) [9]
Research used: [3] https://www.mat.uniroma2.it/~rds/Img/Becchetti.pdf (Becchetti, 2022)
Function in code: countExistingNeighbors()
Purpose: count existing neighbors of a position.
Function in code: getWeightedGrowth()
Purpose: Scores a growth position using compactness, distance from the center and randomness.
Important: I used ChatGPT to help me understand this concept (OpenAI, 2026) [9]
Research used: [2] https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random  (MDN contributors, 2025)
Research used: [4] https://www.pcgbook.com/ (Shaker et al., 2016)
Function in code: growMainIsland()
Purpose: Expand the island by weighted random selection until the target size is reached.
Important: I used ChatGPT to help me understand this concept (OpenAI, 2026) [9]
Research used: [5] https://www.sciencedirect.com/science/article/pii/S0378437111009010?via%3Dihub (Lipowski & Lipowska, 2012)
Function in code: generateMap()
Purpose: Clear the map, generate an island and later terrain and starting-territory generation as well.
9. Terrain Generation
Files used: terrain.js, map.js
Idea: Introduce terrain as tiles with income, defense and building properties. Distribute special terrain randomly on the map.
Function in code: getTerrainDetails()
Purpose: Return the details of a terrain type.
Function in code: setTileTerrainTo()
Purpose: Change the terrain of an existing tile. (Mostly for testing purposes)
Function in code: getAvailableTiles()
Purpose: Collect grass tiles available for special terrain placement.
Function in code: shuffleArray()
Purpose: Return a shuffled copy of an array using random swaps.
Research used: [6] https://javascript.info/array-methods#shuffle-an-array  (JavaScript.info, n.d.)
Function in code: hasNearbySpecialTile()
Purpose: Check if any neighbor tile has special terrain
Function in code: getIsolatedTiles()
Purpose: Get the tiles which doesn’t have special terrain in their neighbors.
Function in code: placeTerrain()
Purpose: Place a requested terrain type in small groups, based on available space.
Research used: [1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
Research used: [3] https://www.mat.uniroma2.it/~rds/Img/Becchetti.pdf (Becchetti, 2022)
Research used: [7] https://www.redblobgames.com/x/1843-planet-generation/ (Patel, 2018)
Function in code: generateTerrain()
Purpose: Reset terrain and distributes special types based on target amount.

10. Starting Territory Generation
Files used : map.js
Idea: Randomly spread starting positions and grow small groups as player’s starting territories. Preferably away from each other.
Function in code: distanceToClosestStartingTile()
Purpose: Find the distance to the closest starting tile, or to the center if this is the first.
Research used: [8] https://ms609.github.io/Coreset/reference/FarFirst.html (Smith, n.d.)
Function in code: chooseTerritoryStartingTiles()
Purpose: Choose starting positions that are spread out, with some randomness in the selection.
Research used: [7] https://www.redblobgames.com/x/1843-planet-generation/ (Patel, 2018)
Function in code: countFriendlyNeighbors()
Purpose: count the neighboring tiles owned by the same player.
Function in code: assingStartingTerritories()
Purpose: Give players starting regions and grow them into neutral tiles by the given range.
Function in code: generateMap() (extension)
Purpose: Add starting territory generation to the map setup.
11. Game State and Game Engine
Files used: state.js, engine.js, game.js
Idea: Organize game data in a more structured way, where the engine executes the different systems.
Method in code: createGameState()
Purpose: Create the object where I keep the information needed to run the game.
Method in code: gameEngine.constructor()
Purpose: Store the game state and the canvas drawing context inside the engine.
Method in code: gameEngine.input()
Purpose: receive a player action, updates the game and draws it again.
Method in code: gameEngine.update()
Purpose: Decide which action to run and block normal actions when the game is over.
Method in code: gameEngine.newGame()
Purpose: create the players and map and resets the information from the previous game.

Method in code: gameEngine.handleCanvasClick()
Purpose: Find the tile where the player clicked and update the selection. (Later it also handles soldier interaction.)
Method in code: gameEngine.getSelectedTile()
Purpose: Find the currently selected tile, or null if there is none.
Method in code: gameEngine.draw()
Purpose: Draw the game board.
12. Territory Detection and Capital Placement
Files used: territory.js, engine.js, draw.js
Idea: Treat connected same-owner tiles as territories and give them a capital, if they don’t already have one.
Function in code: findConnectedGroups()
Purpose: Find groups of connected tiles that belong to the same player using a queue and loop through it.
Research used: [10] https://cp-algorithms.com/graph/breadth-first-search.html (CP-Algorithms, 2026)
Function in code: calculateTerritories()
Purpose: create the territories and gives their tiles the correct territory IDs.
Function in code: getTileTerritory()
Purpose: find the territory that a tile belongs to.
Function in code: isCapitalTileFree()
Purpose: Check if a tile is empty enough to place a capital on it.
Function in code: getCapitalPriorityNumber()
Purpose: give possible capital tiles a priority based on their terrain and what is on them.
Function in code: chooseCapital()
Purpose: Choose a capital based on tile priority and how close it is to the other tiles in the territory.
Method in code: gameEngine.recalculateTerritories(...)
Purpose: update the territories stored in the game state and the next territory ID.
Function in code: drawImage()
Purpose: draw an image in the middle of a tile.
Function in code: drawCapital(ctx, territories)
Purpose: draw the capitals of active territories.


13. Territory Economy and Income
Files used: economy.js, territory.js
Idea: Give each active territory its own treasury and calculate income from its tiles.
Function in code: getTileIncome()
Purpose: give the income of a tile. Trees and graves block its income.
Function in code: calculateIncome()
Purpose: add up the income of all tiles in an active territory.
Function in code: processPlayerEconomy()
Purpose: processes the economy of a player's active territories and returns a report of it.
Function in code: calculateTerritories() (extension)
Purpose: I added starting gold for newly initialized active territories.
14. Soldier Creation and Recruitment
Files used: units.js, engine.js, draw.js
Idea: Represent soldiers by strength and action state. Purchase peasants using the selected territory's treasury and validate recruitment.
Function in code: creatUnit()
Purpose: Create a soldier with its strength and an unused action.
Function in code: getRecruitmentCost()
Purpose: Get the recruitment cost of a peasant if the tile is suitable.
Function in code: canRecruit()
Purpose: Check if the player is allowed to recruit on the tile and has enough gold.
Function in code: recruitUnit()
Purpose: check recruitment, take the gold and put the new soldier on the tile.
Method in code: gameEngine.getSelectedTerritory()
Purpose: find the territory of the tile that is currently selected.
Method in code: gameEngine.handleRecruitment()
Purpose: try to recruit a soldier on the selected tile and update the selection or feedback.
Function in code: drawSoldeirs()
Purpose: draw soldiers based on their strength and makes human soldiers that used their action look faded.

15. Soldier Selection, Movement and Merging
Files used: combat.js, engine.js, draw.js
Idea: Separate move validation from execution. Allow free movement in a territory and combine soldiers without exceeding maximum strength.
Method in code: gameEngine.handleTileClick()
Purpose: handle selecting soldiers and trying to move or merge them when the player clicks another tile.
Function in code: isMoveValid()
Purpose: check whether a move is allowed and return the move type or the reason if it is not allowed.
Function in code: executeMove()
Purpose: move or merge soldiers after validation and keeps track of whether their action was used.
drawMap() (extension)
Purpose: I added a different highlight for selected soldiers.
16. Defense, Combat and Tile Capturing
Files used: combat.js, buildings.js
Idea: Calculate defense from units, buildings, terrain and nearby friendly protection. Require an attacker to exceed defense.
Function in code: getDefenseStrength()
Purpose: find the strongest defense protecting a tile, including terrain, units, buildings and friendly neighbors.
Function in code: isTileBordersTerritory()
Purpose: check if the target tile is next to the attacking territory.
Function in code: isMoveValid() (extension)
Purpose: I added checks for attacking other tiles, including if they border the territory and if the soldier is strong enough.
Function in code: executeMove() (extension)
Purpose: Added capturing so a soldier can take ownership of a tile, remove obstacles and use action. Capturing a capital also destroys its treasury.
17. Territory Recalculation
Files used: territory.js, engine.js
Idea: Rebuild connected territories after capture with IDs, treasuries and capitals through splits and merges.
Function in code: matchOldTerritories()
Purpose: match old territories to new ones by finding the biggest overlap of tiles owned by the same player.
Function in code: findExistingCapital()
Purpose: check whether an old capital can still be used in the new territory.
Function in code: moveSoldierAwayFromCapital()
Purpose: move a soldier away from a new capital to the closest suitable tile, or remove it if there is no space.
Function in code: calculateTerritories() (extension)
I extended this to keep territory IDs and gold where possible, combine treasuries and update capitals.
Method in code: gameEngine.recalculateTerritories(...) (extension)
Added territory updates after captures.
18. Castle Construction
Files used: buildings.js, engine.js, draw.js
Idea: Add permanent buildings with construction costs, terrain restrictions and a territory limit.
Function in code: countCastlesPerTerritory()
Purpose: count how many castles a territory has.
Function in code: canBuildCastle()
Purpose: Check if a castle can be built on a tile, including the terrain, castle limit and available gold.
Function in code: buildCastle()
Purpose: check the building rules, take the gold and place a castle.
Method in code: gameEngine.handleCastleBuilding()
Purpose: try to build a castle on the selected tile and give feedback.
Function in code: drawCastles()
Purpose: draws castles on the tiles that contain them.
19. Soldier Upkeep and Bankruptcy
Files used: economy.js, units.js
Idea: Make stronger armies economically harder to maintain by charging upkeep. Convert unpaid soldiers into graves.
Function in code: calculateUpkeep()
Purpose: add up the upkeep costs of soldiers in an active territory.
Function in code: bankruptTerritory()
Purpose: remove the soldiers in a bankrupt territory, replace them with graves and sets its gold to zero.
Function in code: processPlayerEconomy() (extension)
Purpose: Added upkeep payments and bankruptcy to the economy calculation.
20. Trees and Graves
Files used: trees.js, draw.js, engine.js
Idea: Introduce trees and graves that suppress income, grow over time and connect bankruptcy to land recovery.
Function in code: canGrowTree()
Purpose: check if a tile is suitable for a tree to grow on it.
Function in code: generateStartingTrees()
Purpose: randomly place trees on suitable tiles when a game starts.
Function in code: convertGravesToTrees()
Purpose: Change a player's graves into trees.
Function in code: spreadTrees()
Purpose: give existing trees a chance to spread to neighboring tiles. New trees can’t spread again in the same turn.
Function in code: drawTreeAndGrave()
Purpose: draw the tree and grave images on the map.
Method in code: gameEngine.newGame() (extension)
Purpose: added starting trees after the territories and capitals have been created.
21. AI
Files used: ai.js
Idea: Use rule-based decisions and scoring system. Recruit only if it has some reserve, prioritize captures, merge, reposition and build defenses.
Function in code: getEnemyNeighbors()
Purpose: find neighboring tiles that belong to someone else or to noone.
Function in code: getBorderTargets()
Purpose: Collect the enemy and neutral tiles around a territory without duplicates.
Function in code: getDistanceToTerritoryBorder()
Purpose:  find how far a tile is from the closest friendly border tile.
Function in code: getActiveTerritories()
Purpose: find the active territories belonging to the current player.
Function in code: getAvailableSoldiers()
Purpose: find the current player's soldiers that still have an action left.
Function in code: recruitForTerritory()
Purpose: check if the AI can afford a peasant and its upkeep, then choose an available tile using scores.
Function in code: decideToMerge()
Purpose: Look for a merge that would make an attack possible that was not possible before.
Function in code: findReposition()
Purpose: try to clear a friendly tree or move the soldier closer to the border.
Function in code: bestTileAttackScore()
Purpose: give a target a score based on ownership, defense, trees and whether it has a capital.
Function in code: findBestAttack()
Purpose: choose the best legal attack with the highest score.
Function in  code: buildCastleForTerritory()
Purpose: choose a suitable castle location while keeping some gold in reserve and avoiding nearby castles.
Function in code: performSoldierAction()
Purpose: make the AI try an attack first, then a merge and attack, and finally repositioning.
Function in code: performAiTurn()
Purpose: run the AI's recruitment, soldier actions and castle building and returns a report about it.
22. Turn Management and Game Over
Files used: engine.js, player.js, units.js
Idea: Go through surviving players, process economy, restore actions and determine victory or defeat.
Function in code: resetMovement()
Purpose: let a player soldiers use their actions again.
Function in code: countPlayerTiles()
Purpose: count the tiles owned by a player.
Method in code: gameEngine.getNextPlayer()
Purpose: find the next player in turn order who has not been eliminated.
Method in code: gameEngine.finishPlayerTurn()
Purpose: finish a player's turn by converting graves, processing the economy, moving to the next player and resetting movement.
Method in code: gameEngine.performCurrentAiTurn()
Purpose: run the current AI player's turn and allows territories to be updated after captures.
Method in code: updateTerritories() (extension)
Purpose: call the engine to update territories after an AI capture.

Method in code: gameEngine.endTurn()
Purpose: end the human player's turn and run the AI’s turns until it is the human's turn again or the game ends.
Method in code: gameEngine.updateEliminatedPlayers()
Purpose: mark players as eliminated when they no longer own any tiles.
Method in code: gameEngine.countSurvivingAi()
Purpose: count the AI players that are still in the game.
Method in code: gameEngine.checkGameOver()
Purpose: check if the human has lost all their land or if all AI players have been eliminated.
23. User Interface and Inspector
Files used: inspector.js, game.js, engine.js, index.html, style.css
Idea: Connection HTML buttons and other elements to the game
Function in code: drawStatus()
Purpose: show the current round and player, or that the game is over.
Function in code: drawSelectedTerritory()
Purpose: show the selected territory's gold, income, upkeep, net income and castles.
Function in code: drawSelectedTile()
Purpose: Show the defense and income of the selected tile.
Function in code: drawRecruitmentControls()
Purpose: Updates the recruitment button depending on if recruitment is allowed.
Function in code: drawBuildingControls()
Purpose: Update the castle button depending on whether building is allowed.
Function in code: drawRecruitmentMessage()
Purpose: show a message explaining the result of an action.
Function in code: drawGameResult()
Purpose: show whether the player won or lost and disable the end-turn button when the game is over.
Method in code: gameEngine.draw() (extension)
Purpose: I extended this to update the board, inspector, buttons and game result together.
Method in code: gameEngine.input() (extension)
Purpose: Added clearing old feedback before a new action is processed.

24. Final Drawing, Integration and Cleanup
Files used: draw.js, engine.js, combat.js, game.js
Idea: Draw visual layers in order, finish up every file, before the first playtests.
Function in code: hexPath()
Purpose: create the outline of a hexagon so I can reuse it for drawing and highlighting tiles.
[1] https://www.redblobgames.com/grids/hexagons/ (Patel, 2026)
Function in code: drawWater()
Purpose: fill the background of the canvas with water.
Function in code: drawTerrain()
Purpose: draw the special terrain images on their tiles.
Function in code: drawSelection()
Purpose: draw an outline around the selected tile, with a different color for a selected soldier.
Function in code: drawHexagon() (extension)
Purpose: changed this to use the hexagon path instead of calculating the corners again.
Functions in code: drawMap() (extension)
Purpose: organized the drawing order so terrain, objects, soldiers, capitals and selection are visible over the tiles.
Method in code: gameEngine.handleTileClick() (extension)
Purpose: added feedback for invalid moves and failed actions so the player knows why something did not work.



 References
[1] Patel, A. J. (2026, April). Hexagonal grids. Red Blob Games.
https://www.redblobgames.com/grids/hexagons/
[2] MDN contributors. (2025, July 10). Math.random(). MDN Web Docs. 
https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/random
[3] Becchetti, L. (2022, May 30). Dynamic random networks with node churn [Conference presentation slides]. A Day on Random Graphs. https://www.mat.uniroma2.it/~rds/Img/Becchetti.pdf
[4] Shaker, N., Togelius, J., & Nelson, M. J. (2016). Procedural content generation in games: A textbook and an overview of current research. Springer. https://www.pcgbook.com/
[5] Lipowski, A., & Lipowska, D. (2012). Roulette-wheel selection via stochastic acceptance. Physica A: Statistical Mechanics and Its Applications
https://www.sciencedirect.com/science/article/pii/S0378437111009010?via%3Dihub
[6] JavaScript.info. (n.d.). Array methods. https://javascript.info/array-methods#shuffle-an-array
[7] Patel, A. J. (2018). Procedural map generation on a sphere. Red Blob Games. https://www.redblobgames.com/x/1843-planet-generation/
[8] Smith, M. R. (n.d.). Greedy farthest-first point selection. Coreset.
https://ms609.github.io/Coreset/reference/FarFirst.html
[9] OpenAI. (2026). ChatGPT (GPT-6.2) [Large language model]. https://chatgpt.com/
[10] CP-Algorithms. (2026, September 18). Breadth-first search.
https://cp-algorithms.com/graph/breadth-first-search.html



