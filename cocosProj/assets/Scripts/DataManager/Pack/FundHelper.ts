import EventName from "../../Config/EventName";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import WindowHelper from "../../Helper/WindowHelper";
import { FundConfigTbl } from "../../tblDataManager/FundConfigTbl";
import { FundRewardTbl } from "../../tblDataManager/FundRewardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import GameDataManager from "../GameDataManager";
import { ItemData, ItemDataHelper } from "../NewBossOrderManager";
import PlayerManager from "../PlayerManager";
import PropertyManager from "../PropertyManager";
import ChargeManager from "./ChargeManager";

export default class FundHelper {
    private static _instance: FundHelper;

    public static get s_instance(): FundHelper {
        if (!FundHelper._instance) {
            FundHelper._instance = new FundHelper();
        }
        return FundHelper._instance;
    }

    private fundIdToConfigTbl: { [id: number]: FundConfigTbl } = {};
    private fundIdToFundRewardTbl: { [id: number]: FundRewardTbl[] } = {};

    constructor() {
        const allFundConfigTbl: FundConfigTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFundConfigTbl());
        allFundConfigTbl.forEach(tbl => this.fundIdToConfigTbl[tbl.packageId] = tbl);
        const allFundRewardTbl: FundRewardTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllFundRewardTbl());
        allFundConfigTbl.forEach(tbl => {
            this.fundIdToFundRewardTbl[tbl.packageId] = allFundRewardTbl.filter(rewardTbl => rewardTbl.fundCode === tbl.fundCode);
        })
    }

    buyFund(fundId: number, callback: Function) {
        const data = this.getFundDataById(fundId);
        data.hasBuy = true;
        Dispatcher.dispatchEvent(EventName.refCommonFund);
        callback();
    }

    isHasBuyFund(fundId: number) {
        return this.getFundDataById(fundId).hasBuy;
    }

    // beginStamp会初始化新人投资，所以这里将其作为私有方法，避免被外部激活
    private getFundDataById(fundId: number) {
        const fundData = ChargeManager.s_instance.getFundData();
        const now = GameDataManager.s_instance.getDateNow();
        const todayZeroHour = now - DateTool.getDayTime(now);
        if (!fundData[fundId]) {
            fundData[fundId] = {
                id: fundId,
                beginStamp: todayZeroHour,
                hasBuy: false,
                freeHasGet: [],
                rechargeGet: [],
            }
        }
        return fundData[fundId];
    }

    getFundConfigByFundId(fundId: number) {
        return this.fundIdToConfigTbl[fundId];
    }

    getFundRewardByFundId(fundId: number) {
        return this.fundIdToFundRewardTbl[fundId];
    }

    isShowFund(fundId: number) {
        const tbl = this.fundIdToConfigTbl[fundId];
        const now = GameDataManager.s_instance.getDateNow();
        if (tbl.type === "time") {
            // 如果已经购买，需要领完全部奖励才会消失
            const hasBuy = this.getFundDataById(fundId).hasBuy;
            if (hasBuy) {
                const hasAllGet = this.getFundDataById(fundId).rechargeGet.length === this.getFundRewardByFundId(fundId).length &&
                    this.getFundDataById(fundId).freeHasGet.length === this.getFundRewardByFundId(fundId).length;
                return !hasAllGet;
            }
            // 如果还是没购买，那就按起止时间来计算
            const beginTime = DateTool.getStamp(tbl.fundTime[0]);
            const endTime = DateTool.getStamp(tbl.fundTime[1]);
            return now >= beginTime && now <= endTime;
        } else if (tbl.type === "newPlayer1") {
            const loginData = PropertyManager.s_instance.get("dailyLogin");
            if (loginData.day >= 3 && PlayerManager.s_instance.getLevel() >= 1) {
                const hasBuy = this.getFundDataById(fundId).hasBuy;
                if (hasBuy) {
                    const hasAllGet = this.getFundDataById(fundId).rechargeGet.length === this.getFundRewardByFundId(fundId).length &&
                        this.getFundDataById(fundId).freeHasGet.length === this.getFundRewardByFundId(fundId).length;
                    return !hasAllGet;
                }
                return now - this.getFundDataById(fundId).beginStamp < DateTool.OneDay * this.getFundRewardByFundId(fundId).length;
            } else {
                return false;
            }
        } else if (tbl.type === "newPlayer2") {
            return false;
            const loginData = PropertyManager.s_instance.get("dailyLogin");
            if (loginData.day >= 4 && PlayerManager.s_instance.getLevel() >= 1) {
                const hasBuy = this.getFundDataById(fundId).hasBuy;
                if (hasBuy) {
                    const hasAllGet = this.getFundDataById(fundId).rechargeGet.length === this.getFundRewardByFundId(fundId).length &&
                        this.getFundDataById(fundId).freeHasGet.length === this.getFundRewardByFundId(fundId).length;
                    return !hasAllGet;
                }
                // 首次推送之后，隔10天推送，之后每两周推送
                const self = this;
                const beginTimeGenerator = (function* () {
                    yield self.getFundDataById(fundId).beginStamp;
                    yield self.getFundDataById(fundId).beginStamp + DateTool.OneDay * 10;
                    let add = 0;
                    while (true) {
                        add++;
                        yield self.getFundDataById(fundId).beginStamp + DateTool.OneDay * (10 + 14 * add);
                    }
                })();
                while (true) {
                    const beginTime = beginTimeGenerator.next().value;
                    const endTime = beginTime + DateTool.OneDay * this.getFundRewardByFundId(fundId).length;
                    if (DateTool.isBetween(beginTime, endTime, now)) {
                        return true;
                    }
                    if (beginTime > now) {
                        return false;
                    }
                }
            } else {
                return false;
            }
        } else if (tbl.type === "newPlayer3") {
            // const registerTime = Global.s_instance.getPlayerRegisterTime();
            // const beginTime = DateTool.getTodayStartTime(registerTime) + DateTool.OneDay * 15;
            if (PlayerManager.s_instance.getLevel() >= 4 && now > 1655654400000) {
                const hasBuy = this.getFundDataById(fundId).hasBuy;
                if (hasBuy) {
                    const hasAllGet = this.getFundDataById(fundId).rechargeGet.length === this.getFundRewardByFundId(fundId).length &&
                        this.getFundDataById(fundId).freeHasGet.length === this.getFundRewardByFundId(fundId).length;
                    return !hasAllGet;
                }
                return now - this.getFundDataById(fundId).beginStamp < DateTool.OneDay * this.getFundRewardByFundId(fundId).length;
            } else {
                return false;
            }
        }
    }

    // 该方法应该在确认调用过isShowFund的情况下调用
    getCurrentDay(fundId: number): number {
        const tbl = this.fundIdToConfigTbl[fundId];
        const now = GameDataManager.s_instance.getDateNow();
        if (tbl.type === "time") {
            const beginTime = DateTool.getStamp(tbl.fundTime[0]);
            return Math.ceil((now - beginTime) / DateTool.OneDay);
        } else if (tbl.type === "newPlayer1" || tbl.type === "newPlayer2" || tbl.type === "newPlayer3") {
            return Math.ceil((now - this.getFundDataById(fundId).beginStamp) / DateTool.OneDay);
        }
    }

    // 该方法应该在确认调用过isShowFund的情况下调用
    getRemainTime(fundId: number): number {
        const tbl = this.fundIdToConfigTbl[fundId];
        const now = GameDataManager.s_instance.getDateNow();
        if (tbl.type === "time") {
            const endTime = DateTool.getStamp(tbl.fundTime[1]);
            return endTime - now;
        } else if (tbl.type === "newPlayer1" || tbl.type === "newPlayer3") {
            return this.getFundDataById(fundId).beginStamp + DateTool.OneDay * this.getFundRewardByFundId(fundId).length - now;
        } else if (tbl.type === "newPlayer2") {
            // 首次推送之后，隔10天推送，之后每两周推送
            const self = this;
            const beginTimeGenerator = (function* () {
                yield self.getFundDataById(fundId).beginStamp;
                yield self.getFundDataById(fundId).beginStamp + DateTool.OneDay * 10;
                let add = 0;
                while (true) {
                    add++;
                    yield self.getFundDataById(fundId).beginStamp + DateTool.OneDay * (10 + 14 * add);
                }
            })();
            while (true) {
                const beginTime = beginTimeGenerator.next().value;
                const endTime = beginTime + DateTool.OneDay * this.getFundRewardByFundId(fundId).length;
                if (DateTool.isBetween(beginTime, endTime, now)) {
                    return endTime - now;
                }
                if (beginTime > now) {
                    return 0;
                }
            }
        }
    }

    // 该方法应该在确认调用过isShowFund的情况下调用
    getFreeRewardState(fundId: number, day: number): FundGetState {
        if (day > this.getCurrentDay(fundId)) {
            return FundGetState.CanNotGet;
        }
        const data = this.getFundDataById(fundId);
        if (data.freeHasGet.indexOf(day) > -1) return FundGetState.HasGet;
        return FundGetState.CanGet;
    }

    // 该方法应该在确认调用过isShowFund的情况下调用
    getRechargeRewardState(fundId: number, day: number): FundGetState {
        if (day > this.getCurrentDay(fundId)) {
            return FundGetState.CanNotGet;
        }
        const data = this.getFundDataById(fundId);
        if (!data.hasBuy) return FundGetState.CanNotGet;
        if (data.rechargeGet.indexOf(day) > -1) return FundGetState.HasGet;
        return FundGetState.CanGet;
    }

    private obtainFreeReward(fundId: number, day: number): boolean {
        if (this.getFreeRewardState(fundId, day) == FundGetState.CanGet) {
            const data = this.getFundDataById(fundId);
            data.freeHasGet.push(day);
            return true
        } else {
            return false;
        }
    }

    private obtainRechargeReward(fundId: number, day: number): boolean {
        if (this.getRechargeRewardState(fundId, day) == FundGetState.CanGet) {
            const data = this.getFundDataById(fundId);
            data.rechargeGet.push(day);
            return true
        } else {
            return false;
        }
    }

    // 该方法应该在确认调用过isShowFund的情况下调用
    obtainReward(fundId: number, day: number) {
        const isObtainFreeReward = this.obtainFreeReward(fundId, day);
        const isObtainRechargeReward = this.obtainRechargeReward(fundId, day);
        if (!isObtainFreeReward && !isObtainRechargeReward) return;
        let rewardList: ItemData[] = [];
        const tbl = this.fundIdToFundRewardTbl[fundId].filter(t => t.day === day)[0];
        if (isObtainFreeReward) {
            rewardList = rewardList.concat(ItemDataHelper.formatItemsFromList(tbl.freeItem));
        }
        if (isObtainRechargeReward) {
            rewardList = rewardList.concat(ItemDataHelper.formatItemsFromList(tbl.rechargeItem));
        }
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: rewardList }]);
        Dispatcher.dispatchEvent(EventName.refCommonFund);
    }

    // 获取活动时间的文本
    getTimeStr(fundId: number): string {
        const tbl = this.fundIdToConfigTbl[fundId];
        if (tbl.type === "time") {
            return tbl.fundTimeStr;
        } else if (tbl.type === "newPlayer1" || tbl.type === "newPlayer2" || tbl.type === "newPlayer3") {
            // todo 计算日期
            return "";
        } else {
            return "";
        }
    }

    getRemainTimeStr(fundId: number): string {
        if (this.isHasBuyFund(fundId)) {
            return MultilingualAllCode.FundHelper.text1;
        } else {
            return `${MultilingualAllCode.FundHelper.text2} ??value1==${DateTool.formatToDDHH(FundHelper.s_instance.getRemainTime(fundId))}`;
        }
    }
    existRewardCanRecv(fundId: number) {
        let ret = false;
        const fundRewardTbls = this.getFundRewardByFundId(fundId);
        for (let i = 0; i < fundRewardTbls.length; i++) {
            let tbl = fundRewardTbls[i]
            const freeState = this.getFreeRewardState(fundId, tbl.day);
            const rechargeState = this.getRechargeRewardState(fundId, tbl.day);
            if (freeState === FundGetState.CanGet || rechargeState === FundGetState.CanGet) {
                ret = true
            }
        }
        return ret;
    }
    // getFreeRewardFromTbl(tbl: FundRewardTbl) {
    //     const rewardList: ItemData[] = [];
    //     return rewardList
    // }

    // getRechargeRewardFromTbl(tbl: FundRewardTbl) {

    // }

}

export enum FundGetState {
    CanGet = 0,
    CanNotGet = 1,
    HasGet = 2,
}
