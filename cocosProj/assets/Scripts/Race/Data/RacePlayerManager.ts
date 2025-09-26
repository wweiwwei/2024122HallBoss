import GameDef from "../../Config/GameDef";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import ToastHelper from "../../Helper/ToastHelper";
import RaceEventName from "../Event/RaceEventName";
import RaceEventNameHelper from "../Event/RaceEventNameHelper";
import BaseRaceManager from "./BaseRaceManager";

//数据过滤相关接口
type PickBy<Base, TargetType> = {
    [Key in keyof Base]: Base[Key] extends TargetType ? Key : never;
}[keyof Base];

export default class RacePlayerManager extends BaseRaceManager {

    private RacePlayerData: RacePlayerData;

    constructor(data) {
        super();
        this.RacePlayerData = data || new RacePlayerData();
    }

    getData() {
        return this.RacePlayerData;
    }

    initData() {

    }

    checkIsNextDay() {

    }

    saveData() {

    }

    get<T extends keyof typeof this.RacePlayerData>(key: T): typeof this.RacePlayerData[T] {
        this.checkIsNextDay();
        return this.RacePlayerData[key];
    }

    set<T extends keyof typeof this.RacePlayerData>(key: T, value: typeof this.RacePlayerData[T]) {
        this.RacePlayerData[key] = value;
        Dispatcher.dispatchEvent(RaceEventNameHelper.getRacePlayerEventName(key));
        this.saveData();
    }

    add(key: PickBy<typeof this.RacePlayerData, number>, increase: number) {
        let oldData = this.get(key);
        let newData: number = oldData + increase;
        this.set(key, <any>newData);
        if (key === "slot") {
            Dispatcher.dispatchEvent(RaceEventName.addSlot);
        }
    }

    sub(key: PickBy<typeof this.RacePlayerData, number>, cost: number, tip = true) {
        let oldData = this.get(key);
        if (oldData >= cost) {
            let newData: number = oldData - cost;
            this.set(key, <any>newData);
            return true;
        } else {
            if (key = "money") {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_2);
            }
            return false;
        }
    }

    isEnough(key: PickBy<typeof this.RacePlayerData, number>, cost: number) {
        let _data = this.get(key);
        return _data >= cost;
    }

}

export class RacePlayerData {

    public money: number;
    public slot: number;
    public point: number;

    constructor() {
        this.money = GameDef.RaceConfig.initCoin;
        this.slot = GameDef.RaceConfig.initSlot;
        this.point = 0;
    }

}