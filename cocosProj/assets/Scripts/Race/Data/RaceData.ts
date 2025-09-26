import EmployeeManager from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { SaveLocalDataConfigHelper } from "../../DataTool/SaveLocalDataConfigHelper";
import Secure from "../../Framework/Secure/Secure";
import RaceNetworkHelper from "../RaceNetworkHelper";
import RaceStateHelper from "../RaceStateHelper";
import RaceCaveManager from "./RaceCaveManager";
import RaceConfigHelper, { RaceConfig } from "./RaceConfigHelper";
import RaceEmployeeManager, { RaceEmployeeData } from "./RaceEmployeeManager";
import RaceFacilityManager from "./RaceFacilityManager";
import RaceFormulaManager from "./RaceFormulaManager";
import RaceKnapsackManager from "./RaceKnapsackManager";
import RaceMissionManager from "./RaceMissionManager";
import RaceOrderManager from "./RaceOrderManager";
import RacePlayerManager from "./RacePlayerManager";

//数据过滤相关接口
type PickBy<Base, TargetType> = {
    [Key in keyof Base]: Base[Key] extends TargetType ? Key : never;
}[keyof Base];

export default class RaceData {

    private static _instance: RaceData;

    public static get s_instance(): RaceData {
        if (!RaceData._instance) {
            RaceData._instance = new RaceData();
        }
        return RaceData._instance;
    }

    constructor() {

    }

    private Managers: {
        Player: RacePlayerManager,
        Employee: RaceEmployeeManager,
        Facility: RaceFacilityManager,
        Formula: RaceFormulaManager,
        Knapsack: RaceKnapsackManager,
        Order: RaceOrderManager,
        Mission: RaceMissionManager,
        Cave: RaceCaveManager,
    };

    private Config: RaceConfigHelper;
    private Inited = false;

    isInited() {
        return this.Inited;
    }

    getFirstInitData() {
        return Secure.Base64Encode(JSON.stringify({ "Employee": new RaceEmployeeData(EmployeeManager.s_instance.getEmployeeList()) }));
    }

    initData(saveData: string, placeData: {
        level: string;
        mission: string;
    }) {
        this.Inited = true;
        const data = (() => {
            const networkSave = JSON.parse(Secure.Base64Decode(saveData));
            const localSave = this.loadLocal();
            if (!localSave) return networkSave;
            if (localSave["stamp"] > networkSave["stamp"]) return localSave;
            return networkSave;
        })();
        this.Config = new RaceConfigHelper(placeData);
        this.Managers = {
            Player: null,
            Employee: null,
            Facility: null,
            Formula: null,
            Knapsack: null,
            Order: null,
            Mission: null,
            Cave: null,
        };
        this.Managers.Player = new RacePlayerManager(data["Player"]);
        this.Managers.Knapsack = new RaceKnapsackManager(data["Knapsack"]);
        this.Managers.Facility = new RaceFacilityManager(data["Facility"]);
        this.Managers.Employee = new RaceEmployeeManager(data["Employee"]);
        this.Managers.Formula = new RaceFormulaManager(data["Formula"]);
        this.Managers.Order = new RaceOrderManager(data["Order"]);
        this.Managers.Mission = new RaceMissionManager(data["Mission"]);
        this.Managers.Cave = new RaceCaveManager(data["Cave"]);
    }

    private loadLocal(): any {
        try {
            let localSave = null;
            const localData = SaveLocalDataConfigHelper.s_instance.getDataItem("HelloBoss_Game");
            const str = Secure.Base64Decode(localData);
            localSave = JSON.parse(str);
            if (!localSave
                || localSave["PlayerId"] !== GameDataManager.s_instance.getUserId()
                || localSave["beginTime"] !== RaceStateHelper.s_instance.getBeginTime()) {
                localSave = null;
            }
            return localSave;
        } catch (error) {
            return null;
        }
    }

    private saveLocal(dataEncode: string) {
        try {
            SaveLocalDataConfigHelper.s_instance.saveDataItem("HelloBoss_Game", dataEncode);
        } catch (error) {

        }
    }

    saveData() {
        const data: any = {};
        Object.keys(this.Managers).forEach(k => {
            data[k] = this.Managers[k].getData();
        })
        data["beginTime"] = RaceStateHelper.s_instance.getBeginTime();
        data["PlayerId"] = GameDataManager.s_instance.getUserId();
        data["stamp"] = GameDataManager.s_instance.getPerformTime();
        const saveDataStr = JSON.stringify(data);
        const dataEncode = Secure.Base64Encode(saveDataStr);
        this.saveLocal(dataEncode);
        RaceNetworkHelper.RaceSave(dataEncode, this.getManager("Player").get("point").toString()).then((e) => {
            console.log("竞赛数据保存成功");
        });
    }

    getSaveData() {
        const data: any = {};
        Object.keys(this.Managers).forEach(k => {
            data[k] = this.Managers[k].getData();
        })
        return data;
    }

    getManager<T extends keyof typeof this.Managers>(key: T): typeof this.Managers[T] {
        return this.Managers[key];
    }

    getConfig() {
        return this.Config;
    }

    enterSceneRefresh() {
        this.getManager("Employee").syncData();
        this.getManager("Employee").updateEmployeePower();
    }

}