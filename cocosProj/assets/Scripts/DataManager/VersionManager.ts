import GameDef from "../Config/GameDef";
import { BaseMgr } from "../Framework/Manager/BaseManager"
import DataHelper from "../Helper/DataHelper";

export default class VersionManager extends BaseMgr {

    protected id: string = "version";
    protected localDataKey: string = GameDef.VersionData;

    private data: string;
    private static _instance: VersionManager;
    public static get s_instance(): VersionManager {
        if (!VersionManager._instance) {
            VersionManager._instance = new VersionManager();
        }
        return VersionManager._instance;
    }

    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    initData() {
        if (this.data !== GameDef.remoteVersion) {
            this.data = GameDef.remoteVersion;
        }
    }

    getData() {
        return this.data;
    }

    saveData() {
        // DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }

    static release() {
        this._instance = null;
    };
}
