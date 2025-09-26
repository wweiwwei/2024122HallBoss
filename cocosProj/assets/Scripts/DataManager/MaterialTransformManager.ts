import GameDef from "../Config/GameDef";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";
import DateTool from "../Utils/DateTool";
import GameDataManager from "./GameDataManager";

export default class MaterialTransformManager extends BaseMgr {
    protected id: string = "MaterialTransformManager";
    protected localDataKey = GameDef.MaterialTransformManager;
    private static _instance: MaterialTransformManager;
    public static get s_instance(): MaterialTransformManager {
        if (!MaterialTransformManager._instance) {
            MaterialTransformManager._instance = new MaterialTransformManager();
        }
        return MaterialTransformManager._instance;
    }
    private data: MaterialTransformData;
    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        if (!this.data) {
            this.data = new MaterialTransformData()
        }
    }
    static release() {
        this._instance = null;
    }
    getData() {
        return this.data;
    }
    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }
    reset() {
        this.data = new MaterialTransformData()
    }
    getTodayRemain(mType: MaterialTransformType) {
        if (DateTool.IsNextDay(this.data.transform.date, GameDataManager.s_instance.getDateNow())) {
            this.data.transform.date = GameDataManager.s_instance.getDateNow()
            this.data.transform.s_count = 0;
            this.data.transform.ss_count = 0;
        }
        return MaterialTransformMap[mType].dailyMax - this.data.transform[MaterialTransformMap[mType].name];
    }
    addTodayUsed(addCount: number, mType: MaterialTransformType) {
        if (DateTool.IsNextDay(this.data.transform.date, GameDataManager.s_instance.getDateNow())) {
            this.data.transform.date = GameDataManager.s_instance.getDateNow()
            this.data.transform.s_count = 0;
            this.data.transform.ss_count = 0;
        }
        this.data.transform[MaterialTransformMap[mType].name] += addCount;
    }
}
export enum MaterialTransformType {
    unKnow = 0,
    S = 1,
    SS = 2,
}
var MaterialTransformMap = {
    [MaterialTransformType.unKnow]: {
        dailyMax: 0,
        name: 'unKnow',
    },
    [MaterialTransformType.S]: {
        dailyMax: 100,
        name: 's_count',
    },
    [MaterialTransformType.SS]: {
        dailyMax: 60,
        name: 'ss_count',
    },
} as const;

class MaterialTransformData {
    constructor(
        public transform = {
            date: 0,
            unKnow: 0,
            s_count: 0,
            ss_count: 0
        },//员工碎片使用量
    ) {
    }
}
