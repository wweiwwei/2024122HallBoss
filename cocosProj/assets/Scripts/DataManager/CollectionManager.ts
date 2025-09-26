import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BuffHelper, { BuffType } from "../Helper/BuffHelper";
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import { CollectionBuffTbl } from "../tblDataManager/CollectionBuffTbl";
import { CollectionExpTbl } from "../tblDataManager/CollectionExpTbl";
import ArrayTool from "../Utils/ArrayTool";
import GameDataManager from "./GameDataManager";

export default class CollectionManager extends BaseMgr {
    private static _instance: CollectionManager;
    protected id = "Collection";
    protected localDataKey = GameDef.CollectionData

    public static get s_instance(): CollectionManager {
        if (!CollectionManager._instance) {
            CollectionManager._instance = new CollectionManager();
        }
        return CollectionManager._instance;
    }

    constructor() {
        super();
        this.collectionData = DataHelper.s_instance.getData(this.localDataKey, this.id);
        if (this.collectionData != null) {
            const keys = Object.keys(this.collectionData.collection);
            keys.forEach(key => {
                const data = this.collectionData.collection[key];
                if (data == null) return;
                if (!(data instanceof CollectionExp)) {
                    data['__proto__'] = CollectionExp.prototype;
                }
            })
        }
        this.initData();
    }
    static release() {
        this._instance = null;
    }
    private collectionData: CollectionData;
    private collectionBuffTbls: { [collectionId: number]: { [lv: number]: CollectionBuffTbl } } = {};

    private collectionBuffMap: { [buffType: number]: Set<number> } = {};

    initData() {
        if (!this.collectionData) {
            this.collectionData = new CollectionData();
        }
        const buffTbls: CollectionBuffTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCollectionBuffTbl());
        buffTbls.forEach(tbl => {
            // 构造Buff类型查询表
            for (let i = 1; i < 4; i++) {
                const buff: number[] = tbl["Buff" + i];
                if (buff.length > 2) {
                    if (!this.collectionBuffMap[buff[0]]) {
                        this.collectionBuffMap[buff[0]] = new Set();
                    }
                    this.collectionBuffMap[buff[0]].add(tbl.CollectionId);
                }
            }
            // 构造Buff等级查询表
            if (!this.collectionBuffTbls[tbl.CollectionId]) {
                this.collectionBuffTbls[tbl.CollectionId] = {};
            }
            this.collectionBuffTbls[tbl.CollectionId][tbl.Lv] = tbl;
        })
    }

    getData() {
        return this.collectionData;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.collectionData);
    }

    getCollectionBuff(type: BuffType, TargetId: number) {
        let finalbuff = 0;
        const relateCollection = this.collectionBuffMap[type];
        if (relateCollection) {
            relateCollection.forEach(collectionId => {
                const buffTbl = this.getCollectionBuffTbl(collectionId);
                if (buffTbl) {
                    for (let i = 1; i < 4; i++) {
                        const buff: number[] = buffTbl["Buff" + i];
                        if (buff[0] === type && buff[1] === TargetId) {
                            finalbuff += buff[2];
                        }
                    }
                }
            })
        }
        return finalbuff;
    }

    getCollectionBuffTbl(id: number) {
        const exp = this.getCollectionExp(id);
        return this.collectionBuffTbls[id][exp.lv];
    }

    getLevel1CollectionBuffTbl(id: number) {
        return this.collectionBuffTbls[id][1];
    }

    getCollectionData() {
        return this.collectionData;
    }

    addCollection(id: number, count: number) {
        const expData = this.getCollectionExp(id);
        expData.exp += count;
        Dispatcher.dispatchEvent(EventName.refCollection);
        this.saveData();
    }

    getCollectionExp(id: number) {
        if (!this.collectionData.collection[id]) {
            this.collectionData.collection[id] = new CollectionExp(id);
        }
        return this.collectionData.collection[id];
    }

    UpgradeCollection(id: number) {
        const expData = this.getCollectionExp(id);
        if (expData.upgrade()) {
            this.saveData();
            Dispatcher.dispatchEvent(EventName.refCollection);
        }
    }

    isShowRedDot() {
        return Object.keys(this.collectionData.collection).some(id => this.collectionData.collection[id].canUpgrade());
    }
}

export class CollectionData {
    public collection: { [id: number]: CollectionExp };
    constructor() {
        this.collection = {};
    }
}

export class CollectionExp {
    public id: number;
    public lv: number;
    public exp: number;
    constructor(id: number, lv = 0, exp = 0) {
        this.id = id;
        this.lv = lv;
        this.exp = exp;
    }

    isMaxLv() {
        const require = this.getUpgradeRequire();
        return require < 0;
    }

    getUpgradeRequire() {
        const lvKey = this.lv + 1;
        const tbl = GameDataManager.s_instance.getConfigPool().getCollectionTblById(this.id);
        const expMap = CollectionCaculateHelper.s_instance.getCollectionExpMap();
        const require = expMap[tbl.Quality][lvKey];
        if (require) return require;
        return -1;
    }

    canUpgrade() {
        const require = this.getUpgradeRequire();
        if (require < 0) {
            return false;
        }
        return this.exp >= require;
    }

    upgrade() {
        const require = this.getUpgradeRequire();
        if (require > 0) {
            if (this.exp >= require) {
                this.exp -= require;
                this.lv += 1;
                return true;
            } else {
                ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Collection1);
                return false;
            }
        } else {
            ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Collection2);
            return false;
        }
    }
}

export class CollectionCaculateHelper {
    private static _instance: CollectionCaculateHelper;

    public static get s_instance(): CollectionCaculateHelper {
        if (!CollectionCaculateHelper._instance) {
            CollectionCaculateHelper._instance = new CollectionCaculateHelper();
        }
        return CollectionCaculateHelper._instance;
    }

    collectionExpMap: { [quality: number]: { [lv: number]: number } } = {};
    collectionBuffTbls: { [collectionId: number]: { [lv: number]: CollectionBuffTbl } } = {};
    collectionBuffMap: { [buffType: number]: Set<number> } = {};
    constructor() {
        const expTbls: CollectionExpTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCollectionExpTbl());
        expTbls.forEach(tbl => {
            // 构造经验查询表
            if (!this.collectionExpMap[tbl.quality]) {
                this.collectionExpMap[tbl.quality] = {};
            }
            this.collectionExpMap[tbl.quality][tbl.Lv] = tbl.exp;
        })

        const buffTbls: CollectionBuffTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllCollectionBuffTbl());
        buffTbls.forEach(tbl => {
            // 构造Buff类型查询表
            for (let i = 1; i < 4; i++) {
                const buff: number[] = tbl["Buff" + i];
                if (buff.length > 2) {
                    if (!this.collectionBuffMap[buff[0]]) {
                        this.collectionBuffMap[buff[0]] = new Set();
                    }
                    this.collectionBuffMap[buff[0]].add(tbl.CollectionId);
                }
            }
            // 构造Buff等级查询表
            if (!this.collectionBuffTbls[tbl.CollectionId]) {
                this.collectionBuffTbls[tbl.CollectionId] = {};
            }
            this.collectionBuffTbls[tbl.CollectionId][tbl.Lv] = tbl;
        })
    }

    getCollectionExpMap() {
        return this.collectionExpMap;
    }
}
