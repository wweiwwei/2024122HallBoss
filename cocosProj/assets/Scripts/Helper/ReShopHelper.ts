import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import EmployeeManager from "../DataManager/EmployeeManager";
import GameDataManager from "../DataManager/GameDataManager";
import PropertyManager from "../DataManager/PropertyManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { ReShopTbl } from "../tblDataManager/ReShopTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import Logger from "../Utils/Logger";
import ToastHelper from "./ToastHelper";
import WindowHelper from "./WindowHelper";

export default class ReShopHelper {

    private static _instance: ReShopHelper;

    public static get s_instance(): ReShopHelper {
        if (!ReShopHelper._instance) {
            ReShopHelper._instance = new ReShopHelper();
        }
        return ReShopHelper._instance;
    }

    private ReshopTbls: {
        [id: number]: ReShopTbl[];
    } = {}

    constructor() {
        const allTbls: ReShopTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllReShopTbl());
        allTbls.forEach(tbl => {
            if (!this.ReshopTbls[tbl.Package]) {
                this.ReshopTbls[tbl.Package] = [];
            }
            this.ReshopTbls[tbl.Package].push(tbl);
        })
    }

    obtainReward(packageId: number, day: number) {
        const data = PropertyManager.s_instance.get("ReshopInfo");
        data[packageId].hasGet.push(day);
        const tbl = this.ReshopTbls[packageId].filter(t => t.Day === day)[0];
        if (tbl.Items.length % 2 !== 0) {
            Logger.error("reshoptbl", `check ${tbl.id} items`);
        }
        const rewardList: { id: number, count: number }[] = [];
        for (let i = 0; i < tbl.Items.length; i += 2) {
            rewardList.push({ id: tbl.Items[i], count: tbl.Items[i + 1] });
        }
        WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: rewardList }]);
        PropertyManager.s_instance.set("ReshopInfo", data);
        Dispatcher.dispatchEvent(EventName.refreshReShop);
    }

    getDayState(packageId: number, day: number) {
        const data = PropertyManager.s_instance.get("ReshopInfo")[packageId];
        if (!data) return ReshopDaySatate.canNotGet;
        if (data.hasGet.indexOf(day) > -1) return ReshopDaySatate.hasGet;
        const currentDay = Math.ceil((GameDataManager.s_instance.getPerformTime() - data.buyStamp) / DateTool.OneDay);
        if (currentDay >= day) {
            return ReshopDaySatate.canGet;
        } else {
            return ReshopDaySatate.canNotGet;
        }
    }

    buyReshopPack(packageId: number, cb: Function) {
        const data = PropertyManager.s_instance.get("ReshopInfo");
        const now = GameDataManager.s_instance.getPerformTime();
        data[packageId] = {
            buyStamp: now - DateTool.getDayTime(now),
            hasGet: [],
        }
        PropertyManager.s_instance.set("ReshopInfo", data);
        cb();
        Dispatcher.dispatchEvent(EventName.refreshReShop);
        ToastHelper.showTip(MultilingualAllCode.GameDef.ChargeReShopTip5);
    }

    hasBuyPack(packageId: number) {
        const data = PropertyManager.s_instance.get("ReshopInfo")[packageId];
        if (data) return true;
        return false;
    }

    private isShowPack(packageId: number) {
        return false;
        // if (PlayerManager.s_instance.getLevel() < 2) return false;
        // // 有满星角色的不推送该礼包
        // const EmployeeId = GameDef.ReShopPackageInfo[packageId].employee;
        // const employeeList = EmployeeManager.s_instance.getEmployeeList();
        // if (employeeList.filter(exp => exp.getId() === EmployeeId && exp.getStar() === 5).length > 0) return false;
        // const hasBuy = this.hasBuyPack(packageId);
        // if (hasBuy) {
        //     const data = PropertyManager.s_instance.get("ReshopInfo")[packageId];
        //     const hasGetAll = data.hasGet.length === this.ReshopTbls[packageId].length;
        //     return !hasGetAll;
        // }
        // const isEnd = this.getRemainTime(packageId) < 0;
        // const isBegin = this.isBegin(packageId);
        // return !isEnd && isBegin;

        // 新版，购买完小护士推送雪人，购买完雪人推送悟空
        // 需求再改，小护士解锁后第二天出雪人，第三天出悟空，上一条规则依然保留
        const hasBuy = this.hasBuyPack(packageId);
        if (hasBuy) {
            const data = PropertyManager.s_instance.get("ReshopInfo")[packageId];
            const hasGetAll = data.hasGet.length === this.ReshopTbls[packageId].length;
            return !hasGetAll;
        }
        const employeeList = EmployeeManager.s_instance.getEmployeeList();
        const set = new Set(employeeList.map(exp => exp.getId()));
        const info = GameDef.ReShopPackageInfo[packageId];
        const reachLv1Stamp = PropertyManager.s_instance.get("playerReachLevelStamp")[1];
        return set.has(info.preEmployee) || (reachLv1Stamp && GameDataManager.s_instance.getDateNow() > reachLv1Stamp + info.addTime);
    }

    // 需求变动，取消了结束时间
    getRemainTime(packageId: number) {
        const endTime = this.timeRotate(packageId)[1];
        return endTime - GameDataManager.s_instance.getPerformTime();
    }

    private isBegin(packageId: number) {
        const beginTime = this.timeRotate(packageId)[0];
        return GameDataManager.s_instance.getPerformTime() >= beginTime;
    }

    private timeRotate(packageId: number) {
        const timeConfig = GameDef.ReShopPackageInfo[packageId].openTime.map(e => e);
        const now = GameDataManager.s_instance.getPerformTime();
        while (now > timeConfig[1]) {
            timeConfig[0] += DateTool.OneDay * 14;
            timeConfig[1] += DateTool.OneDay * 14;
        }
        // 购买小护士之后会立刻开启雪人返场
        if (packageId === 2069) {
            if (now - PropertyManager.s_instance.get("buyNurseTime") < 7 * DateTool.OneDay) {
                timeConfig[0] = 0;
            }
        }
        return timeConfig;
    }

    getReshopTables(packageId: number) {
        return this.ReshopTbls[packageId];
    }

    getCurrentPackageId(): number[] {
        return Object.keys(GameDef.ReShopPackageInfo)
            .map(key => Number(key))
            .filter(id => this.isShowPack(id));
    }

}

export enum ReshopDaySatate {
    canNotGet = 0,
    canGet = 1,
    hasGet = 2,
}
