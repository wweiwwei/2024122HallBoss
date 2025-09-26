import { KnapsackModel } from "./KnapsackModel";
import { CardPoolModel } from "./CardPoolModel";
import { EmployeeModel } from "./EmployeeModel";
import { FacilityModel } from "./FacilityModel";
import { GuideModel } from "./GuideModel";
import { MissionModel } from "./MissionModel";
import { SettingModel } from "./SettingModel";
import { CollectionModel } from "./CollectionModel";
import { TreasureChestModel } from "./TreasureChestModel";
import { SkinModel } from "./SkinModel";
import { ChargeModel } from "./ChargeModel";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { CumulativeRechargeModel } from "./CumulativeRechargeModel";

export class DataModel {

    constructor() {
        // 为所有model注册事件
        Object.keys(this).forEach(k => {
            let map: Map<string, string[]> = Object.getPrototypeOf(this[k])._autoEventMap;
            if (map !== undefined) {
                map.forEach((value, key) => {
                    // console.log(value, key);
                    value.forEach(event => {
                        Dispatcher.addEventListener(event, this[k][key], this[k]);
                    })
                })
            }
        })
    }

    destory() {
        // 清除model事件监听
        Object.keys(this).forEach(k => {
            let map: Map<string, string[]> = Object.getPrototypeOf(this[k])._autoEventMap;
            if (map !== undefined) {
                map.forEach((value, key) => {
                    // console.log(value, key);
                    value.forEach(event => {
                        Dispatcher.removeEventListener(event, this[k][key], this[k]);
                    })
                })
            }
        })
    }

    facility = new FacilityModel()
    mission = new MissionModel()
    employee = new EmployeeModel()
    guide = new GuideModel()
    cardPool = new CardPoolModel()
    knapsack = new KnapsackModel()
    setting = new SettingModel()
    collection = new CollectionModel()
    treasureChest = new TreasureChestModel()
    skin = new SkinModel()
    charge = new ChargeModel()
    cumulativeRecharge = new CumulativeRechargeModel()
}



declare global {
    /** 游戏服务器通讯模块 */
    const GModel: DataModel;
}