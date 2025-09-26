import GameDef from "../Config/GameDef";
import { BaseMgr } from "../Framework/Manager/BaseManager"
import Secure from "../Framework/Secure/Secure";
import DataHelper from "../Helper/DataHelper";
import EmployeeManager from "./EmployeeManager";
import GameDataManager from "./GameDataManager";
import MineManager from "./MineManager";
import PlayerManager from "./PlayerManager";

export enum StaticsKey {
    ACC_MONEY = 0, //累计金币
    ACC_COST_MONEY = 1,//累计消耗金币
    ACC_DIAMOND = 2,//累计钻石
    ACC_COST_DIAMOND = 3,//累计消耗钻石
    ACC_TROPHY = 4,//累计奖杯
    ACC_COST_TROPHY = 5,//累计消耗奖杯
    S_EMPLOYEE_GET = 6,//累计S级以上员工获取
    S_EMPLOYEE_BREAK = 7,//累计S级以上员工突破次数
    S_EMPLOYEE_UP_STAR = 8,//累计员工升星次数
    RUBBISH = 9,//扫垃圾次数
    THIEF = 10,//驱赶小偷次数
    EXPLORE = 11,//探险次数
    MINE_FLOOR = 12,//挖矿层数
}
const enumSize = 13;

export default class StatisticsManager extends BaseMgr {

    protected id: string = "statistics";
    protected localDataKey: string = GameDef.StatisticsData;

    private data: StaticsData;
    private static _instance: StatisticsManager;

    public static get s_instance(): StatisticsManager {
        if (!StatisticsManager._instance) {
            StatisticsManager._instance = new StatisticsManager();
        }
        return StatisticsManager._instance;
    }

    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        this.initData();
    }

    initData() {
        if (!this.data) {
            this.data = new StaticsData();
        }
        if (!this.data.message) {
            this.data.message = "";
        }
        for (let i = 0; i < enumSize; i++) {
            this.getStatics(i);
        }
    }

    getData() {
        return this.data;
    }

    saveData() {
        // DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }

    getInitStatics(key: StaticsKey) {
        switch (key) {
            case StaticsKey.ACC_MONEY:
                return PlayerManager.s_instance.getMoney();
            case StaticsKey.ACC_DIAMOND:
                return PlayerManager.s_instance.getDiamond();
            case StaticsKey.ACC_TROPHY:
                return PlayerManager.s_instance.getTrophy();
            case StaticsKey.S_EMPLOYEE_GET:
                {
                    let SEmployeeCount = 0;
                    EmployeeManager.s_instance.getEmployeeList().forEach(exp => {
                        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(exp.getId());
                        if (tbl.Quality >= 3) {
                            SEmployeeCount++;
                        }
                    })
                    return SEmployeeCount;
                }
            case StaticsKey.S_EMPLOYEE_BREAK:
                {
                    let SEmployeeBreak = 0;
                    EmployeeManager.s_instance.getEmployeeList().forEach(exp => {
                        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(exp.getId());
                        if (tbl.Quality >= 3) {
                            SEmployeeBreak += exp.breakLevel - 1;
                        }
                    })
                    return SEmployeeBreak;
                }
            case StaticsKey.S_EMPLOYEE_UP_STAR:
                {
                    let SEmployeeUpStar = 0;
                    EmployeeManager.s_instance.getEmployeeList().forEach(exp => {
                        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(exp.getId());
                        if (tbl.Quality >= 3) {
                            SEmployeeUpStar += exp.getStar();
                        }
                    })
                    return SEmployeeUpStar;
                }
            case StaticsKey.ACC_COST_MONEY:
            case StaticsKey.ACC_COST_DIAMOND:
            case StaticsKey.ACC_COST_TROPHY:
            case StaticsKey.RUBBISH:
            case StaticsKey.THIEF:
            case StaticsKey.EXPLORE:
                return 0;
            case StaticsKey.MINE_FLOOR:
                return MineManager.s_instance.getCurrentFloor();
        }
    }

    addStatics(key: StaticsKey, number: number) {
        if (key >= enumSize) {
            console.error("statics key not exist");
        }
        const s: number[] = JSON.parse(Secure.AESDecrypt(this.data.statics));
        if (!s[key]) {
            s[key] = this.getInitStatics(key);
        }
        s[key] += number;
        this.data.statics = Secure.AESEncryptOrigin(JSON.stringify(s));
        return s[key];
    }

    getStatics(key: StaticsKey) {
        if (key >= enumSize) {
            console.error("statics key not exist");
        }
        const s: number[] = JSON.parse(Secure.AESDecrypt(this.data.statics));
        if (!s[key]) {
            return this.addStatics(key, 0);
        }
        return s[key];
    }

    addSaveTime() {
        this.data.saveTimes += 1;
    }

    getSaveTime() {
        return this.data.saveTimes;
    }

    message() {

    }

    static release() {
        this._instance = null;
    };
}

class StaticsData {
    saveTimes: number;
    statics: string;
    message: string;
    constructor() {
        this.saveTimes = 0;
        this.statics = Secure.AESEncryptOrigin(JSON.stringify([]));
        this.message = "";
    }
}


