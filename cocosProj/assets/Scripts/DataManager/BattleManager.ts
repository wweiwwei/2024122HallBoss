import EventName from "../Config/EventName";
import GameDef, { ConfigId } from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager"
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { BattleMapTbl } from "../tblDataManager/BattleMapTbl";
import { SkillsTbl } from "../tblDataManager/SkillsTbl";
import ArrayTool from "../Utils/ArrayTool";
import FacilityManager from "./FacilityManager";
import GameDataManager from "./GameDataManager";
import MissionManager, { LvMissionDataHelper, MissionType } from "./MissionManager";
import SDKManager from "./SDKManager";

export default class BattleManager extends BaseMgr {
    protected id: string = "Battle";
    protected localDataKey = GameDef.BattleData;
    private static _instance: BattleManager;

    public static get s_instance(): BattleManager {
        if (!BattleManager._instance) {
            BattleManager._instance = new BattleManager();
        }
        return BattleManager._instance;
    }

    private data: BattleData;
    private BattleSkillToSkills: { [BattleSkillId: number]: SkillsTbl } = {};
    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
        let tbls: SkillsTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSkillsTbl());
        tbls.forEach(tbl => {
            for (let i = 0; i < tbl.BuffType.length; i++) {
                this.BattleSkillToSkills[tbl.BuffType[i]] = tbl
            }
        })
    }
    static release() {
        this._instance = null;
    }
    initData() {
        if (this.data == null) {
            this.data = new BattleData();
        }
    }
    getSkillsTblByBattleSkillId(id: number) {
        return this.BattleSkillToSkills[id]
    }
    dataFix() {
        const hasBuild = FacilityManager.s_instance.getFacilityLevel(GameDef.FacilityId.Radar) > 0;
        const hasStock = FacilityManager.s_instance.getFacilityStock().indexOf(GameDef.FacilityId.Radar) > -1;
        if (!hasBuild && !hasStock) {
            const tbls = BattleMapConfigHelper.s_instance.getFacilityMap(GameDef.FacilityId.Radar);
            if (this.data.completeFloor[tbls[0].Floor[0]]) {
                const hasConquer = tbls.some(tbl => this.data.completeFloor[tbl.Floor[0]].indexOf(tbl.Floor[1]) > -1);
                if (hasConquer) {
                    const addFloor = (y: number, x: number) => {
                        if (this.data.completeFloor[y].indexOf(x) > -1) return;
                        this.data.completeFloor[y].push(x);
                    }
                    tbls.forEach(tbl => {
                        this.data.completeFloor[tbl.Floor[0]];
                        addFloor(tbl.Floor[0], tbl.Floor[1]);
                    })
                    FacilityManager.s_instance.addFacilityToStock(GameDef.FacilityId.Radar);
                }
            }
        }
        const map = FacilityManager.s_instance.getMap();
        Object.keys(this.data.completeFloor).forEach(key => {
            const y = Number(key);
            const floor = this.data.completeFloor[y];
            if (floor.length === 9) {
                map[y] = map[y].map(x => x === 0 ? 4 : x);
                if (map[y][0] !== 1) map[y][0] = 1;
                if (map[y][10] !== 2) map[y][10] = 2;
            }
        })
    }

    getData() {
        return this.data;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }

    completeFloor(y: number, x: number) {
        if (!this.data.completeFloor[y]) {
            this.data.completeFloor[y] = [];
        }
        if (this.data.completeFloor[y].indexOf(x) > -1) {
            return;
        }
        const tbl = BattleMapConfigHelper.s_instance.getFloorMapTbl(y, x);
        if (tbl.Facility > 0) {
            const tbls = BattleMapConfigHelper.s_instance.getFacilityMap(tbl.Facility);
            tbls.forEach(FacilityTbl => {
                this.data.completeFloor[FacilityTbl.Floor[0]].push(FacilityTbl.Floor[1]);
                SDKManager.s_instance.onEvent("CaveBattle", { floor: FacilityTbl.Floor[0].toString() + "-" + FacilityTbl.Floor[1].toString() });
                FacilityManager.s_instance.CaveConquer(FacilityTbl.Floor[1], FacilityTbl.Floor[0]);
            })
            const xLeft = Math.min(...tbls.map(tbl => tbl.Floor[1]));
            FacilityManager.s_instance.setNeedShowCaveConquerAnim(xLeft, y);
            let Facilitytbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(tbl.Facility);
            FacilityManager.s_instance.setBuildEnable(xLeft, y, Facilitytbl.Area)
            FacilityManager.s_instance.setNewFacilityData(tbl.Facility, true);
            Dispatcher.dispatchEvent(EventName.moveFacility, [tbl.Facility, xLeft, y, Facilitytbl.Area]);
            Dispatcher.dispatchEvent(EventName.UnderGroundFacilityBuild, [tbl.Facility]);
        } else {
            this.data.completeFloor[y].push(x);
            SDKManager.s_instance.onEvent("CaveBattle", { floor: y.toString() + "-" + x.toString() });
            FacilityManager.s_instance.CaveConquer(x, y);
            FacilityManager.s_instance.setNeedShowCaveConquerAnim(x, y);
        }
        Dispatcher.dispatchEvent(EventName.refMapBlock);
        MissionManager.s_instance.updateMissionProgress(MissionType.UNLOCK_NEW_FLOOR, 0, 1);
        MissionManager.s_instance.updateMissionProgress(MissionType.ACC_CONQUER_FLOOR, 0, 1);
        this.saveData();
        GameDataManager.s_instance.saveToServer();
    }

    isFloorComplete(y: number, x: number) {
        if (!this.data.completeFloor[y]) {
            return false;
        }
        return this.data.completeFloor[y].indexOf(x) > -1;
    }

    isFloorBattle(y: number, x: number, bol: boolean = false) {
        const tbl = BattleMapConfigHelper.s_instance.getFloorMapTbl(y, x);
        if (!tbl) return false;
        if (this.isFloorComplete(y, x)) return false;
        const id = FacilityManager.s_instance.getFacilityByPos(x, y);
        if (id === 3) {
            let missionId = MissionManager.s_instance.getUnlockFloorMission(y)
            if (!MissionManager.s_instance.isMissionComplete(missionId)) {
                LvMissionDataHelper.showUnlockTip(missionId);
                return false;
            }
            if (y === 2) return true;
            if (!this.data.completeFloor[y - 1]) {
                if (!bol) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_12);
                }
                return false;
            }
            if (this.data.completeFloor[y - 1].length < 9) {
                if (!bol) {
                    ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_13);
                }
                return false;
            }
            return true;
        } else {
            if (!this.data.completeFloor[y]) return false;
            const isFacility = BattleMapConfigHelper.s_instance.getFacilityInfoByPos(x, y);
            if (isFacility) {
                const tbls = BattleMapConfigHelper.s_instance.getFacilityMap(isFacility.facility);
                const isNear = tbls.some(tbl => {
                    return this.data.completeFloor[y].some((complete => Math.abs(complete - tbl.Floor[1]) === 1));
                })
                if (!bol) {
                    if (!isNear) ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_12);
                }
                return isNear;
            } else {
                const isNear = this.data.completeFloor[y].some(complete => Math.abs(complete - x) === 1);
                if (!bol) {
                    if (!isNear) ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_12);
                }
                return isNear;
            }
        }
    }

    openFloorBattle(y: number, x: number) {
        const tbl = BattleMapConfigHelper.s_instance.getFloorMapTbl(y, x);
        if (!tbl) return false;
        WindowHelper.s_instance.openWnd("ReadyFight", null, [tbl.id]);
    }

    getMaxFloor() {
        const Floors = Object.keys(this.data.completeFloor).map(f => Number(f));
        if (Floors.length === 0) return 2;
        return Math.max(...Floors) + 1;
    }

    getUnlockCave(y: number) {
        if (this.data.completeFloor[y]) {
            return this.data.completeFloor[y];
        } else {
            return [];
        }
    }

    getAllChallengeableFloor(): { floor: number, x: number[] } {
        const maxFloor = this.getMaxFloor() - 1;
        const map = FacilityManager.s_instance.getMap();
        // let missionId = MissionManager.s_instance.getUnlockFloorMission(maxFloor+1);
        // const nextFloorScienceUnlock = MissionManager.s_instance.isMissionComplete(missionId)
        if (maxFloor === 1) {
            return { floor: 2, x: [map[2].indexOf(3)] };
        }
        if (this.data.completeFloor[maxFloor].length < 9) {
            const xAvailable: number[] = [];
            const minX = Math.min(...this.data.completeFloor[maxFloor]);
            const maxX = Math.max(...this.data.completeFloor[maxFloor]);
            if (minX > 1) {
                xAvailable.push(minX - 1);
            }
            if (maxX < 9) {
                xAvailable.push(maxX + 1);
            }
            return { floor: maxFloor, x: xAvailable };
        } else {
            if (BattleMapConfigHelper.s_instance.getGameMaxFloor()) {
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
        const tbl = BattleMapConfigHelper.s_instance.getFloorMapTbl(caveY, caveX);
        if (!tbl && (caveX !== 0 && caveX !== 10)) return CaveState.None;
        if (this.isFloorComplete(caveY, caveX)) return CaveState.None;
        const UndergroundFacilityState = (posX: number, posY: number): FacilityStates => {
            const facilityInfo = BattleMapConfigHelper.s_instance.getFacilityInfoByPos(posX, posY);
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
                const style = FacilityManager.s_instance.getFacilityByPos(posX, posY);
                if (challengeable.x.indexOf(posX) > -1) {
                    if (style == 3) {
                        return ChallengeState.Stair;
                    } else {
                        return ChallengeState.Floor;
                    }
                } else if (posX === minX - 1) {
                    if (FacilityManager.s_instance.getFacilityByPos(challengeable.x[0], posY) === 3) {
                        return ChallengeState.StairLeft;
                    } else {
                        return ChallengeState.FloorLeft;
                    }
                } else if (posX === maxX + 1) {
                    if (FacilityManager.s_instance.getFacilityByPos(challengeable.x[0], posY) === 3) {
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
        const tbls = BattleMapConfigHelper.s_instance.getAllFacilityTbl();
        Object.keys(tbls).map(id => Number(id)).forEach(id => {
            const isUnlock = this.isFloorComplete(tbls[id][0].Floor[0], tbls[id][0].Floor[1]);
            if (!isUnlock) {
                result.push(tbls[id][0]);
            }
        })
        return result;
    }

    isShowBattleGuide() {
        return Object.keys(this.data.completeFloor).length === 0;
    }

    /** 累计占领了多少领地 */
    getAccConquerCount() {
        let res = 0;
        Object.keys(this.data.completeFloor).forEach(y => {
            res += this.data.completeFloor[y].length;
        })
        return res;
    }

}

export class BattleData {
    constructor(
        public completeFloor: { [y: number]: number[] } = {}
    ) { }
}

export class BattleMapConfigHelper {
    private static _instance: BattleMapConfigHelper;

    public static get s_instance(): BattleMapConfigHelper {
        if (!BattleMapConfigHelper._instance) {
            BattleMapConfigHelper._instance = new BattleMapConfigHelper();
        }
        return BattleMapConfigHelper._instance;
    }

    private FloorTbls: { [y: number]: { [x: number]: BattleMapTbl } } = {};
    private FacilityTbls: { [id: number]: BattleMapTbl[] } = {};
    private GameMaxFloor: number;

    private FacilityPosMap: {
        [y: number]: { [x: number]: { facility: number, isLeft: boolean } }
    } = {};

    constructor() {
        const MapTbls: BattleMapTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllBattleMapTbl());
        MapTbls.forEach(tbl => {
            if (!this.FloorTbls[tbl.Floor[0]]) {
                this.FloorTbls[tbl.Floor[0]] = {};
            }
            this.FloorTbls[tbl.Floor[0]][tbl.Floor[1]] = tbl;
            if (tbl.Facility > 0) {
                if (!this.FacilityTbls[tbl.Facility]) {
                    this.FacilityTbls[tbl.Facility] = [];
                }
                this.FacilityTbls[tbl.Facility].push(tbl);
            }
        })
        this.GameMaxFloor = Math.max(...MapTbls.map(tbl => tbl.Floor[0]));
        const FacilityIds = Object.keys(this.FacilityTbls).map(key => Number(key));
        FacilityIds.forEach(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            if (tbl.Area === 2) {
                const leftTbl = this.FacilityTbls[id][0];
                const rightTbl = this.FacilityTbls[id][1];
                if (!this.FacilityPosMap[leftTbl.Floor[0]]) {
                    this.FacilityPosMap[leftTbl.Floor[0]] = {};
                }
                this.FacilityPosMap[leftTbl.Floor[0]][leftTbl.Floor[1]] = { facility: id, isLeft: true };
                this.FacilityPosMap[rightTbl.Floor[0]][rightTbl.Floor[1]] = { facility: id, isLeft: false };
            } else {
                const leftTbl = this.FacilityTbls[id][0];
                if (!this.FacilityPosMap[leftTbl.Floor[0]]) {
                    this.FacilityPosMap[leftTbl.Floor[0]] = {};
                }
                this.FacilityPosMap[leftTbl.Floor[0]][leftTbl.Floor[1]] = { facility: id, isLeft: true };
            }

        })

    }

    getFloorMapTbl(y: number, x: number) {
        if (this.FloorTbls[y]) {
            return this.FloorTbls[y][x];
        } else {
            return null;
        }
    }

    getFacilityMap(id: number) {
        return this.FacilityTbls[id];
    }

    getGameMaxFloor() {
        return this.GameMaxFloor;
    }

    getFacilityInfoByPos(x: number, y: number) {
        if (!this.FacilityPosMap[y]) return null;
        return this.FacilityPosMap[y][x];
    }

    getFacilityInfoByFloor(y: number) {
        return this.FacilityPosMap[y];
    }

    getAllFacilityTbl() {
        return this.FacilityTbls;
    }

}

export enum CaveState {
    None = -1,
    Challengeable_Cave = 0,
    Challengeable_Stair = 1,
    LeftMargin_Normal = 2,
    RightMargin_Normal = 3,
    LeftMargin_Black = 4,
    RightMargin_Black = 5,
    UnderGroundBuilding_Left = 6,
    UnderGroundBuilding_Right = 7,
    DoubleMargin = 8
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