import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import FormulaManager from "../DataManager/FormulaManager";
import GameDataManager from "../DataManager/GameDataManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager, { MakeVideoData } from "../DataManager/PropertyManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ArrayTool from "../Utils/ArrayTool";
import BuffHelper from "./BuffHelper";
import GetRewardHelper from "./GetRewardHelper";
import ToastHelper from "./ToastHelper";
import WindowHelper from "./WindowHelper";

export default class AutoMakeHelper {
    private static _instance: AutoMakeHelper;
    public static get s_instance(): AutoMakeHelper {
        if (!AutoMakeHelper._instance) {
            AutoMakeHelper._instance = new AutoMakeHelper();
        }
        return AutoMakeHelper._instance;
    }
    constructor() {
    }

    getMakeOneTime(makeId: number) {
        let tbl = FormulaManager.s_instance.getFormulaTblById(makeId);
        const TimeBuff = BuffHelper.getFormulaManufactureTimeBuff(makeId);
        let finalTime = Math.round(tbl.Time) * TimeBuff;
        let oneTime = finalTime < 1 ? 1 : finalTime;
        if (GameDef.Debug.quickManufacture) {
            oneTime = 1000;
        }
        return oneTime * 0.1;
    }
    addAutoMake(makeId: number, count: number) {


        let tbl = FormulaManager.s_instance.getFormulaTblById(makeId);
        for (let i = 0; i < tbl.InputMaterial.length; i++) {
            let use = KnapsackManager.s_instance.getGoodsById(tbl.InputMaterial[i]);// 库存
            let consume = Math.floor(tbl.InputQuantity[i] * BuffHelper.getFormulaMaterialsReduceBuff(makeId)) * count;
            if (consume > use) {
                ToastHelper.showTip('材料不足，离线制作失败')
                return;
            }
        }

        let makeData: MakeVideoData = new MakeVideoData();
        makeData.makeId = makeId;
        makeData.maxCount = count;
        makeData.finalCount = 0;
        makeData.time = GameDataManager.s_instance.getPerformTime();
        makeData.foodData = [];
        makeData.freeRadom = BuffHelper.getFormulaMaterialFreeBuff(makeId);//批量的随机免费变成收取时按系数返还
        makeData.autoUpdateShowNow = 0


        for (let i = 0; i < tbl.InputMaterial.length; i++) {
            let matCount = Math.floor(tbl.InputQuantity[i] * BuffHelper.getFormulaMaterialsReduceBuff(makeId)) * count;
            if (KnapsackManager.s_instance.subGoods(tbl.InputMaterial[i], matCount)) {
                makeData.foodData.push([tbl.InputMaterial[i], matCount]);
            };
        }
        const TimeBuff = BuffHelper.getFormulaManufactureTimeBuff(makeId);

        let finalTime = Math.round(tbl.Time) * TimeBuff;
        makeData.oneTime = finalTime < 1 ? 1 : finalTime;
        if (GameDef.Debug.quickManufacture) {
            makeData.oneTime = 1000;
        }
        console.log("makeData", makeData);
        PropertyManager.s_instance.pushMakeVideoData(makeData);
        Dispatcher.dispatchEvent(EventName.refAutoMake, [makeData.makeId]);
    }
    cancelAutoMake(makeId: number) {
        // 如果有值 要进行结算
        if (!PropertyManager.s_instance.getMakeVideoDataByMakeId(makeId)) {
            return;
        }
        let makeData = PropertyManager.s_instance.getMakeVideoDataByMakeId(makeId);
        console.log("还没有做完");

        // 已经完成的菜
        if (makeData.finalCount > 0) {
            let crit = BuffHelper.getFormulaCritBuff(makeData.makeId);
            let multiplying = ArrayTool.randomFloat([crit * 0.8, crit]);
            let ultimately = Math.ceil(makeData.finalCount * (1 + multiplying));
            let _makeId = makeData.makeId;
            let _finalCount = makeData.finalCount;
            console.log("crit:", crit);
            console.log("multiplying:", multiplying);
            console.log("ultimately:", ultimately);
            FormulaManager.s_instance.autoAddUpgradeFormulaExp(_makeId, _finalCount);
            GetRewardHelper.getItemRewardByList([{ id: makeData.makeId, count: ultimately }]);
            WindowHelper.s_instance.openWnd("Congratulation", () => {
            }, [{ reward: [{ id: makeData.makeId, count: ultimately }], skipObtain: true, titleLabel: "批量制作" }]);

            // 概率不消耗材料的buff,将材料返还,兼容旧版
            if (makeData.freeRadom === undefined) makeData.freeRadom = 0;
            let freecount = Math.floor(makeData.freeRadom * makeData.finalCount)
            if (freecount > 0) {
                ToastHelper.showTip(`${freecount}份制作不消耗材料`)
                for (let i = 0; i < makeData.foodData.length; i++) {
                    let foodsMat = makeData.foodData[i];
                    // 单个要消耗的原料
                    let oneMat = foodsMat[1] / makeData.maxCount;
                    KnapsackManager.s_instance.addGoods(foodsMat[0], oneMat * freecount);
                }
            }
        }

        // 求出剩余的原料 并返还
        for (let i = 0; i < makeData.foodData.length; i++) {
            let foodsMat = makeData.foodData[i];
            // 单个要消耗的原料
            let oneMat = foodsMat[1] / makeData.maxCount;
            KnapsackManager.s_instance.addGoods(foodsMat[0], oneMat * (makeData.maxCount - makeData.finalCount));
        }
        PropertyManager.s_instance.clearMakeVideoDataByMakeId(makeId)
        Dispatcher.dispatchEvent(EventName.refAutoMake, [makeId]);
    }

