import WindowName from "../../Window/WindowName";
import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import { BaseMgr } from "../../Framework/Manager/BaseManager";
import DataHelper from "../../Helper/DataHelper";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { PackRuleTbl } from "../../tblDataManager/PackRuleTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import EmployeeManager from "../EmployeeManager";
import GameDataManager from "../GameDataManager";
import PlayerManager from "../PlayerManager";
import PropertyManager from "../PropertyManager";
import GameActivityHelper from "./GameActivityHelper";
import PackPredicate from "./PackPredicate";
import FacilityManager from "../FacilityManager";

export default class PackManager extends BaseMgr {
    protected id: string = "Pack";
    protected localDataKey = GameDef.PackData;
    private static _instance: PackManager;

    public static get s_instance(): PackManager {
        if (!PackManager._instance) {
            PackManager._instance = new PackManager();
        }
        return PackManager._instance;
    }

    private _data: PackData;

    constructor() {
        super();
        this._data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    initData(): void {
        if (!this._data) {
            this._data = new PackData();
        }
        if (!this._data.newRules) this._data.newRules = {};
        const AllPackRules: PackRuleTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllPackRuleTbl());
        // 初始化
        AllPackRules.forEach(tbl => {
            if (!this._data.newRules[tbl.RuleCode]) {
                this._data.newRules[tbl.RuleCode] = {
                    packId: [],
                    accCount: 0,
                    beginTime: 0,
                    hasBuy: false,
                }
            }
        })
        if (!HandsomeMiniGameSDK.isShowPay) return;
        // 初始化事件订阅
        AllPackRules.forEach(tbl => {
            const data = this._data.newRules[tbl.RuleCode];
            if (data.accCount < tbl.limit || tbl.limit === -1) {
                const predicate = PackPredicate.getPredicate(tbl.TriggerPredicate);
                tbl.TriggerEvent.forEach(event => {
                    Dispatcher.addEventListener(event, () => {
                        if (predicate()) this.checkPackShow(tbl.RuleCode);
                    }, {})
                })
            }
        })
    }

    private checkPackShow(ruleCode: number) {
        if (ruleCode === 1) return false;
        const tbl = PackConfigHelper.s_instance.getPackTblByRuleCode(ruleCode);
        const data = this._data.newRules[tbl.RuleCode];
        const notOverLimit = data.accCount < tbl.limit || tbl.limit === -1;
        const now = GameDataManager.s_instance.getDateNow();
        if (notOverLimit) {
            const groupCodes = PackConfigHelper.s_instance.getRuleCodesByGroup(tbl.group);
            const hasGroupOpen = groupCodes.some(code => {
                const packData = this._data.newRules[code];
                const endTime = this.getEndTime(code);
                const NotBuy = !packData.hasBuy;
                const hasNotEnd = endTime > now || (packData.beginTime > 0 && endTime === -1);
                const Open = NotBuy && hasNotEnd;
                if (Open) return true;
                return false;
            })
            // group5特殊处理
            if (!hasGroupOpen || tbl.group === 5) {
                data.accCount += 1;
                data.beginTime = now;
                data.hasBuy = false;
                data.packId = this.getPackId(ruleCode);
                this.openPackWindow({ packId: data.packId, endTime: this.getEndTime(ruleCode), ruleCode });
                Dispatcher.dispatchEvent(EventName.ShowTimePack);
            }
        }
    }

    openPackWindow(info: { packId: number[], endTime: number, ruleCode: number }) {
        if (cc.find("Canvas/FacilitySelectWindow"))
            return
        if (PlayerManager.s_instance.getLevel() === 0) return
        WindowHelper.s_instance.openWnd("TimePackage", null, [info]);
    }

    private getPackId(code: number): number[] {
        const tbl = PackConfigHelper.s_instance.getPackTblByRuleCode(code);
        const packList: number[][] = [];
        packList.push([]);
        let curIndex = 0;
        tbl.packageId.forEach(id => {
            if (id === -1) {
                curIndex++;
                packList.push([]);
            } else {
                packList[curIndex].push(id);
            }
        })
        const paySum = GameActivityHelper.s_instance.getPlayerMoney();
        const i = tbl.playerClass.filter(require => paySum >= require).length;
        const index = i === 0 ? 0 : i - 1;
        let packId = packList[index];
        return packId.filter(id => id > 0);
    }

    getData() {
        return this._data;
    }

    getTimePackList(): { packId: number[], endTime: number, ruleCode: number }[] {
        const now = GameDataManager.s_instance.getDateNow();
        const list = Object.keys(this._data.newRules).filter(key => key != "1").filter(key => {
            const data = this._data.newRules[Number(key)];
            const endTime = this.getEndTime(Number(key));
            const tbl = PackConfigHelper.s_instance.getPackTblByRuleCode(Number(key));
            if (tbl.group === 5) return false
            return !data.hasBuy && (endTime > now || (data.beginTime > 0 && endTime === -1)) && data.packId.length > 0;
        }).map(key => {
            const data = this._data.newRules[Number(key)];
            const endTime = this.getEndTime(Number(key));
            return { packId: data.packId, endTime: endTime, ruleCode: Number(key) };
        })
        // group5特殊处理
        const tbls: PackRuleTbl[] = ArrayTool.ObjectToArray(GTable.getAllPackRuleTbl())
        const maxLv = FacilityManager.s_instance.getCurrentMaxFacilityLv();
        const canShowGroup5Tbl = tbls.filter(t => t.group === 5)
            .sort((a, b) => a.RuleCode - b.RuleCode)
            .find(t => {
                const requireLv = Number(t.TriggerPredicate[1])
                if (maxLv < requireLv) return false
                const d = this._data.newRules[t.RuleCode]
                if (d.beginTime === 0) {
                    d.accCount += 1;
                    d.beginTime = now;
                    d.hasBuy = false;
                    d.packId = this.getPackId(t.RuleCode);
                    return true
                } else {
                    return !d.hasBuy
                }
            })
        if (canShowGroup5Tbl) {
            const data = this._data.newRules[canShowGroup5Tbl.RuleCode]
            const endTime = this.getEndTime(canShowGroup5Tbl.RuleCode);
            list.push({ packId: data.packId, endTime: endTime, ruleCode: canShowGroup5Tbl.RuleCode });
        }
        return list
    }

