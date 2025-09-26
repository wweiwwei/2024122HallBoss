import EventName from "../Config/EventName";
import GameDataManager from "../DataManager/GameDataManager";
import MineManager, { MineMapRewardType, MineMapType } from "../DataManager/MineManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ArrayTool from "../Utils/ArrayTool";
import Queue from "../Utils/Queue";
import RoadSearchTool from "../Utils/RoadSearchTool";

export default class MineMapHelper {

    private static _instance: MineMapHelper;

    public static get s_instance(): MineMapHelper {
        if (!MineMapHelper._instance) {
            MineMapHelper._instance = new MineMapHelper();
        }
        return MineMapHelper._instance;
    }

    private playerPos: number[] = [];
    private reachablePos: Set<number>;
    private road: Set<number>;
    private needAjustPlayerPos: boolean = false;

    constructor() {
        this.init();
    }

    private init() {
        const playerPos = MineManager.s_instance.getMineData().playerPos;
        if (playerPos) {
            this.playerPos = playerPos;
        } else {
            this.playerPos = [0, 4];
            MineManager.s_instance.setPlayerPos(this.playerPos);
        }
    }

    PosFix() {
        // Pos Fix
        this.refReachable();
        const lastRowIndex = MineManager.s_instance.getMineData().currentMap.length - 1;
        //下一层条件
        const canReachNextFloor = () => {
            for (let j = 0; j < 6; j++) {
                if (this.reachablePos.has(lastRowIndex * 10 + j)) {
                    return true;
                }
            }
            return false;
        }
        if (canReachNextFloor()) return;
        const moveToAvailablePos = (floor: number) => {
            if (this.playerPos[0] < 0 || this.playerPos[1] < 0 || this.playerPos[0] > 5 || this.playerPos[1] > 5 || !canReachNextFloor()) {
                const map = MineManager.s_instance.getMineData().currentMap;
                for (let i = 0; i < 6; i++) {
                    if (map[floor][i].mapType === MineMapType.NULL) {
                        this.playerPos = [floor, i];
                        this.refReachable();
                        if (canReachNextFloor()) {
                            return true;
                        }
                    }
                }
            }
            return false;
        }
        // 尝试在2-4层寻找可以到达下一层的位置
        if (moveToAvailablePos(1)) return;
        if (moveToAvailablePos(2)) return;
        if (moveToAvailablePos(3)) return;
    }

    refReachable(refUI = true) {
        // if(this.mineClosing)return;
        const map = MineManager.s_instance.getMineData().currentMap;
        let i = this.playerPos[0];
        let j = this.playerPos[1];

        // 计算空路径
        const SearchMap = new Set<number>();
        const SearchQueue: Queue<number[]> = new Queue();
        const road: number[][] = [];
        SearchQueue.enqueue([i, j])
        SearchMap.add(i * 10 + j);
        const SearchTest = (x: number, y: number) => {
            if (map[x] && map[x][y] && map[x][y].mapType === MineMapType.NULL) {
                if (SearchMap.has(x * 10 + y)) {
                    return;
                } else {
                    SearchMap.add(x * 10 + y);
                    SearchQueue.enqueue([x, y]);
                }
            }
        }
        while (SearchQueue.getSize()) {
            const pos = SearchQueue.dequeue();
            road.push(pos);
            SearchTest(pos[0] - 1, pos[1]);
            SearchTest(pos[0] + 1, pos[1]);
            SearchTest(pos[0], pos[1] - 1);
            SearchTest(pos[0], pos[1] + 1);
        }
        this.road = new Set<number>();
        road.forEach(r => {
            this.road.add(r[0] * 10 + r[1]);
        })

        // 计算可到达区域
        const reachable = new Set<number>();
        const reachableTest = (x: number, y: number) => {
            if (map[x] && map[x][y] && map[x][y].mapType !== MineMapType.NULL) {
                reachable.add(x * 10 + y);
            }
        }
        road.forEach(r => {
            reachableTest(r[0] - 1, r[1]);
            reachableTest(r[0] + 1, r[1]);
            reachableTest(r[0], r[1] - 1);
            reachableTest(r[0], r[1] + 1);
        })
        this.reachablePos = reachable;
        if (refUI) {
            Dispatcher.dispatchEvent(EventName.refMineReachable);
        }
    }

