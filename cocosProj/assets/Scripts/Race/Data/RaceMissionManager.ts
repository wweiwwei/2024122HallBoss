import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BattleObject from "../../Helper/Battle/BattleObject";
import { BattleProcessor } from "../../Helper/Battle/BattleProcessor";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import BattleHelper, { BattleType } from "../../Helper/BattleHelper";
import ToastHelper from "../../Helper/ToastHelper";
import { RaceMissionTbl } from "../../tblDataManager/RaceMissionTbl";
import ArrayTool from "../../Utils/ArrayTool";
import RaceEventName from "../Event/RaceEventName";
import RaceStateHelper from "../RaceStateHelper";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";
import BaseRaceManager from "./BaseRaceManager";
import RaceData from "./RaceData";

export default class RaceMissionManager extends BaseRaceManager {

    private missionData: RaceMissionData;

    constructor(data) {
        super();
        this.missionData = data;
        if (!this.missionData) {
            this.missionData = new RaceMissionData();
            this.missionData.mission = [];
            const allTbls: RaceMissionTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRaceMissionTbl());
            const currentLvTbls = allTbls.filter(tbl => tbl.MissionLv === RaceData.s_instance.getConfig().getRaceLevel());
            const initMission = currentLvTbls.map(tbl => tbl.id);
            initMission.forEach(id => {
                this.missionData.mission.push(new RaceMission(id));
            })
        } else {
            this.missionData.mission.forEach(data => {
                if (data == null) return;
                data['__proto__'] = RaceMission.prototype;
            })
        }
    }

    getData() {
        return this.missionData;
    }

    saveData() {
        Dispatcher.dispatchEvent(RaceEventName.RefRaceMission);
    }

    updateRaceMission(type: RaceMissionType, targetId: number, count: number) {
        this.missionData.mission.forEach(data => data.updateProgress(type, targetId, count));
        this.saveData();
    }

    obtainMissionReward(id: number) {
        const data = this.missionData.mission.filter(data => data.id === id)[0];
        if (data) {
            const tbl = data.getTbl();
            if (tbl.Type === RaceMissionType.Commit_Material || tbl.Type === RaceMissionType.Commit_Formula) {
                const require = data.getRequire();
                const itemId = Number(RaceData.s_instance.getConfig().getMissionInfo(data.id));
                RaceData.s_instance.getManager("Knapsack").subGoods(itemId, require);
            }
            data.isGet = true;
            RaceData.s_instance.getManager("Player").add("money", tbl.Coin);
            ToastHelper.showGoodsReward(0, tbl.Coin);
            RaceData.s_instance.getManager("Player").add("point", tbl.Point);
            RaceData.s_instance.saveData();
            this.saveData();
        }
    }

    getCountByFormulaId(id: number) {
        let result = 0;
        this.missionData.mission.forEach(data => {
            const type = data.getMissionType();
            if (type === RaceMissionType.Commit_Formula && !data.isGet && data.isStageUnlock()) {
                if (id == Number(RaceData.s_instance.getConfig().getMissionInfo(data.id))) {
                    result += data.getRequire();
                }
            }
        })
        return result;
    }

    getAllFormulaRequire() {
        let requireFormula: number[] = [];
        this.missionData.mission.forEach(data => {
            const type = data.getMissionType();
            if (type === RaceMissionType.Commit_Formula && !data.isGet && data.isStageUnlock()) {
                const formula = Number(RaceData.s_instance.getConfig().getMissionInfo(data.id));
                const unlock = RaceData.s_instance.getManager("Formula").checkUnlockCondition(formula);
                if (unlock) {
                    requireFormula.push();
                }
            }
        })
        return requireFormula;
    }

}

class RaceMissionData {

    public mission: RaceMission[];

    constructor() {
        this.mission = [];
    }

}

export class RaceMission {

    public id: number;
    public progress: number;
    public isGet: boolean;

    constructor(id: number) {
        this.id = id;
        this.isGet = false;
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceMissionTblById(id);
        if (FixType.indexOf(tbl.Type) > -1) {
            this.updateProgress(tbl.Type, Number(RaceData.s_instance.getConfig().getMissionInfo(id)), 0);
        } else {
            this.progress = 0;
        }
    }

    updateProgress(type: RaceMissionType, targetId: number, count: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceMissionTblById(this.id);
        if (type !== tbl.Type) return;
        if (FixType.indexOf(tbl.Type) > -1) {
            this.progress = RaceData.s_instance.getManager("Knapsack").getGoodsById(Number(RaceData.s_instance.getConfig().getMissionInfo(this.id)));
        } else if (tbl.Type === RaceMissionType.Fight_Guard) {
            if (targetId === this.id) {
                this.progress += count;
            }
        }
    }

    goto() {
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceMissionTblById(this.id);
        if (tbl.Type === RaceMissionType.Commit_Material) {
            // RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceMission,()=>{
            //     RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceCave);
            // })
        } else if (tbl.Type === RaceMissionType.Commit_Formula) {
            RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceMission, () => {
                Dispatcher.dispatchEvent(RaceEventName.openMakeWnd);
            })
        } else if (tbl.Type === RaceMissionType.Fight_Guard) {
            const EnemysInfo: string = RaceData.s_instance.getConfig().getMissionInfo(this.id);
            const list = EnemysInfo.split("|");
            const result: BattleObject[] = [];
            const iconId = Number(list[0].split(",")[0]);
            list.forEach(s => {
                const info = s.split(",");
                const eid = Number(info[0]);
                const nego = Number(info[1]);
                const eTbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(eid);
                const obj = BattleCalculateHelper.getBattleObjectByLife(eTbl, nego);
                result.push(obj);
            })
            RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceCommonReadyFight, null, [
                iconId,
                "gkey_5834",
                result,
                [],
                (team) => {
                    const battleProcessor = new BattleProcessor(team.map(uid => RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(uid).getBattleObject()), result);
                    BattleHelper.s_instance.RaceInit(this.id, BattleType.RaceChallenge, battleProcessor);
                },
                null
            ])
        }
    }

    getMissionType() {
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceMissionTblById(this.id);
        return tbl.Type;
    }

    getRequire() {
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceMissionTblById(this.id);
        return tbl.Require;
    }

    getTbl() {
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceMissionTblById(this.id);
        return tbl;
    }

    getStage() {
        const tbl = GameDataManager.s_instance.getConfigPool().getRaceMissionTblById(this.id);
        return tbl.Stage;
    }

    getState() {
        if (this.isGet) return RaceMissionState.HasGet;
        const require = this.getRequire();
        if (this.progress >= require) return RaceMissionState.CanGet;
        return RaceMissionState.UnComplete;
    }

    isStageUnlock() {
        let StageTime: number = GameDef.RaceConfig.StageTargetOpen[this.getStage() - 1];
        let raceStartTime: number = RaceStateHelper.s_instance.getRacePassTime();
        return raceStartTime - StageTime > 0;
    }
}

export enum RaceMissionType {
    Commit_Formula = 1,
    Fight_Guard = 2,
    Commit_Material = 3,
}

export enum RaceMissionState {
    UnComplete = 1,
    CanGet = 0,
    HasGet = 2,
}

const FixType = [
    RaceMissionType.Commit_Formula,
    RaceMissionType.Commit_Material,
]