    obtainPack(tblId: number, callBack: Function) {
        // 发放奖励
        const tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(tblId);
        const rewardList = [];
        const rewardEmployeeList = [];
        if (tbl.Coin > 0) {
            rewardList.push({ id: 0, count: tbl.Coin });
        }
        if (tbl.Diamond > 0) {
            rewardList.push({ id: 1, count: tbl.Diamond });
        }
        if (tbl.Material.length >= 2) {
            for (let i = 0; i < tbl.Material.length; i += 2) {
                if (GameDataManager.s_instance.getConfigPool().getEmployeeTblById(tbl.Material[i])) {
                    if (EmployeeManager.s_instance.getEmployeeList().filter(e => e.getId() == tbl.Material[i]).length > 0) {
                        rewardList.push({ id: 30018, count: 120 });
                        ToastHelper.showToast("无法重复获得限定角色，已转化为120个SS碎片");
                    } else {
                        rewardEmployeeList.push(tbl.Material[i]);
                    }
                } else {
                    rewardList.push({ id: tbl.Material[i], count: tbl.Material[i + 1] });
                }
            }
        }
        if (rewardEmployeeList.length > 0) {
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                Dispatcher.dispatchEvent(EventName.refTimePacks);
                EmployeeManager.s_instance.addEmployeeById(rewardEmployeeList[0], true, () => {
                    if (callBack) callBack();
                });
            }, [{ reward: rewardList }])
        } else {
            WindowHelper.s_instance.openWnd("Congratulation", () => {
                Dispatcher.dispatchEvent(EventName.refTimePacks);
                if (callBack) callBack();
            }, [{ reward: rewardList }])
        }
        WindowHelper.s_instance.closeWnd(WindowName.TimePackage);
        WindowHelper.s_instance.closeWnd(WindowName.TimeEmployeeWindow);
        WindowHelper.s_instance.closeWnd(WindowName.TimeUpgradeWindow);

        // 标记礼包
        const now = GameDataManager.s_instance.getDateNow();
        if (tblId === 2019) PropertyManager.s_instance.set("buyNurseTime", now);
        Object.keys(this._data.newRules).some(key => {
            const data = this._data.newRules[Number(key)];
            const endTime = this.getEndTime(Number(key));
            // console.log(key)
            if (data.packId.includes(tblId) && !data.hasBuy && (endTime === -1 || endTime > now)) {
                // console.log("mark has buy", data)
                data.hasBuy = true;
                return true;
            }
            return false;
        })
        Dispatcher.dispatchEvent(EventName.BuyTimePack);
    }

    private getEndTime(code: number) {
        const tbl = PackConfigHelper.s_instance.getPackTblByRuleCode(code);
        const data = this._data.newRules[code];
        if (tbl.duration === -1 || tbl.group === 5) {
            return -1;
        } else {
            return data.beginTime + tbl.duration * DateTool.OneHour;
        }
    }

    // 迎新礼包历史数据适配，是否购买过小护士礼包
    hasBuyNurse() {
        return this._data.rules && this._data.rules[1] && this._data.rules[1].hasBuy;
    }

}

class PackData {

    constructor(
        public rules: {
            [ruleCode: number]: {
                packId: number, //当前推送的礼包id
                accCount: number, //累计推送次数
                beginTime: number, //开始时间
                hasBuy: boolean, //是否已购买当前礼包
            }
        } = {}, // 旧的礼包规则，数据废弃，但出于迎新礼包适配需要，保留此数据
        public newRules: {
            [ruleCode: number]: {
                packId: number[], //当前推送的礼包id列表
                accCount: number, //累计推送次数
                beginTime: number, //开始时间
                hasBuy: boolean, //是否已购买当前礼包
            }
        } = {},
    ) { }
}

export class PackConfigHelper {

    private static _instance: PackConfigHelper;
    public static get s_instance(): PackConfigHelper {
        if (!PackConfigHelper._instance) {
            PackConfigHelper._instance = new PackConfigHelper();
        }
        return PackConfigHelper._instance;
    }

    private packTbls: { [ruleCode: number]: PackRuleTbl } = {};
    private packGroup: { [group: number]: number[] } = {};

    constructor() {
        const AllPackRules: PackRuleTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllPackRuleTbl());
        AllPackRules.forEach(tbl => {
            this.packTbls[tbl.RuleCode] = tbl;
            if (!this.packGroup[tbl.group]) {
                this.packGroup[tbl.group] = [];
            }
            this.packGroup[tbl.group].push(tbl.RuleCode);
        });
    }

    getPackTblByRuleCode(code: number) {
        return this.packTbls[code];
    }

    getRuleCodesByGroup(group: number) {
        return this.packGroup[group];
    }

}