    getPlayerPos() {
        // this.PosFix();
        return this.playerPos;
    }

    isReachable(pos: number[]) {
        return this.reachablePos.has(pos[0] * 10 + pos[1]);
    }

    setPlayerPosForHit(pos: number[]) {
        const searchRoad = (x: number, y: number) => {
            if (this.road.has(x * 10 + y)) {
                return true;
            } else {
                return false;
            }
        }
        let finalPos = [0, 0];
        if (searchRoad(pos[0], pos[1] + 1)) {
            finalPos = [pos[0], pos[1] + 1];
        } else if (searchRoad(pos[0] - 1, pos[1])) {
            finalPos = [pos[0] - 1, pos[1]];
        } else if (searchRoad(pos[0] + 1, pos[1])) {
            finalPos = [pos[0] + 1, pos[1]];
        } else {
            finalPos = [pos[0], pos[1] - 1];
        }
        this.playerPos = finalPos;
    }

    isCanRefreshNextFloor() {
        let hasRoad = false;
        const lastRowIndex = MineManager.s_instance.getMineData().currentMap.length - 1;
        for (let j = 0; j < 6; j++) {
            if (this.road.has(lastRowIndex * 10 + j)) {
                hasRoad = true;
            }
        }
        return hasRoad;
    }

    moveUpPlayer() {
        this.playerPos[0]--;
        if (this.playerPos[0] < 0) {
            const row = MineManager.s_instance.getMineData().currentMap[0];
            let x: number
            for (let j = 5; j >= 0; j--) {
                if (row[j].mapType === MineMapType.NULL) {
                    x = j;
                    break;
                }
            }
            this.playerPos = [0, x];
            this.needAjustPlayerPos = true;
        }
    }

    IsNeedAjustPlayerPos() {
        return this.needAjustPlayerPos;
    }

    PlayerPosAjust() {
        this.needAjustPlayerPos = false;
        const map = MineManager.s_instance.getMineData().currentMap;
        this.playerPos = [2, 6];
        const testRoad = () => {
            this.playerPos[1] -= 1;
            const isRoad = map[this.playerPos[0]][this.playerPos[1]].mapType === MineMapType.NULL;
            if (isRoad) {
                const d = this.getDijkstra();
                const canGo = d[d.length - 1].some(cell => cell.distance < 100);
                if (canGo) {
                    return true;
                } else {
                    return false;
                }
            } else {
                return false;
            }
        }
        while (!testRoad()) { }
        this.refReachable();
        this.needAjustPlayerPos = false;
    }

    private getDijkstra() {
        const map = MineManager.s_instance.getMineData().currentMap;
        const cost = map.map(row => row.map(cell => {
            if (cell.mapType === MineMapType.NULL) {
                return 0;
            } else if (cell.mapType === MineMapType.BRICK_1 || cell.mapType === MineMapType.MAP_BOMB || cell.mapType === MineMapType.BATTLE) {
                return 1;
            } else if (cell.mapType === MineMapType.BRICK_3) {
                return cell.life;
            } else if (cell.mapType === MineMapType.UNBREAKABLE_BRICK) {
                return Infinity;
            }
        }));
        let road: number[][] = [];
        let reachable: number[][] = [];
        this.road.forEach(r => {
            road.push([Math.floor(r / 10), r % 10]);
        })
        this.reachablePos.forEach(r => {
            reachable.push([Math.floor(r / 10), r % 10]);
        })
        const res = RoadSearchTool.Dijkstra(cost, this.playerPos, road, reachable);
        return res;
    }

