import GameActivity from "../../Config/GameActivity";
import { BaseMgr } from "../../Framework/Manager/BaseManager";
import ArrayTool from "../../Utils/ArrayTool";
import { GlobalActivityGatherTbl } from "../../tblDataManager/GlobalActivityGatherTbl";
import GameDataManager from "../GameDataManager";
import PlayerManager from "../PlayerManager";
import PropertyManager from "../PropertyManager";
//竞技
export default class AthleticsTaskHelper extends BaseMgr {
    private static _instance: AthleticsTaskHelper;

    public static get s_instance(): AthleticsTaskHelper {
        if (!AthleticsTaskHelper._instance) {
            AthleticsTaskHelper._instance = new AthleticsTaskHelper();
        }
        return AthleticsTaskHelper._instance;
    }
    private config = GameActivity.athleticsTaskConfig

    constructor() {
        super();
    }
    getConfig() {
        return this.config[this.getCurOpenTaskType()];
    }
    getCurOpenTaskType() {
        let TaskType = -1;//-1代表没有任何开放的活动
        Object.keys(this.config).map((it) => Number(it)).forEach((it) => {
            let cfg = this.config[it]
            let lv = PlayerManager.s_instance.getLevel();
            let now = GameDataManager.s_instance.getPerformTime();
            if (now > cfg.StartTime && now < cfg.EndTime && lv >= 2) {
                TaskType = it
            }
        })
        return TaskType
    }
    isOpenActivity() {//只要有一个开放的活动
        return this.getCurOpenTaskType() !== -1
    }
    isOpenTask() {
        if (this.isOpenActivity()) {
            let lv = PlayerManager.s_instance.getLevel();
            let now = GameDataManager.s_instance.getPerformTime();
            let cfg = this.getConfig()
            return (now > cfg.StartTime && now < cfg.TaskEndTime && lv >= 2);
        } else {
            return false;
        }
    }

    getActivityTblByType() {
        let tbl: GlobalActivityGatherTbl = GameDataManager.s_instance.getConfigPool().getGlobalActivityGatherTblById(1063);
        Object.keys(this.config).map((it) => Number(it)).forEach((it) => {
            let cfg = this.config[it]
            if (PropertyManager.s_instance.get("activity_info_endTime") < cfg.EndTime) {
                PropertyManager.s_instance.set("activity_info_endTime", cfg.EndTime);
                PropertyManager.s_instance.set("activity_info_dailyGather", 0);
                PropertyManager.s_instance.set("activity_info_freeArr", []);
                PropertyManager.s_instance.set("activity_info_giftArr", []);
            }
        })
        return tbl
    }
    getGatherItemTbl() {
        let Item = GameDataManager.s_instance.getConfigPool().getGlobalActivityGatherTblById(1063).Item
        return GameDataManager.s_instance.getConfigPool().getMaterialTblById(Item);
    }

    getGatherCondition() {
        let condition = { cur: 0, max: 0 }
        const activityTbl = this.getActivityTblByType();
        condition.max = activityTbl.Max
        condition.cur = PropertyManager.s_instance.get("activity_info_dailyGather")
        return condition
    }


}