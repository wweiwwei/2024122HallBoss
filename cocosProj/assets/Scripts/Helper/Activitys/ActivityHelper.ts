import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import PropertyManager from "../../DataManager/PropertyManager";
import AthleticsTaskHelper from "../../DataManager/Radar/AthleticsTaskHelper";
import MakeTaskHelper from "../../DataManager/Radar/MakeTaskHelper";
import RadarTaskHelper from "../../DataManager/Radar/RadarTaskHelper";
import { GlobalActivityGatherTbl } from "../../tblDataManager/GlobalActivityGatherTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool, { GameDate } from "../../Utils/DateTool";
import ArenaNetWorkHelper from "../ArenaNetWorkHelper";
import ToastHelper from "../ToastHelper";

export default class ActivityHelper {
    private static _instance: ActivityHelper;
    public static get s_instance(): ActivityHelper {
        if (!ActivityHelper._instance) {
            ActivityHelper._instance = new ActivityHelper();
        }
        return ActivityHelper._instance;
    }

    private tbls: GlobalActivityGatherTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllGlobalActivityGatherTbl());

    private getCurrentTbl(origin: GlobalActivityGatherTbl[]) {
        const now = GameDataManager.s_instance.getDateNow()
        origin.forEach(t => {
            const endTime = DateTool.getStamp(t.Time[1])
            if (now >= endTime) {
                // warning!!! 这里会直接修改表本身的属性，这是非常不推荐的做法，不过目前这里暂时这么处理
                const needAdd = Math.ceil((now - endTime) / (DateTool.OneDay * 14))
                t.Time = t.Time.map(stamp => {
                    const res = DateTool.getStamp(stamp) + DateTool.OneDay * 14 * needAdd
                    return res.toString()
                })
                t.TimeStr = t.Time.map(stamp => {
                    const date = new GameDate(DateTool.getStamp(stamp))
                    return date.format("YY.MM.DD")
                })
            }
        })
        const current = origin.find(tbl =>
            DateTool.getStamp(tbl.Time[0]) <= now && DateTool.getStamp(tbl.Time[1]) >= now)
        if (current) {
            return current
        } else {
            return origin[0]
        }
    }
    /**
    * 获取活动信息表
    *      
    */
    getActivityTblByType(type: ActivityType): GlobalActivityGatherTbl {
        const typetbls = this.tbls.filter((tbl) => tbl.Type == type);
        if (type === ActivityType.New) return typetbls[0]; //新人活动只有一个
        const tbl = this.getCurrentTbl(typetbls)
        if (!tbl)
            return null
        if (type === ActivityType.Free) {

            if (PropertyManager.s_instance.get("activity_info_endTime_Free") < Number(tbl.Time[1])) {
                PropertyManager.s_instance.set("activity_info_endTime_Free", Number(tbl.Time[1]));
                PropertyManager.s_instance.set("activity_info_dailyGather_Free", 0);
                PropertyManager.s_instance.set("activity_info_freeArr_Free", []);
                PropertyManager.s_instance.set("activity_info_giftArr_Free", []);
            }
        } else if (type === ActivityType.Normal) {
            if (PropertyManager.s_instance.get("activity_info_endTime") < Number(tbl.Time[1])) {
                PropertyManager.s_instance.set("activity_info_endTime", Number(tbl.Time[1]));
                PropertyManager.s_instance.set("activity_info_dailyGather", 0);
                PropertyManager.s_instance.set("activity_info_freeArr", []);
                PropertyManager.s_instance.set("activity_info_giftArr", []);
            }
        }
        return tbl;
    }

    /**
    * 获取活动收集的物品的表格
    *      
    */
    getGatherItemTbl(type: ActivityType) {
        const tbl = this.getActivityTblByType(type);
        return GameDataManager.s_instance.getConfigPool().getMaterialTblById(tbl.Item);
    }
    getGatherCondition(activeType: ActivityType) {
        let condition = { cur: 0, max: 0 }
        const activityTbl = this.getActivityTblByType(activeType);
        condition.max = activityTbl.Max
        if (activeType === ActivityType.Free) {
            condition.cur = PropertyManager.s_instance.get("activity_info_dailyGather_Free")
        } else if (activeType === ActivityType.New) {
            condition.cur = PropertyManager.s_instance.get("activity_info_dailyGather_New")
        } else if (activeType === ActivityType.Normal) {
            condition.cur = PropertyManager.s_instance.get("activity_info_dailyGather")
        } else {
            const exhaustiveCheck: never = activeType
        }
        return condition
    }
    /**
    * 是否展示活动
    *      
    */
    isShowActivity(type: ActivityType): boolean {
        if (!HandsomeMiniGameSDK.isShowPay) return false;
        if (type === ActivityType.Normal) {
            const tbl = this.getActivityTblByType(type);
            return DateTool.isBetween(
                DateTool.getStamp(tbl.Time[0]),
                DateTool.getStamp(tbl.Time[1]),
                GameDataManager.s_instance.getDateNow()) && GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.charge);
        } else if (type === ActivityType.Free) {
            const tbl = this.getActivityTblByType(type);
            if (!tbl)
                return false
            return DateTool.isBetween(
                DateTool.getStamp(tbl.Time[0]),
                DateTool.getStamp(tbl.Time[1]),
                GameDataManager.s_instance.getDateNow()) && ArenaNetWorkHelper.checkIsUnLock();
        } else if (type === ActivityType.New) {
            const loginData = PropertyManager.s_instance.get("dailyLogin");
            let activityBeginStamp = PropertyManager.s_instance.get("newPlayerGatherActivityStamp");
            const now = GameDataManager.s_instance.getDateNow();
            if (loginData.day >= 3 && loginData.day < 11 && activityBeginStamp < 0) {
                PropertyManager.s_instance.set("newPlayerGatherActivityStamp", now);
                activityBeginStamp = now;
            }
            return loginData.day >= 3 && now - activityBeginStamp <= DateTool.OneDay * 7;
        } else {
            return false;
        }
    }

    /**
    * 获取活动剩余时间
    *      
    */
    getActivityRemainTime(type: ActivityType): number {
        const now = GameDataManager.s_instance.getDateNow();
        if (type === ActivityType.Normal || type === ActivityType.Free) {
            const tbl = this.getActivityTblByType(type);
            return DateTool.getStamp(tbl.Time[1]) - now;
        } else if (type === ActivityType.New) {
            const activityBeginStamp = PropertyManager.s_instance.get("newPlayerGatherActivityStamp");
            return activityBeginStamp + DateTool.OneDay * 7 - now;
        }
    }

    /**
     * 活动收集返回 根据概率返回对应的值
     * @param type 0.咸鱼之王 1.外敌入侵 2.地鼠订单 3.老板订单 4.蜗牛订单 5.古井挖矿 6.打小偷 7.捡垃圾 8.谈判竞技场 9雷达玩法
     */
    public activityDailyGatherCount(type: number): {
        id: number,
        count: number,
        ActivityEnum: ActivityType,
    }[] {

        let getActivityTblByType = () => {
            if (AthleticsTaskHelper.s_instance.isOpenTask()) {
                return AthleticsTaskHelper.s_instance.getActivityTblByType()
            }
            else if (RadarTaskHelper.s_instance.isOpenTask()) {
                return RadarTaskHelper.s_instance.getActivityTblByType()
            }
            else if (MakeTaskHelper.s_instance.isOpenTask()) {
                return MakeTaskHelper.s_instance.getActivityTblByType()
            }
        }

        let getGatherItemTbl = () => {
            if (AthleticsTaskHelper.s_instance.isOpenTask()) {
                return AthleticsTaskHelper.s_instance.getGatherItemTbl()
            }
            else if (RadarTaskHelper.s_instance.isOpenTask()) {
                return RadarTaskHelper.s_instance.getGatherItemTbl()
            }
            else if (MakeTaskHelper.s_instance.isOpenTask()) {
                return MakeTaskHelper.s_instance.getGatherItemTbl()
            }
        }
        // 挑战必得

        let activityData: {
            id: number,
            count: number,
            ActivityEnum: ActivityType,
        }[] = [];
        // （付费）
        // if (this.isShowActivity(ActivityType.Normal)) {
        if (RadarTaskHelper.s_instance.isOpenTask() || MakeTaskHelper.s_instance.isOpenTask() || AthleticsTaskHelper.s_instance.isOpenTask()) {
            const activityTbl = getActivityTblByType();
            const itemTbl = getGatherItemTbl();
            console.log("activity_info_dailyGather=", PropertyManager.s_instance.get("activity_info_dailyGather"))
            if (PropertyManager.s_instance.get("activity_info_dailyGather") < activityTbl.Max) {
                let _probability_Pay = 0.5;
                let addCount_Pay = ArrayTool.randomInt(
                    activityTbl[`Weight_${type + 1}`]
                );
                if (addCount_Pay + PropertyManager.s_instance.get("activity_info_dailyGather") > activityTbl.Max) {
                    addCount_Pay = activityTbl.Max - PropertyManager.s_instance.get("activity_info_dailyGather");
                }
                let randomCount_Pay = ArrayTool.randomFloat([0, 1]);
                if (type == 9) {
                    // 雷达不随机给，直接给
                    activityData.push({
                        id: itemTbl.id,
                        count: activityTbl[`Weight_${type + 1}`][1],
                        ActivityEnum: ActivityType.Normal,
                    });
                }
                else if (type != 8) {
                    // console.log(
                    //     "Pay概率:",
                    //     _probability_Pay,
                    //     "当前随机数:",
                    //     randomCount_Pay,
                    //     "是否出现道具:",
                    //     _probability_Pay >= randomCount_Pay
                    // );
                    if (randomCount_Pay <= _probability_Pay) {
                        // 可以给活动道具
                        activityData.push({
                            id: itemTbl.id,
                            count: addCount_Pay,
                            ActivityEnum: ActivityType.Normal,
                        });
                    }
                } else {
                    activityData.push({
                        id: itemTbl.id,
                        count: addCount_Pay,
                        ActivityEnum: ActivityType.Normal,
                    });
                }
            }

        }

        if (this.isShowActivity(ActivityType.Free)) {
            const activityTbl = this.getActivityTblByType(ActivityType.Free);
            const itemTbl = this.getGatherItemTbl(ActivityType.Free);
            if (PropertyManager.s_instance.get("activity_info_dailyGather_Free") < activityTbl.Max) {
                let _probability_Free = 0.5;
                let addCount_Free = ArrayTool.randomInt(
                    activityTbl[`Weight_${type + 1}`]
                );
                let randomCount_Free = ArrayTool.randomFloat([0, 1]);
                if (addCount_Free + PropertyManager.s_instance.get("activity_info_dailyGather_Free") > activityTbl.Max) {
                    addCount_Free = activityTbl.Max - PropertyManager.s_instance.get("activity_info_dailyGather_Free");
                }
                if (type == 9) {
                    // 雷达不随机给，直接给
                    activityData.push({
                        id: itemTbl.id,
                        count: activityTbl[`Weight_${type + 1}`][1],
                        ActivityEnum: ActivityType.Normal,
                    });
                }
                else if (type != 8) {
                    // console.log(
                    //     "Free概率:",
                    //     _probability_Free,
                    //     "当前随机数:",
                    //     randomCount_Free,
                    //     "是否出现道具:",
                    //     _probability_Free >= randomCount_Free
                    // );
                    if (randomCount_Free <= _probability_Free) {
                        // 可以给活动道具
                        activityData.push({
                            id: itemTbl.id,
                            count: addCount_Free,
                            ActivityEnum: ActivityType.Free,
                        });
                    }
                } else {
                    activityData.push({
                        id: itemTbl.id,
                        count: addCount_Free,
                        ActivityEnum: ActivityType.Free,
                    });
                }
            }
        }

        if (this.isShowActivity(ActivityType.New)) {
            const activityTbl = this.getActivityTblByType(ActivityType.New);
            const itemTbl = this.getGatherItemTbl(ActivityType.New);
            // 当前概率
            if (PropertyManager.s_instance.get("activity_info_dailyGather_New") < activityTbl.Max) {
                let _probability_New = 0.5;
                let addCount_New = ArrayTool.randomInt(activityTbl[`Weight_${type + 1}`]);
                let randomCount_New = ArrayTool.randomFloat([0, 1]);
                if (randomCount_New + PropertyManager.s_instance.get("activity_info_dailyGather_New") > activityTbl.Max) {
                    randomCount_New = activityTbl.Max - PropertyManager.s_instance.get("activity_info_dailyGather_New");
                }
                if (type == 9) {
                    // 雷达不随机给，直接给
                    activityData.push({
                        id: itemTbl.id,
                        count: activityTbl[`Weight_${type + 1}`][1],
                        ActivityEnum: ActivityType.Normal,
                    });
                }
                else if (type != 8) {
                    console.log("New概率:", _probability_New, "当前随机数:", randomCount_New, "是否出现道具:", _probability_New >= randomCount_New);
                    if (randomCount_New <= _probability_New) {
                        // 可以给活动道具
                        activityData.push({ id: itemTbl.id, count: addCount_New, ActivityEnum: ActivityType.New });
                    }
                } else {
                    activityData.push({ id: itemTbl.id, count: addCount_New, ActivityEnum: ActivityType.New });
                }
            }
        }
        return activityData.length >= 1 ? activityData : null;
    }

    public saveActivityDailyGather(saveCount: number, _Activity: ActivityType) {
        let getGatherItemTbl = () => {
            if (AthleticsTaskHelper.s_instance.isOpenTask()) {
                return AthleticsTaskHelper.s_instance.getGatherItemTbl()
            }
            else if (RadarTaskHelper.s_instance.isOpenTask()) {
                return RadarTaskHelper.s_instance.getGatherItemTbl()
            }
            else if (MakeTaskHelper.s_instance.isOpenTask()) {
                return MakeTaskHelper.s_instance.getGatherItemTbl()
            }
        }
        switch (_Activity) {
            case ActivityType.Normal:
                setTimeout(() => {
                    ToastHelper.showGoodsReward(getGatherItemTbl().id, saveCount);
                }, 500);
                console.log("充值收集活动添加:" + saveCount + "个活动道具");
                PropertyManager.s_instance.change(
                    "activity_info_dailyGather",
                    saveCount
                );
                break;
            case ActivityType.Free:
                setTimeout(() => {
                    ToastHelper.showGoodsReward(this.getGatherItemTbl(ActivityType.Free).id, saveCount);
                }, 500);
                console.log("收集活动添加:" + saveCount + "个活动道具");
                PropertyManager.s_instance.change(
                    "activity_info_dailyGather_Free",
                    saveCount
                );
                break;
            case ActivityType.New:
                setTimeout(() => {
                    ToastHelper.showGoodsReward(this.getGatherItemTbl(ActivityType.New).id, saveCount);
                }, 500);
                console.log("新人收集活动添加:" + saveCount + "个活动道具");
                PropertyManager.s_instance.change("activity_info_dailyGather_New", saveCount);
                break;
        }
    }

}

export enum ActivityType {
    New = 0, // 新人活动
    Normal = 1, // 普通付费活动
    Free = 2, // 免费活动
}