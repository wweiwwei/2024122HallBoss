import GameDef from "../Config/GameDef";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";


// 属性管理
export default class MiniGameManager extends BaseMgr {
    protected id: string = "MiniGame";
    protected localDataKey = GameDef.MiniGameData;
    private static _instance: MiniGameManager = null;
    private _data: MiniGameData;

    public static get s_instance(): MiniGameManager {
        if (!MiniGameManager._instance) {
            MiniGameManager._instance = new MiniGameManager();
        }
        return MiniGameManager._instance;
    }

    constructor() {
        super();
        this._data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    initData() {
        if (this._data == null) {
            this._data = new MiniGameData();
        } else {
            if (!this._data["collectAwardIsGet_by"]) {
                this._data["collectAwardIsGet_by"] = false;
            }
            if (!this._data["getOrder"]) {
                this._data["getOrder"] = [];
            }
        }
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this._data);
    }

    getData() {
        return this._data;
    }

    get<T extends keyof typeof this._data>(key: T): typeof this._data[T] {
        return this._data[key];
    }

    set<T extends keyof typeof this._data>(key: T, value: typeof this._data[T]) {
        this._data[key] = value;
        this.saveData();
    }
}

export class MiniGameData {
    constructor(
        public collectAwardIsGet: boolean = false,
        public miniGameIsNextDay: boolean = false,
        public miniGameQueryData: any = null,
        public collectAwardIsGet_by: boolean = false,
        public getOrder: any = [], // 订单（记录IOS）
    ) { }
}