    getNextAutoPos() {
        const map = MineManager.s_instance.getMineData().currentMap;
        let road: number[][] = [];
        let reachable: number[][] = [];
        this.road.forEach(r => {
            road.push([Math.floor(r / 10), r % 10]);
        })
        this.reachablePos.forEach(r => {
            reachable.push([Math.floor(r / 10), r % 10]);
        })
        const res = this.getDijkstra();
        const getRoute = (destination: number[]) => {
            if (res[destination[0]][destination[1]].distance < 100) {
                let route = [destination];
                let next = res[destination[0]][destination[1]].last;
                while (next[0] !== this.playerPos[0] || next[1] !== this.playerPos[1]) {
                    route.push(next);
                    next = res[next[0]][next[1]].last;
                }
                route.reverse();
                return route;
            } else {
                return null;
            }
        }

        const star: number[][] = [];
        const brick1withReward: number[][] = [];
        const brick3withReward: number[][] = [];
        const battle: number[][] = [];
        map.forEach((row, i) => {
            row.forEach((cell, j) => {
                if (cell.mapType === MineMapType.MAP_BOMB) {
                    star.push([i, j]);
                } else if (cell.mapType === MineMapType.BRICK_1) {
                    const tbl = GameDataManager.s_instance.getConfigPool().getMineRewardTblById(cell.rewardId);
                    if (tbl.RewardType !== MineMapRewardType.NULL) {
                        brick1withReward.push([i, j]);
                    }
                } else if (cell.mapType === MineMapType.BRICK_3) {
                    const tbl = GameDataManager.s_instance.getConfigPool().getMineRewardTblById(cell.rewardId);
                    if (tbl.RewardType !== MineMapRewardType.NULL) {
                        brick3withReward.push([i, j]);
                    }
                } else if (cell.mapType === MineMapType.BATTLE) {
                    battle.push([i, j]);
                }
            })
        })
        const tryFindRoute = () => {
            if (star.length) {
                const costList = star.map(p => res[p[0]][p[1]].distance);
                const minIndex = ArrayTool.getMinElementIndex(costList).minIndex;
                const route = getRoute(star[minIndex]);
                if (route) return route;
            }
            if (battle.length) {
                const costList = battle.map(p => res[p[0]][p[1]].distance);
                const minIndex = ArrayTool.getMinElementIndex(costList).minIndex;
                const route = getRoute(battle[minIndex]);
                if (route) return route;
            }
            if (brick1withReward.length) {
                const costList = brick1withReward.map(p => res[p[0]][p[1]].distance);
                const minIndex = ArrayTool.getMinElementIndex(costList).minIndex;
                const route = getRoute(brick1withReward[minIndex]);
                if (route) return route;
            }
            if (brick3withReward.length) {
                const costList = brick3withReward.map(p => res[p[0]][p[1]].distance);
                const minIndex = ArrayTool.getMinElementIndex(costList).minIndex;
                const route = getRoute(brick3withReward[minIndex]);
                if (route) return route;
            }
            const lastRow: number[][] = [];
            for (let i = 0; i < 6; i++) {
                lastRow.push([map.length - 1, i]);
            }
            const row = lastRow.filter(p => map[p[0]][p[1]].mapType !== MineMapType.NULL);
            if (row.length > 0) {
                const costList = row.map(p => res[p[0]][p[1]].distance);
                const minIndex = ArrayTool.getMinElementIndex(costList).minIndex;
                const route = getRoute(row[minIndex]);
                if (route) return route;
            }
            return null;
        }
        const itemRoute = tryFindRoute();
        if (itemRoute) {
            let next: number[];
            itemRoute.some(r => {
                if (map[r[0]][r[1]].mapType !== MineMapType.NULL) {
                    next = r;
                    return true;
                }
                return false;
            })
            if (next) {
                return next;
            }
        } else {
            const r = reachable.map(p => p[0]);
            const maxIndex = ArrayTool.getMaxElementIndex(r).maxIndex;
            return reachable[maxIndex];
        }
    }

    getRoad() {
        return this.road;
    }

}
