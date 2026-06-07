/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Module 002 - pathfinding
 * Professional A* (A-Star) Pathfinding Engine adapted for Military Tactical Grid and Obstacle Costs
 */

export interface GridNode {
  x: number;
  y: number;
  elevation: number;
  isHostileZone: boolean;
  isMinefield: boolean;
}

export interface PathStep {
  x: number;
  y: number;
  cost: number;
}

/**
 * Tactical A* algorithm
 * Calculates optimal routing between tactical coordinates, accounting for altitude changes, minefield risk, and hostile observation points.
 */
export function findTacticalPath(
  grid: GridNode[][],
  start: { x: number; y: number },
  target: { x: number; y: number }
): PathStep[] {
  const numRows = grid.length;
  if (numRows === 0) return [];
  const numCols = grid[0].length;

  const openSet: { x: number; y: number; f: number; g: number; h: number; parent: any }[] = [];
  const closedSet = new Set<string>();

  const startH = Math.abs(start.x - target.x) + Math.abs(start.y - target.y);
  openSet.push({ x: start.x, y: start.y, f: startH, g: 0, h: startH, parent: null });

  while (openSet.length > 0) {
    // Sort openSet by f score (lowest first)
    openSet.sort((a, b) => a.f - b.f);
    const curr = openSet.shift()!;
    const currKey = `${curr.x},${curr.y}`;
    
    if (curr.x === target.x && curr.y === target.y) {
      // Reconstruct Path
      const path: PathStep[] = [];
      let step: any = curr;
      while (step !== null) {
        // Calculate cumulative cell cost
        const nodeData = grid[step.y][step.x];
        const multiplier = nodeData.isMinefield ? 50 : nodeData.isHostileZone ? 8 : 1;
        const slopeCost = nodeData.elevation / 1000;
        
        path.push({
          x: step.x,
          y: step.y,
          cost: parseFloat((multiplier + slopeCost).toFixed(2))
        });
        step = step.parent;
      }
      return path.reverse();
    }

    closedSet.add(currKey);

    // Neighbors (Up, Down, Left, Right)
    const dirs = [
      { dx: 0, dy: -1 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 }
    ];

    for (const dir of dirs) {
      const nx = curr.x + dir.dx;
      const ny = curr.y + dir.dy;

      if (nx >= 0 && nx < numCols && ny >= 0 && ny < numRows) {
        const neighborKey = `${nx},${ny}`;
        if (closedSet.has(neighborKey)) continue;

        const nodeData = grid[ny][nx];
        
        // Base edge cost = 1. Minefield adds 100. Hostile sight adds 15. Extreme elevation slope cost.
        let baseCost = 1.0;
        if (nodeData.isMinefield) baseCost += 100.0;
        if (nodeData.isHostileZone) baseCost += 15.0;
        
        // Elevation slope penalty
        const prevElevation = grid[curr.y][curr.x].elevation;
        const elevationDiff = Math.abs(nodeData.elevation - prevElevation);
        baseCost += (elevationDiff / 100) * 2; // Extra effort for climbing/descending

        const tentativeG = curr.g + baseCost;

        // Check if already in openSet
        const existing = openSet.find((item) => item.x === nx && item.y === ny);
        if (existing) {
          if (tentativeG < existing.g) {
            existing.g = tentativeG;
            existing.parent = curr;
            existing.h = Math.abs(nx - target.x) + Math.abs(ny - target.y);
            existing.f = existing.g + existing.h;
          }
        } else {
          const h = Math.abs(nx - target.x) + Math.abs(ny - target.y);
          openSet.push({
            x: nx,
            y: ny,
            g: tentativeG,
            h,
            f: tentativeG + h,
            parent: curr
          });
        }
      }
    }
  }

  // Path not found
  return [];
}