    updateAutoMake(makeId: number) {
        // 开始计数
        let makeData = PropertyManager.s_instance.getMakeVideoDataByMakeId(makeId)
        if (makeData) {
            let makeId = makeData.makeId;
            let exp = makeData.maxCount;
            let _slotLevel = PlayerManager.s_instance.getSlotLevel();
            // 现在的时间
            let now = GameDataManager.s_instance.getPerformTime();
            // 相差的毫秒数
            let diff = now - makeData.time;
            if (diff > 0 && makeData.maxCount > makeData.finalCount) {//菜没做完的话,重新计算一下自动做菜数量
                let _finalNumber = Math.floor(diff / makeData.oneTime) * _slotLevel;
                makeData.finalCount = _finalNumber;
            }
            if (makeData.maxCount <= makeData.finalCount) {
                let crit = BuffHelper.getFormulaCritBuff(makeData.makeId);
                let multiplying = ArrayTool.randomFloat([crit * 0.8, crit]);
                let ultimately = Math.ceil(makeData.maxCount * (1 + multiplying));

                // 概率不消耗材料的buff,将材料返还,兼容旧版
                if (makeData.freeRadom === undefined) makeData.freeRadom = 0;
                let freecount = Math.floor(makeData.freeRadom * makeData.maxCount)
                if (freecount > 0) {
                    ToastHelper.showTip(`${freecount}份制作不消耗材料`)
                    for (let i = 0; i < makeData.foodData.length; i++) {
                        let foodsMat = makeData.foodData[i];
                        // 单个要消耗的原料
                        let oneMat = foodsMat[1] / makeData.maxCount;
                        KnapsackManager.s_instance.addGoods(foodsMat[0], oneMat * freecount);
                    }
                }
                FormulaManager.s_instance.autoAddUpgradeFormulaExp(makeId, exp);
                GetRewardHelper.getItemRewardByList([{ id: makeData.makeId, count: ultimately }]);
                WindowHelper.s_instance.openWnd("Congratulation", () => {
                    Dispatcher.dispatchEvent(EventName.refAutoMake, [makeData.makeId]);
                }, [{ reward: [{ id: makeData.makeId, count: ultimately }], skipObtain: true, titleLabel: "批量制作" }]);
                makeData.autoUpdateShowNow = 0
                PropertyManager.s_instance.clearMakeVideoDataByMakeId(makeData.makeId)
            } else if (makeData.maxCount > makeData.finalCount) {
                // 已经完成的数量小于总数
                Dispatcher.dispatchEvent(EventName.updateAutoMakeShow, [makeData.makeId]);//更新进度条显示
            }
        }
    }
}
