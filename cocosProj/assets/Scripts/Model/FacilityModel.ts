import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { CaveState } from "../DataManager/BattleManager";
import { FacilityExpData } from "../DataManager/FacilityManager";
import { LvMissionDataHelper } from "../DataManager/MissionManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { BattleMapTbl } from "../tblDataManager/BattleMapTbl";
import ArrayTool from "../Utils/ArrayTool";
import CalculateTool from "../Utils/CalculateTool";

export class FacilityModel {
    /** 获取可建造建筑列表 */
    get facilityStock(): number[] {
        const builded = Object.keys(ArrayTool.ObjectFilter(this.facilityLevel, v => v > 1000)).map(x => Number(x))
        return GIndex.facility.buildableFacility.filter(x => !builded.includes(x));
    }
    /** 所有已经建造的建筑 */
    get allBuildedFacility(): number[] {
        return Object.keys(ArrayTool.ObjectFilter(this.facilityLevel, v => v > 0)).map(i => Number(i))
    }
    /** 获取建筑工作中的员工 */
    get employeeSlot(): { [id: number]: number } { return GServer.cache.facilityEmployeeWork }
    /** 获取当前地图信息 */
    get map(): number[][] { return GServer.cache.facilityMap }
    /** 获取已占领楼层信息 */
    private get mapOccupied(): { [y: number]: number[] } { return GServer.cache.facilityMapOccupied }
    /** 获取全部建筑等级信息 */
    private get facilityLevel(): { [id: number]: number } { return GServer.cache.facilityLevel }
    /** 获取所有的生产建筑库存 */
    private get allMaterialStock(): { [id: number]: number } { return GServer.cache.facilityMaterialStock }
    /** 收获生产建筑产生的材料 */
    harvestMaterial(facilityId: number) { return GServer.request("harvestMaterial", { facilityId }) }
    /** 获取特定位置上的建筑id */
    getFacilityByPos(x: number, y: number): number { return this.map[y][x] }

    getUnlockCave(y: number) {
        if (this.mapOccupied[y]) {
            return this.mapOccupied[y];
        } else {
            return [];
        }
    }
    getFacilityLevel(facilityId: number): number {
        const lv = this.facilityLevel[facilityId]
        return lv ? lv : 0
    }

    getMaxFloor() {
        const Floors = Object.keys(this.mapOccupied).map(f => Number(f))
        if (Floors.length === 0) return 2;
        return Math.max(...Floors) + 1;
    }

    isFloorComplete(y: number, x: number) {
        const completeFloor = this.mapOccupied
        if (!completeFloor[y]) {
            return false;
        }
        return completeFloor[y].indexOf(x) > -1;
    }

    getAllChallengeableFloor(): { floor: number, x: number[] } {
        const maxFloor = this.getMaxFloor() - 1;
        const map = this.map;
        if (maxFloor === 1) {
            return { floor: 2, x: [map[2].indexOf(3)] };
        }
        if (this.mapOccupied[maxFloor].length < 9) {
            const xAvailable: number[] = [];
            const minX = Math.min(...this.mapOccupied[maxFloor]);
            const maxX = Math.max(...this.mapOccupied[maxFloor]);
            if (minX > 1) {
                xAvailable.push(minX - 1);
            }
            if (maxX < 9) {
                xAvailable.push(maxX + 1);
            }
            return { floor: maxFloor, x: xAvailable };
        } else {
            if (GIndex.facility.gameMaxFloor) {
                const indexOf3 = map[maxFloor + 1].indexOf(3);
                if (indexOf3 > -1) {
                    return { floor: maxFloor + 1, x: [indexOf3] };
                } else {
                    return null;
                }
            }
        }
        return null;
    }

