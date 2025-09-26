
export default class RoadSearchTool {

    /**
    * 传入一个地图矩阵，标明每一格的消耗，返回每一点消耗和路径的矩阵
    * 
    */
    public static Dijkstra(map: number[][], begin: number[], road: number[][], reachale: number[][]) {
        const posToIndex = (pos: number[]) => {
            return pos[0] * 1000 + pos[1];
        }
        const indexToPos = (index: number) => {
            return [Math.floor(index / 1000), index % 1000]
        }
        const closeList: Set<number> = new Set();
        const completeList: number[][] = [];
        const res = map.map(row => row.map(cell => {
            return {
                distance: Infinity,//距离
                last: null,
                isShortest: false//是否是最短
            }
        }));
        road.forEach(r => {
            res[r[0]][r[1]] = { distance: 0, last: begin, isShortest: true };
            completeList.push(r);
            closeList.add(posToIndex(r));
        })
        reachale.forEach(r => {
            res[r[0]][r[1]] = { distance: map[r[0]][r[1]], last: begin, isShortest: true };
            completeList.push(r);
            closeList.add(posToIndex(r));
        })

        let margin: Set<number> = new Set();

        const getMargin = () => {
            margin = new Set();
            completeList.forEach(p => {
                const search = (i: number, j: number) => {
                    const index = posToIndex([i, j]);
                    if (map[i] !== undefined && map[i][j] !== undefined) {
                        if (!closeList.has(index)) {
                            margin.add(index);
                        }
                    }
                }
                search(p[0] + 1, p[1]);
                search(p[0] - 1, p[1]);
                search(p[0], p[1] + 1);
                search(p[0], p[1] - 1);
            })
        }
        const findMin = () => {
            let minPos = indexToPos(Array.from(margin)[0]);
            let mindistance = res[minPos[0]][minPos[1]].distance;
            margin.forEach(index => {
                const marginPos = indexToPos(index);
                const search = (i: number) => {
                    if (closeList.has(i)) {
                        const pos = indexToPos(i);
                        const cost = map[marginPos[0]][marginPos[1]];
                        const newCost = cost + res[pos[0]][pos[1]].distance;
                        if (newCost < res[marginPos[0]][marginPos[1]].distance) {
                            res[marginPos[0]][marginPos[1]].distance = newCost;
                            res[marginPos[0]][marginPos[1]].last = pos;
                        }
                    }
                }
                search(index - 1000);
                search(index + 1000);
                search(index - 1);
                search(index + 1);
                if (res[marginPos[0]][marginPos[1]].distance < mindistance) {
                    minPos = marginPos;
                    mindistance = res[marginPos[0]][marginPos[1]].distance;
                }
            })
            res[minPos[0]][minPos[1]].isShortest = true;
            completeList.push(minPos);
            closeList.add(posToIndex(minPos));
        }

        const mapSize = map.length * map[0].length;
        while (completeList.length < mapSize) {
            getMargin();
            findMin();
        }

        return res;
    }

    /**
     * 从二维矩阵中找出有足够空位的地方，默认-1为空位
     * 如果找到，返回左上角的坐标，没找到返回null
     */
    static findEmptyPlace(map: number[][], width: number, height: number, searchRange?: { y: number, x: number, width: number, height: number }): { x: number, y: number } | null {
        const test = (x: number, y: number) => {
            if (x < 0) return false
            if (y < 0) return false
            if (x + width > map[0].length) return false
            if (y + height > map.length) return false
            for (let i = y; i < y + height; i++) {
                for (let j = x; j < x + width; j++) {
                    if (map[i][j] !== -1) {
                        return false
                    }
                }
            }
            return true
        }
        if (searchRange) {
            for (let y = searchRange.y; y < searchRange.y + searchRange.height; y++) {
                for (let x = searchRange.x; x < searchRange.x + searchRange.width; x++) {
                    if (test(x, y)) return { x, y }
                }
            }
        } else {
            for (let y = 0; y < map.length; y++) {
                for (let x = 0; x < map[0].length; x++) {
                    if (test(x, y)) return { x, y }
                }
            }
        }
        return null
    }

}