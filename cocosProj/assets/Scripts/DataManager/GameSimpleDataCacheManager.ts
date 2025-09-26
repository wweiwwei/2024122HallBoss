import GameDef from "../Config/GameDef";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import DataHelper from "../Helper/DataHelper";

//用来处理简易的数据结构,例如标志等
export default class GameSimpleDataCacheManager extends BaseMgr {
    protected id: string = "GameSimpleDataCacheManager";
    protected localDataKey = GameDef.GameSimpleDataCacheManager;
    private static _instance: GameSimpleDataCacheManager;
    public static get s_instance(): GameSimpleDataCacheManager {
        if (!GameSimpleDataCacheManager._instance) {
            GameSimpleDataCacheManager._instance = new GameSimpleDataCacheManager();
        }
        return GameSimpleDataCacheManager._instance;
    }
    private data: { storage: any };
    private static LoginCache: { [key: string]: any } = {};
    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        if (!this.data) {
            this.data = {
                storage: {}
            };
        }
        if (!this.data.storage) {
            this.data.storage = {}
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
    //app生命周期缓存
    getLoginCache() {
        return GameSimpleDataCacheManager.LoginCache
    }
    getLoginCacheValue(key: string) {
        return GameSimpleDataCacheManager.LoginCache[key]
    }
    setLoginCacheValue(key: string, val: any) {
        GameSimpleDataCacheManager.LoginCache[key] = val
    }
    //持久化的数据
    getStorage() {
        return this.data.storage
    }
    getStorageValue(key: string) {
        return this.data.storage[key]
    }
    setStorageValue(key: string, val: any) {
        this.data.storage[key] = val
    }
}