    getCaveState(caveY: number, caveX: number): CaveState {
        const tbl = GIndex.facility.battleMapTblByFloor.get(caveY, caveX)
        if (!tbl && (caveX !== 0 && caveX !== 10)) return CaveState.None;
        if (this.isFloorComplete(caveY, caveX)) return CaveState.None;
        const UndergroundFacilityState = (posX: number, posY: number): FacilityStates => {
            const facilityInfo = GIndex.facility.underGroundFacilityInfo.get(posY, posX)
            if (facilityInfo) {
                if (facilityInfo.isLeft) {
                    return FacilityStates.Left;
                } else {
                    return FacilityStates.Right;
                }
            }
            return FacilityStates.None;;
        }
        const ChallengeableState = (posX: number, posY: number): ChallengeState => {
            const challengeable = this.getAllChallengeableFloor();
            if (challengeable) {
                if (challengeable.floor !== posY) return ChallengeState.None;
                const minX = Math.min(...challengeable.x);
                const maxX = Math.max(...challengeable.x);
                const style = this.getFacilityByPos(posY, posX);
                if (challengeable.x.indexOf(posX) > -1) {
                    if (style == 3) {
                        return ChallengeState.Stair;
                    } else {
                        return ChallengeState.Floor;
                    }
                } else if (posX === minX - 1) {
                    if (this.getFacilityByPos(posY, challengeable.x[0]) === 3) {
                        return ChallengeState.StairLeft;
                    } else {
                        return ChallengeState.FloorLeft;
                    }
                } else if (posX === maxX + 1) {
                    if (this.getFacilityByPos(posY, challengeable.x[0]) === 3) {
                        return ChallengeState.StairRight;
                    } else {
                        return ChallengeState.FloorRight;
                    }
                }
            }
            return ChallengeState.None;
        }
        const FacilityState = UndergroundFacilityState(caveX, caveY);
        if (FacilityState === FacilityStates.Left) {
            return CaveState.UnderGroundBuilding_Left;
        } else if (FacilityState === FacilityStates.Right) {
            return CaveState.UnderGroundBuilding_Right;
        }
        const isFacilityLeft = UndergroundFacilityState(caveX + 1, caveY) !== FacilityStates.None;
        const isFacilityRight = UndergroundFacilityState(caveX - 1, caveY) !== FacilityStates.None;
        const challengeableState = ChallengeableState(caveX, caveY);
        // if(caveX===5&&caveY===3){
        //     console.log(challengeableState);
        // }
        if (challengeableState === ChallengeState.Floor) {
            return CaveState.Challengeable_Cave;
        } else if (challengeableState === ChallengeState.Stair) {
            return CaveState.Challengeable_Stair;
        }
        if (isFacilityLeft) {
            if (challengeableState === ChallengeState.None) {
                return CaveState.LeftMargin_Normal;
            } else if (challengeableState === ChallengeState.FloorRight) {
                return CaveState.DoubleMargin;
            } else if (challengeableState === ChallengeState.StairRight) {
                return CaveState.DoubleMargin;
            }
        } else if (isFacilityRight) {
            if (challengeableState === ChallengeState.None) {
                return CaveState.RightMargin_Normal;
            } else if (challengeableState === ChallengeState.FloorLeft) {
                return CaveState.DoubleMargin;
            } else if (challengeableState === ChallengeState.StairLeft) {
                return CaveState.DoubleMargin;
            }
        } else {
            if (challengeableState === ChallengeState.None) {
                return CaveState.None;
            } else if (challengeableState === ChallengeState.FloorRight) {
                return CaveState.RightMargin_Normal;
            } else if (challengeableState === ChallengeState.FloorLeft) {
                return CaveState.LeftMargin_Normal;
            } else if (challengeableState === ChallengeState.StairRight) {
                return CaveState.RightMargin_Normal;
            } else if (challengeableState === ChallengeState.StairLeft) {
                return CaveState.LeftMargin_Normal;
            }
        }
    }

    getLockFacility() {
        const result: BattleMapTbl[] = [];
        const tbls = GIndex.facility.battleMapTblByFacility
        tbls.forEach(t => {
            const isUnlock = this.isFloorComplete(t[0].Floor[0], t[0].Floor[1]);
            if (!isUnlock) {
                result.push(t[0]);
            }
        })
        return result;
    }


