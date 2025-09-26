import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import BattleObject from "../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../Helper/BattleCalculateHelper";
import DataHelper from "../Helper/DataHelper";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import { YearBeastTbl } from "../tblDataManager/YearBeastTbl";
import ArrayTool from "../Utils/ArrayTool";
import DateTool from "../Utils/DateTool";
import ProbabilityTool from "../Utils/ProbabilityTool";
import FormulaManager, { OrderType } from "./FormulaManager";
import GameDataManager from "./GameDataManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";

enum stateType {
    notStart = 0,
    enter = 1,
}

enum battleVal {
    val1 = 20000,
    val2 = 50000,
    val3 = 500,
}

export default class YearBeastManager extends BaseMgr {
    protected id: string = "YearBeastManager";
    protected localDataKey = GameDef.YearBeastManager;

    private static _instance: YearBeastManager;

    public static get s_instance(): YearBeastManager {
        if (!YearBeastManager._instance) {
            YearBeastManager._instance = new YearBeastManager();
        }
        return YearBeastManager._instance;
    }

    private data: YearBeastStruck;

    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);

        if (!this.data) {
            this.data = new YearBeastStruck();
        }

        //todo
        if (this.data.lv < 3) {
            this.resetYearBeastInfo();
        }
    }

    static release() {
        this._instance = null;
    }

    checkNextDay() {
        if (!this.data.dayTime) {
            this.data.dayTime = 0;
        }
        if (DateTool.IsNextDay(this.data.dayTime, GameDataManager.s_instance.getDateNow())) {
            this.resetYearBeastInfo();
        }
    }

    getData() {
        if (!this.data.lv || this.data.lv == 0) {
            this.data.lv = PlayerManager.s_instance.getLevel();
        }

        if (DateTool.IsNextDay(this.data.dayTime, GameDataManager.s_instance.getDateNow())) {
            this.resetYearBeastInfo();
        }
        return this.data;
    }

    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }

    getStateType() {
        return stateType
    }

    resetInfo() {
        this.data.taskId = 0;
        this.data.state = stateType.notStart;
        this.data.lv = PlayerManager.s_instance.getLevel();
        this.data.count = 3;
        this.data.dayTime = GameDataManager.s_instance.getDateNow();
        this.data.nextRefreshTime = 0;
        this.data.Need = [];
        this.data.TeamLists = [];
        this.data.teamBattle = [];
    }

    resetYearBeastInfo() {
        this.resetInfo();
        this.saveData();
        Dispatcher.dispatchEvent(EventName.updateYearBeast);
        GameDataManager.s_instance.saveToServer();
    }

    changeYearBeastState(countTime) {
        this.data.state = stateType.enter;
        this.data.dayTime = GameDataManager.s_instance.getPerformTime();
        this.data.nextRefreshTime = GameDataManager.s_instance.getPerformTime() + countTime;
        this.saveData();
        Dispatcher.dispatchEvent(EventName.updateYearBeast);
        GameDataManager.s_instance.saveToServer();
    }

    //战斗胜利和失败的接口
    updateYearBeast() {
        //记录挑战次数
        MissionManager.s_instance.updateMissionProgress(MissionType.YEAR_BEAST_COUNT, 0, 1);
        this.data.count -= 1;
        this.data.state = stateType.notStart;
        this.data.Need = [];
        this.saveData();
        Dispatcher.dispatchEvent(EventName.updateYearBeast);
        GameDataManager.s_instance.saveToServer();
    }

    //获取需要材料接口
    getYearBeastNeed() {
        return this.data.Need;
    }

    //对方队伍组合
    getCurYearBeastTeam() {
        if (!this.data.TeamLists || this.data.TeamLists.length == 0) {
            this.initYearBeastTeamList();
        }

        let times = 4 - this.data.count;
        if (this.data.count == 0) {
            times = 3;
        }

        if (this.data.TeamLists[times - 1].length == 0) {
            this.initYearBeastTeamList();
        }

        return this.data.TeamLists[times - 1]
    }

    getCurYearBeastNego() {
        const EnemyTeam: BattleObject[] = [];
        const yearBeastEnemy = YearBeastManager.s_instance.getCurYearBeastTeam();
        const baseTeam = PropertyManager.s_instance.get("PlayerBaseTeam");
        yearBeastEnemy.forEach((data, i) => {
            const exp = baseTeam[i];
            const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(data.employeeId);
            if (exp) {
                const obj = exp.getBattleObject();
                obj.resetLife(data.nego);
                obj.getInfo().quality = tbl.Quality;
                obj.getInfo().lv = 1;
                obj.getInfo().img = tbl.Img;
                obj.getInfo().name = tbl.Name;
                obj.getInfo().star = 0;
                EnemyTeam.push(obj);
            } else {
                const obj = BattleCalculateHelper.getBattleObjectByLife(tbl, data.nego);
                EnemyTeam.push(obj);
            }
        })
        let res = 0;
        EnemyTeam.forEach(obj => {
            res += BattleCalculateHelper.getBattlePoint(obj);
        })
        return res;
    }

    // 生成敌人队伍
    private generateEnemy(index: number) {
        const PlayerBaseTeam = PropertyManager.s_instance.get("PlayerBaseTeam");
        const data = GameDef.BattleEnemyGenerate.yearBeast[index];
        const getRandomRatio = () => data.min + Math.random() * (data.max - data.min);
        const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
        const getRandomId = () => ArrayTool.getRandomElement(EmployeeTbls).id;
        return PlayerBaseTeam.map(exp => {
            return {
                employeeId: getRandomId(),
                nego: Math.round(exp.getNegotiation() * getRandomRatio())
            }
        })
    }

    initYearBeastTeamList() {
        this.data.TeamLists = [];
        for (let i = 0; i < 3; i++) {
            this.data.TeamLists.push(this.generateEnemy(i));
        }
        this.data.teamBattle = this.data.TeamLists.map(datas => {
            let result = 0;
            datas.forEach(data => result += data.nego);
            return result;
        })
    }

    getCurYearBeastInfo() {
        if (!this.data.lv || this.data.lv == 0) {
            this.data.lv = PlayerManager.s_instance.getLevel();
        }
        const lv = this.data.lv;
        let times = 4 - this.data.count;
        if (this.data.count == 0) {
            times = 3;
        }
        const yearBeastTbls: YearBeastTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllYearBeastTbl());
        let tData: YearBeastTbl[] = [];

        let condition = yearBeastTbls[0].Level;
        for (let i = 0; i < yearBeastTbls.length; i++) {
            if (yearBeastTbls[i].Level == lv && yearBeastTbls[i].Times == times) {
                tData.push(yearBeastTbls[i]);
            }
            if (yearBeastTbls[i].Level < condition) {
                condition = yearBeastTbls[i].Level;
            }
        }

        let info = {
            length: tData.length,
            condition: condition,
            Data: null,
        }

        if (tData.length == 0) {
            return info;
        }

        let index = ProbabilityTool.getRandomInt(0, tData.length - 1);
        info.Data = tData[index];

        if (!this.data.TeamLists || this.data.TeamLists.length == 0) {
            this.initYearBeastTeamList();
        }

        const lvTbl = MissionManager.s_instance.getMissionLvTbl(PlayerManager.s_instance.getLevel());
        if (!this.data.Need || this.data.Need.length == 0) {
            const type = ProbabilityTool.getRandomInt(lvTbl.YearBeastFormula[0], lvTbl.YearBeastFormula[1]);
            for (let i = 0; i < type; i++) {
                let id = FormulaManager.s_instance.randomFormula(OrderType.YearBeast);
                let count = ProbabilityTool.getRandomInt(lvTbl.YearBeastCount[0], lvTbl.YearBeastCount[1]);
                const item = {
                    id: id,
                    count: count
                };
                this.data.Need.push(item);
            }
        }

        return info
    }
}

class YearBeastStruck {
    constructor(
        public taskId: number = 0,
        public state: number = stateType.notStart,
        public lv: number = PlayerManager.s_instance.getLevel(),
        public count: number = 3,
        public dayTime: number = GameDataManager.s_instance.getDateNow(),
        public nextRefreshTime: number = 0,
        public Need: any[] = [],
        public TeamLists: {
            employeeId: number;
            nego: number;
        }[][] = [],
        public teamBattle: number[] = [],
    ) { }
}