    isFloorBattle(y: number, x: number) {
        const tbl = GIndex.facility.battleMapTblByFloor.get(y, x)
        if (!tbl) return false;
        if (this.isFloorComplete(y, x)) return false;
        const id = this.getFacilityByPos(x, y);
        if (id === 3) {
            let missionId = GIndex.mission.unlockFloorMission.get(y)
            if (!GModel.mission.isMissionComplete(missionId)) {
                LvMissionDataHelper.showUnlockTip(missionId);
                return false;
            }
            if (y === 2) return true;
            if (!this.mapOccupied[y - 1]) {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_12);
                return false;
            }
            if (this.mapOccupied[y - 1].length < 9) {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_13);
                return false;
            }
            return true;
        } else {
            if (!this.mapOccupied[y]) return false;
            const isFacility = GIndex.facility.underGroundFacilityInfo.get(y, x);
            if (isFacility) {
                const tbls = GIndex.facility.battleMapTblByFacility.get(isFacility.facility);
                const isNear = tbls.some(tbl => {
                    return this.mapOccupied[y].some((complete => Math.abs(complete - tbl.Floor[1]) === 1));
                })
                if (!isNear) ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_12);
                return isNear;
            } else {
                const isNear = this.mapOccupied[y].some(complete => Math.abs(complete - x) === 1);
                if (!isNear) ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_12);
                return isNear;
            }
        }
    }

    openFloorBattle(y: number, x: number) {
        const tbl = GIndex.facility.battleMapTblByFloor.get(y, x);
        if (!tbl) return false;
        WindowHelper.s_instance.openWnd("ReadyFight", null, [tbl.id]);
    }

    getMaterialStock(id: number): number { return this.allMaterialStock[id] }
    getMaterialMaxStock(id: number): number {
        let lv = this.getFacilityLevel(id);
        let tbl = GIndex.facility.facilityAttrTblByFacilityId.get(id)
        return CalculateTool.eval(tbl.Attribute[1].replace("lv", lv.toString()));
    }
    getEntertainmentMax(id: number) {
        let lv = this.getFacilityLevel(id);
        let tbl = GIndex.facility.facilityAttrTblByFacilityId.get(id)

        if (tbl.Type == 2) {
            let output = CalculateTool.eval(tbl.Attribute[0].replace("lv", lv.toString()));
            let maxStock = output * GameDef.CoinFacilityCapacityLimit;
            return maxStock;
        }
        return 0;
    }

    getEmployeeSlot(facilityId: number) { return this.employeeSlot[facilityId] || -1 }

    private _buildFacilityInfo: BuildFacilityInfo;
    /** 建造建筑辅助对象 */
    get buildFacilityInfo() { return this._buildFacilityInfo };
    /** 重置建造建筑辅助对象 */
    resetBuildFacilityInfo(facilityId: number, isMove: boolean) {
        this._buildFacilityInfo = new BuildFacilityInfo(facilityId, isMove);
    }

    private getPosByFacilityId(facilityId: number): { x: number, y: number }[] {
        const res: { x: number, y: number }[] = []
        this.map.forEach((r, y) => r.forEach((i, x) => { if (i === facilityId) res.push({ x, y }) }))
        return res
    }

    moveFacility(facilityId: number, x: number, y: number) {
        const originPos = this.getPosByFacilityId(facilityId);
        GServer.request("moveFacility", { facilityId, y, x }).then(res => {
            WindowHelper.s_instance.closeWnd(WindowName.FacilitySelect);
            originPos.forEach(p => {
                Dispatcher.dispatchEvent(EventName.buildCave, [this.map[p.y][p.x], p.x, p.y]);
            })
            const tbl = GTable.getFacilityTblById(facilityId);
            Dispatcher.dispatchEvent(EventName.moveFacility, [facilityId, x, y, tbl.Area, false]);
        })
    }

    buildFacility(facilityId: number, x: number, y: number) {
        return GServer.request("buildFacility", { facilityId, x, y })
    }

    getFacilityExp(FacilityId: number) {
        return new FacilityExpData(FacilityId,
            this.facilityLevel[FacilityId],
            this.employeeSlot[FacilityId])
    }

}

/** 建造建筑辅助类 */
class BuildFacilityInfo {
    private _buildPos: { x: number, y: number }

    constructor(
        private facilityId: number,
        private isMove: boolean,
    ) {
        this._buildPos = this.getEmptyCave(this.tbl.Area)
        if (!this._buildPos) {
            this._buildPos = { x: 1, y: 0 }
        }
    }

    private getEmptyCave(area: number) {
        const map = GModel.facility.map
        for (let i = 0; i < map.length; ++i) {
            for (let j = 1; j < map[i].length; ++j) {
                let cave = map[i][j];
                if (cave == 4 || cave == 5) {
                    if (area == 1) {
                        return { x: j, y: i };
                    } else if (map[i][j + 1] == 4
                        || map[i][j + 1] == 5) {
                        return { x: j, y: i };
                    }
                }
            }
        }
        return null
    }

    get tbl() { return GTable.getFacilityTblById(this.facilityId) }

    get buildPos() { return this._buildPos }
    setBuildPos(x: number, y: number): boolean {
        this._buildPos = cc.v2(x, y)
        return this.isCurrentPosCanBuild
    }

    get isCurrentPosCanBuild(): boolean {
        const map = GModel.facility.map;
        const { x, y } = this._buildPos
        const area = this.tbl.Area
        if (map[y] != null) {
            if (area == 1 && (map[y][x] == 4 || map[y][x] == 5)) {
                return true;
            }
            if (area == 2 && (map[y][x] == 4 || map[y][x] == 5) && (map[y][x + 1] == 4 || map[y][x + 1] == 5)) {
                return true;
            }
        }
        return false
    }

    build(tween: cc.Tween) {
        if (this.isCurrentPosCanBuild) {
            const { x, y } = this._buildPos
            if (this.isMove) {
                GModel.facility.moveFacility(this.facilityId, x, y)
            } else {
                GModel.facility.buildFacility(this.facilityId, x, y).then(res => {
                    tween.start()
                    Dispatcher.dispatchEvent(EventName.buildFacility, [this.facilityId, x, y, this.tbl.Area]);
                    Dispatcher.dispatchEvent(EventName.refFacilityStock);
                })
            }
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_6);
        }
    }

}

enum FacilityStates {
    Left = 0,
    Right = 1,
    None = 2
}

enum ChallengeState {
    Stair = 0,
    Floor = 1,
    StairLeft = 2,
    StairRight = 3,
    FloorLeft = 4,
    FloorRight = 5,
    None = 6
}