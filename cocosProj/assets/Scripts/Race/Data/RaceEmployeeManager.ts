import GameDef from "../../Config/GameDef";
import EmployeeManager, { EmployeeAttr, EmployeeBreakType, EmployeeCalculateHelper, EmployeeExp, EmployeeProperty, EmployeeUpgradeType, EmployeeWorkingState } from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import HeroCollectionManager from "../../DataManager/HeroCollectionManager";
import TalentEffectManager from "../../DataManager/TalentEffectManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BattleObject, { BattleProperty } from "../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import { BattleObjectInfo } from "../../Helper/BattleNetWorkHelper";
import { BuffType } from "../../Helper/BuffHelper";
import { EmployeeCollectionTbl } from "../../tblDataManager/EmployeeCollectionTbl";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import ArrayTool from "../../Utils/ArrayTool";
import CalculateTool from "../../Utils/CalculateTool";
import RaceEventName from "../Event/RaceEventName";
import BaseRaceManager from "./BaseRaceManager";
import RaceBuffHelper from "./RaceBuffHelper";
import RaceData from "./RaceData";

export default class RaceEmployeeManager extends BaseRaceManager {

    private EmployeeData: RaceEmployeeData;

    private SpecialSkills: Set<number>;
    private EverExistBuff: { [type: number]: number } = {}

    constructor(data) {
        super();
        this.EmployeeData = data;
        if (this.EmployeeData != null) {
            const keys = Object.keys(this.EmployeeData.employee);
            keys.forEach((key) => {
                const data = this.EmployeeData.employee[key];
                if (data == null) return;
                if (!(data instanceof RaceEmployeeExp)) {
                    data['__proto__'] = RaceEmployeeExp.prototype;
                    data.dataFix();
                }
            })
        } else {
            this.EmployeeData = new RaceEmployeeData(EmployeeManager.s_instance.getEmployeeList());
        }
        this.initData();
    }

    getData() {
        return this.EmployeeData;
    }

    initData() {
        this.SpecialSkills = new Set();
        const EmployeeTbls: EmployeeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEmployeeTbl());
        EmployeeTbls.forEach(tbl => {
            if (tbl.SpecialSkill[0] > 0) {
                tbl.SpecialSkill.forEach(id => {
                    this.SpecialSkills.add(id);
                })
            }
        })
        this.refEverExistBuff();
    }

    saveData() {

    }

    isSpecialSkill(skillId: number) {
        return this.SpecialSkills.has(skillId);
    }

    //#region getData and daily fresh
    getEmployeeList() {
        const employeeList: RaceEmployeeExp[] = ArrayTool.ObjectToArray(this.EmployeeData.employee);
        return employeeList;
    }

    getEmployeeExpDataById(id: number) {
        return this.EmployeeData.employee[id];
    }

    updateEmployeePower() {
        const recoverBuff = RaceBuffHelper.getEmployeePowerRecoverBuff();
        this.getEmployeeList().forEach(data => data.refPower(recoverBuff));
        this.saveData();
    }

    subEmployeePower(uniqueId: number, cost: number) {
        const expData = this.getEmployeeExpDataById(uniqueId);
        if (expData.currentPower >= cost) {
            expData.currentPower -= cost;
            Dispatcher.dispatchEvent(RaceEventName.refEmployeePower);
            this.saveData();
            return true
        } else {
            return false;
        }
    }

    getTotalNego() {

    }

    //#endregion

    //#region sort

    getPrevEmployee(id: number) {
        const employeeList = this.getEmployeeList().map(e => e).sort((a, b) => b.getBattlePoint() - a.getBattlePoint());
        const index = employeeList.findIndex(data => data.getUniqueId() === id);
        if (index === 0) {
            return employeeList[employeeList.length - 1];
        } else {
            return employeeList[index - 1];
        }
    }

    getNextEmployee(id: number) {
        const employeeList = this.getEmployeeList().map(e => e).sort((a, b) => b.getBattlePoint() - a.getBattlePoint())
        const index = employeeList.findIndex(data => data.getUniqueId() === id);
        if (index === employeeList.length - 1) {
            return employeeList[0];
        } else {
            return employeeList[index + 1];
        }
    }

    //#endregion

    //#region Buff

    getEverExistBuff(type: BuffType) {
        return this.EverExistBuff[type] ? this.EverExistBuff[type] : 0;
    }

    refEverExistBuff() {
        const getBuff = (type: BuffType) => {
            const buffs: number[] = [];
            this.getEmployeeList().forEach(data => {
                buffs.push(this.getSkillBuff(type, data.getUniqueId(), 0));
            })
            return Math.max(...buffs);
        }
        this.EverExistBuff[BuffType.EMPLOYEE_POWER_RECOVER] = getBuff(BuffType.EMPLOYEE_POWER_RECOVER);
    }

    //#endregion

    /**
    * 辅助函数，获取技能Buff
    * 
    */
    getSkillBuff(Type: BuffType, employeeId: number, TargetId: number) {
        let finalBuff = 0;
        const expData = this.getEmployeeExpDataById(employeeId);
        if (!expData) return 0;
        expData.getSkills().forEach(skillId => {
            const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(skillId);
            if (skillTbl.BuffType[0] === Type && skillTbl.BuffType[1] === TargetId) {
                finalBuff += skillTbl.BuffType[2];
            }
        })
        return finalBuff;
    }

    syncData() {
        const OriEmployeeList = EmployeeManager.s_instance.getEmployeeList();
        OriEmployeeList.forEach(oriData => {
            const raceData = this.EmployeeData.employee[oriData.getUniqueId()];
            if (!raceData) {
                this.EmployeeData.employee[oriData.getUniqueId()] = new RaceEmployeeExp(oriData);
            } else {
                raceData.id = oriData.getId();
                raceData.offset = oriData.offset.map(e => e);
                raceData.grow = oriData.grow.map(e => e);
                raceData.level = oriData.level;
                raceData.breakLevel = oriData.breakLevel;
                raceData.skills = oriData.getSkills().map(e => e);
                raceData.starCount = oriData.getStar();
                raceData.godList = oriData.getGodList();
                raceData.surmount = oriData.getSurmount();
            }
        })
        const OriEmployeeMap = EmployeeManager.s_instance.getData().employee;
        const RaceEmployeeList = this.getEmployeeList();
        RaceEmployeeList.forEach(raceData => {
            if (!OriEmployeeMap[raceData.getUniqueId()]) {
                delete this.EmployeeData.employee[raceData.getUniqueId()];
            }
        })
    }

    getLockedEmployeeSet() {
        const FacilitySlot = RaceData.s_instance.getManager("Facility").getAllEmplyeeSlot();
        const EmployeeSet: Set<number> = new Set(ArrayTool.ObjectToArray(FacilitySlot));
        const guardList: number[] = [];
        RaceData.s_instance.getManager("Cave").getAllEmployeeInGuard().forEach((v, k) => guardList.push(k));
        guardList.forEach(uid => EmployeeSet.add(uid));
        return EmployeeSet;
    }

}

export class RaceEmployeeData {

    public employee: { [UniqueId: number]: RaceEmployeeExp };

    constructor(exps: EmployeeExp[]) {
        this.employee = {};
        exps.forEach(e => {
            this.employee[e.getUniqueId()] = new RaceEmployeeExp(e);
        })
    }
}
//s,ss员工满等级，满品质，满星级之后开启突破功能。员工解锁等级上限，增加buff，开启突破属性升级
class Surmount {
    constructor(
        public Attack = 0,//攻击
        public Max_Life = 0,//生命
        public Crit = 0,//暴击
        public Crit_Damage = 0,//暴伤
        public Crit_Immune = 0,//韧性
        public Agility = 0,//闪避
        public Hit = 0,//命中
        public surmountLevel = 0,//突破上限也需要玩家点击确认，在此记录
    ) { }
}
export class RaceEmployeeExp {
    private uniqueId: number;
    public id: number;
    public offset: number[];
    public grow: number[];
    public level: number = 0;
    public breakLevel: number = 1;
    public currentPower: number = 0;
    public skills: number[] = [];
    private resetBase: number = 10;
    private lastPowerRefreshTime: number = 0;
    public starCount: number = 0;
    public surmount: Surmount = new Surmount();
    public godList: number[][] = [];

    constructor(expData: EmployeeExp) {
        this.uniqueId = expData.getUniqueId();
        this.id = expData.getId();
        this.offset = expData.offset.map(e => e);
        this.grow = expData.grow.map(e => e);
        this.level = expData.level;
        this.breakLevel = expData.breakLevel;
        this.currentPower = 0;
        this.skills = expData.getSkills().map(e => e);
        this.lastPowerRefreshTime = 0;
        this.starCount = expData.getStar();
        this.surmount = expData.getSurmount();
    }

    dataFix() {
        if (!this.lastPowerRefreshTime) {
            this.lastPowerRefreshTime = 0;
        }
        if (this.currentPower === null || this.currentPower === undefined) {
            this.currentPower = 0;
            this.addPower(1000);
        }
        if (this.currentPower < 0) {
            this.currentPower = 0;
        }
        if (!this.surmount) {
            this.surmount = new Surmount();
        }
    }

    getQuality() {
        return GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id).Quality;
    }

    getSurmountEffect(): Map<BattleProperty, number> {
        let surmountTbls = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllSurmountTbl());
        const map = new Map<BattleProperty, number>();
        Object.keys(this.surmount).filter(key => key !== 'surmountLevel').forEach(key => {
            let lv: number = this.surmount[key]
            if (lv > 0) {
                let surmountTbl = surmountTbls.filter(tbl => tbl.EmployeeQuality === this.getQuality() && lv === tbl.Lv)[0]
                if (surmountTbl) {
                    switch (key) {
                        case 'Attack':
                            map.set(BattleProperty.Attack, surmountTbl[key]);
                            break;
                        case 'Max_Life':
                            map.set(BattleProperty.Max_Life, surmountTbl[key]);
                            break;
                        case 'Crit':
                            map.set(BattleProperty.Crit, surmountTbl[key]);
                            break;
                        case 'Crit_Immune':
                            map.set(BattleProperty.Crit_Immune, surmountTbl[key]);
                            break;
                        case 'Crit_Damage':
                            map.set(BattleProperty.Crit_Damage, surmountTbl[key]);
                            break;
                        case "Crit_Resistance":
                            map.set(BattleProperty.Crit_Resistance, surmountTbl[key]);
                        case 'Agility':
                            map.set(BattleProperty.Agility, surmountTbl[key]);
                            break;
                        case 'Hit':
                            map.set(BattleProperty.Hit, surmountTbl[key]);
                            break;
                    }

                }
            }
        })
        return map;
    }

    getStar() {
        // todo
        return 0;
    }

    getUniqueId() {
        return this.uniqueId;
    }

    getId() {
        return this.id;
    }

    private setPerfect() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        this.offset = tbl.PropertyOffset.map(o => o);
        this.grow = tbl.PropertyGrowMax.map(o => o / 100);
    }

    private getBaseAttrByLv(lv: number, breakLevel: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(tbl.Quality);
        const growScale = fragTbl.grow[breakLevel === 0 ? 0 : breakLevel - 1] / 10000;
        const base = new EmployeeProperty(
            Math.round(tbl.BaseProperty[0] + this.offset[0] + lv * this.grow[0] * growScale),
            Math.round(tbl.BaseProperty[1] + this.offset[1] + lv * this.grow[1] * growScale),
            Math.round(tbl.BaseProperty[2] + this.offset[2] + lv * this.grow[2] * growScale),
            Math.round(tbl.BaseProperty[3] + this.offset[3] + lv * this.grow[3] * growScale)
        )
        return base;
    }

    private getSkillAttr() {
        let totalBuff = new EmployeeProperty(0, 0, 0, 0);
        this.getSkills().forEach(skillId => {
            const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(skillId);
            if (tbl.BuffType[0] === 0) {
                const skillBuff = new EmployeeProperty(0, 0, 0, 0);
                switch (tbl.BuffType[1]) {
                    case 1:
                        skillBuff.power += tbl.BuffType[2];
                        break;
                    case 2:
                        skillBuff.strength += tbl.BuffType[2];
                        break;
                    case 3:
                        skillBuff.wit += tbl.BuffType[2];
                        break;
                    case 4:
                        skillBuff.speed += tbl.BuffType[2];
                        break;
                }
                totalBuff = totalBuff.add(skillBuff);
            }
        })
        return totalBuff;
    }

    private getMaxLv() {
        const LvLimit = GConfig.employee.levelLimit;
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        return LvLimit[tbl.Quality > 3 ? 3 : tbl.Quality] - 1;
    }

    isMaxLv() {
        return this.level >= this.getMaxLv();
    }

    //玩家超越到一定程度后解锁升星，并提升等级上限及其他等等
    isEmployeeSurmount() {
        return this.surmount.surmountLevel >= 10
    }

    private getAttrByLv(lv: number, breakLevel: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(tbl.Quality);
        const maxBreak = this.isEmployeeSurmount() ? fragTbl.lv.length : Math.min(6, fragTbl.lv.length);
        const base = this.getBaseAttrByLv(lv, breakLevel);
        const buff = this.getSkillAttr();
        const finalBase = this.getBaseAttrByLv(this.getMaxLv(), maxBreak);
        return new EmployeeAttr(this.id, base, buff, finalBase, this.getSkills());
    }

    getAttr() {
        return this.getAttrByLv(this.level, this.breakLevel);
    }

    getLastBreakAttr() {
        return this.getAttrByLv(this.level, this.breakLevel > 0 ? this.breakLevel - 1 : 0);
    }

    getLastLvAttr() {
        return this.getAttrByLv(this.level > 0 ? this.level - 1 : 0, this.breakLevel);
    }

    getAttrQuality() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const getQualityPercent = (i: number) => {
            const minGrow = tbl.PropertyGrowMin[i];
            const maxGrow = tbl.PropertyGrowMax[i];
            if (maxGrow - minGrow > 0) {
                return (this.grow[i] * 100 - minGrow) / (maxGrow - minGrow);
            } else {
                return 1;
            }
        }
        const strengthP = getQualityPercent(1);
        const witP = getQualityPercent(2);
        const speedP = getQualityPercent(3);
        const percent = strengthP + witP + speedP;
        let quality = Math.floor(percent / 0.75) > 3 ? 3 : Math.floor(percent / 0.75);
        if (quality === 3) {
            if (strengthP < 0.75 || witP < 0.75 || speedP < 0.75 || percent < 2.55) {
                quality = 2;
            }
        }
        return quality;
    }

    getPrefix() {
        const maxRes = ArrayTool.getMaxElementIndex(this.grow);
        const type = maxRes.maxIndex + 1;
        const prefixList = EmployeeCalculateHelper.s_instance.getPrefixTblMap()[type];
        let prefix: string;
        prefixList.some(tbl => {
            if (maxRes.maxElement >= tbl.qualityRequire) {
                prefix = tbl.prefix;
                return false;
            } else {
                return true;
            }
        })
        return prefix;
    }

    getPower() {
        const maxPower = this.getAttr().finalProperty.power;
        const currentPower = this.currentPower;
        return { currentPower: currentPower, maxPower: maxPower };
    }

    getExpRequire() {
        if (this.isMaxLv()) return -1;
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const scaler = GConfig.employee.expByQualityRatio;
        const expTbls = EmployeeCalculateHelper.s_instance.getExpTbls();
        const expRequire = Math.floor(expTbls[this.level].expRequire * scaler[tbl.Quality > 3 ? 3 : tbl.Quality] / 10000);
        return expRequire;
    }

    isCanUpgrade() {
        const expRequire = this.getExpRequire();
        if (expRequire === -1) return false;
        const expStock = RaceData.s_instance.getManager("Knapsack").getGoodsById(GameDef.expStoneId);
        if (expStock >= expRequire) return true;
        return false;
    }

    Upgrade() {
        if (this.isCanUpgrade()) {
            RaceData.s_instance.getManager("Knapsack").subGoods(GameDef.expStoneId, this.getExpRequire());
            this.level += 1;
            return true;
        } else {
            return false;
        }
    }

    getBreakType() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(tbl.Quality);
        if (this.breakLevel >= fragTbl.lv.length) return EmployeeBreakType.MaxBreak;
        // const lvRequire = fragTbl.lv[this.breakLevel];
        // if(this.level<lvRequire-1)return EmployeeBreakType.LevelNotEnough;
        const fragRequire = fragTbl.require[this.breakLevel];
        const bookCount = RaceData.s_instance.getManager("Knapsack").getGoodsById(GameDef.bookId);
        if (bookCount < fragRequire) return EmployeeBreakType.FragNotEnough;
        return EmployeeBreakType.CanBreak;
    }

    getUpgradeType() {
        if (this.isMaxLv()) return EmployeeUpgradeType.MaxLv;
        return EmployeeUpgradeType.Upgrade;
    }

    getSkills() {
        return this.skills;
    }

    getSkillUnlockThisBreakLevel() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        let result = 0;
        tbl.SkillGet.forEach((breakRequire, index) => {
            if (this.breakLevel - 1 === breakRequire) {
                result = this.getSkills()[this.getSkills().length - 1];
            }
        })
        return result;
    }

    getQualityPercent() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const strength = CalculateTool.divide(this.grow[1] * 100 - tbl.PropertyGrowMin[1], tbl.PropertyGrowMax[1] - tbl.PropertyGrowMin[1]);
        const wit = CalculateTool.divide(this.grow[2] * 100 - tbl.PropertyGrowMin[2], tbl.PropertyGrowMax[2] - tbl.PropertyGrowMin[2]);
        const speed = CalculateTool.divide(this.grow[3] * 100 - tbl.PropertyGrowMin[3], tbl.PropertyGrowMax[3] - tbl.PropertyGrowMin[3]);
        return {
            strength: Math.floor(strength * 100),
            wit: Math.floor(wit * 100),
            speed: Math.floor(speed * 100)
        }
    }

    addPower(recover: number) {
        const maxPower = this.getAttr().finalProperty.power;
        if (this.currentPower + recover > maxPower) {
            this.currentPower = maxPower;
        } else {
            this.currentPower += recover;
        }
    }

    refPower(buff: number) {
        const recoverInterval = GameDef.EmployeeConst.PowerRecoverInterval;
        const recoverTimes = Math.floor((GameDataManager.s_instance.getDateNow() - this.lastPowerRefreshTime) / recoverInterval);
        const recover = Math.floor(buff * recoverTimes);
        this.lastPowerRefreshTime += recoverTimes * recoverInterval;
        this.addPower(recover);
    }

    getAssembleRequire() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(tbl.Quality);
        return fragTbl.require[0];
    }

    getSkillUnlockLevel() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const fragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(tbl.Quality);
        const result: number[] = [];
        if (tbl.SpecialSkill[0] > 0) {
            result.push(1);
        }
        tbl.SkillGet.forEach(b => result.push(b));
        return result;
    }

    getCurrentBreakLvLimit() {
        return this.getMaxLv() + 1;
    }

    setProPerty(offset, grow) {
        if (offset && grow) {
            this.offset = offset;
            this.grow = grow;
        }
    }

    getNegotiation() {
        const attr = this.getAttr();
        let skillNego = 0;
        this.getSkills().forEach(id => {
            const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(id);
            skillNego += tbl.Negotiation;
        })
        const attrNego = attr.finalProperty.wit * 150 + attr.finalProperty.speed * 150;
        skillNego = skillNego * 3;
        const tbl = this.getEmployeeTbl();
        let starNego = 0;
        if (this.starCount > 0) {
            const starTbl = EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(tbl.Quality, this.starCount);
            starNego = starTbl.Negotiation;
        }
        return (attrNego + skillNego + starNego) * (GameDef.Debug.whosyourdaddy ? 100 : 1);
    }

    getBattlePoint() {
        return BattleCalculateHelper.getBattlePoint(this.getBattleObject());
    }

    getLeaveReward() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        const FragTbl = EmployeeCalculateHelper.s_instance.getFragConfigByQuality(tbl.Quality);

        const scaler = GConfig.employee.expByQualityRatio;
        const expTbls = EmployeeCalculateHelper.s_instance.getExpTbls();
        let stone = 0;
        for (let i = 0; i < this.level; i++) {
            stone += Math.floor(expTbls[i].expRequire * scaler[tbl.Quality > 3 ? 3 : tbl.Quality] / 10000);
        }
        let book = FragTbl.FragReturn;
        if (this.breakLevel <= 1) {

        } else {
            for (let i = 1; i < this.breakLevel; i++) {
                book += FragTbl.require[i];
            }
        }
        return {
            expstone: stone,
            book: book
        }
    }

    getWorkingState() {
        const allWorking = RaceData.s_instance.getManager("Facility").getAllEmplyeeSlot();
        const WorkingEmployeeSet: Set<number> = new Set();
        const keys = Object.keys(allWorking);
        keys.forEach(key => {
            WorkingEmployeeSet.add(allWorking[key]);
        })
        const ExploringEmployee = [];
        const SalesStationEmployee = [];
        if (WorkingEmployeeSet.has(this.uniqueId)) {
            let fid: number = Number(Object.keys(allWorking).filter(id => allWorking[id] === this.getUniqueId())[0]);
            const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(fid);
            return tbl.Type === 2 ? EmployeeWorkingState.Relaxing : EmployeeWorkingState.Working;
        } else if (ExploringEmployee.indexOf(this.uniqueId) > -1) {
            return EmployeeWorkingState.Exploring;
        } else if (SalesStationEmployee.indexOf(this.uniqueId) > -1) {
            return EmployeeWorkingState.SalesStationWorking;
        } else {
            return EmployeeWorkingState.Free;
        }
    }

    isFireble() {
        return this.getEmployeeTbl().Unique === 0 && this.getWorkingState() === EmployeeWorkingState.Free
    }

    getEmployeeTbl() {
        return GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
    }

    getExploreWeight() {
        const attr = this.getAttr();
        const propertyPoint = attr.finalProperty.strength * 1 + attr.finalProperty.wit * 0.8 + attr.finalProperty.speed * 1;
        let skillPoint = 0;
        this.skills.forEach(s => {
            const tbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(s);
            skillPoint += tbl.Explore;
        })
        return propertyPoint + skillPoint;
    }

    getMaxSkillCount() {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(this.id);
        return tbl.SkillGet.length + (tbl.SpecialSkill[this.getStar()] > 0 ? 1 : 0);
    }

    isOpenSurmount() {
        if (this.level >= 49 && this.getQuality() >= 3 && this.starCount >= 5 && this.breakLevel >= 6) {
            return true
        }
        return false;
    }

    getBattleObject() {
        const attr = this.getAttr();
        let baseAttack = attr.finalProperty.strength * GameDef.EmployeeConst.strengthAttack;
        let baseCrit = attr.finalProperty.wit * GameDef.EmployeeConst.witCrit;
        let baseAgility = attr.finalProperty.speed * GameDef.EmployeeConst.speedAgility;
        let baseHit = 10000;
        let baseDefend = 0;
        let baseEnforce = 0;
        const tbl = this.getEmployeeTbl();
        if (this.starCount > 0) {
            const starTbl = EmployeeCalculateHelper.s_instance.getStarBattleTblByQualityAndStar(tbl.Quality, this.starCount);
            baseCrit += starTbl.Crit;
            baseAgility += starTbl.Agility;
            baseHit += starTbl.Hit;
            baseDefend += starTbl.Defend;
            baseEnforce += starTbl.damage_enforce
        }
        const skillsWithBattle = this.getSkills().filter(skill => {
            const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(skill);
            return skillTbl.BuffType[0] > 100;
        })
        const battleSkills: number[] = [];
        skillsWithBattle.forEach(s => {
            const skillTbl = GameDataManager.s_instance.getConfigPool().getSkillsTblById(s);
            skillTbl.BuffType.forEach(bs => battleSkills.push(bs));
        })
        const pMap = new Map<BattleProperty, number>();
        pMap.set(BattleProperty.Max_Life, this.getNegotiation());
        pMap.set(BattleProperty.Attack, baseAttack);
        pMap.set(BattleProperty.Hit, baseHit);
        pMap.set(BattleProperty.Agility, baseAgility);
        pMap.set(BattleProperty.Crit, baseCrit);
        pMap.set(BattleProperty.Crit_Immune, 0);
        pMap.set(BattleProperty.Crit_Damage, 15000);
        pMap.set(BattleProperty.Crit_Resistance, 0);
        pMap.set(BattleProperty.Damage_Enforce, baseEnforce);
        pMap.set(BattleProperty.Defend, baseDefend);
        const addMap = new Map<BattleProperty, number>();
        this.godList.forEach(data => {
            const id = data[0];
            const lv = data[1];
            if (id > 0) {
                const godTbl = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(id);
                const value = godTbl.BuffValue[lv - 1];
                if (!addMap.get(godTbl.BuffType)) {
                    addMap.set(godTbl.BuffType, 0);
                }
                if (godTbl.BuffType >= 1003 || godTbl.ValueType === 0) {
                    addMap.set(godTbl.BuffType, addMap.get(godTbl.BuffType) + value);
                } else {
                    const oriValue = pMap.get(godTbl.BuffType);
                    const addValue = Math.round(oriValue * value / 10000);
                    addMap.set(godTbl.BuffType, addMap.get(godTbl.BuffType) + addValue);
                }
            }
        })
        // 突破加成
        if (this.isOpenSurmount()) {
            const SurmountAddMap = this.getSurmountEffect()
            SurmountAddMap.forEach((v, k) => {
                pMap.set(k, v + pMap.get(k));
            })
        }

        addMap.forEach((v, k) => {
            pMap.set(k, v + pMap.get(k));
        })

        const talentAddMap = TalentEffectManager.s_instance.newGetTalentEffect();
        talentAddMap.forEach((v, k) => {
            if (k == BattleProperty.AttackPercentage || k == BattleProperty.Max_LifePercentage) {
            }
            else {
                pMap.set(k, v + pMap.get(k));
            }
        });

        const ecMap = HeroCollectionManager.s_instance.getBuffMap()
        ecMap.forEach((v, k) => {
            if (k == BattleProperty.AttackPercentage || k == BattleProperty.Max_LifePercentage) {
            }
            else {
                pMap.set(k, v + pMap.get(k));
            }
        });

        //攻击生命百分比数值后面计算
        const attackPercent = (talentAddMap.get(BattleProperty.AttackPercentage) || 0) + (ecMap.get(BattleProperty.AttackPercentage) || 0)
        if (attackPercent > 0) {
            let oriValue = pMap.get(BattleProperty.Attack)
            let addValue = Math.round((oriValue * attackPercent) / 10000)
            pMap.set(BattleProperty.Attack, pMap.get(BattleProperty.Attack) + addValue)
        }
        const lifePercent = (talentAddMap.get(BattleProperty.Max_LifePercentage) || 0) + (ecMap.get(BattleProperty.Max_LifePercentage) || 0)
        if (lifePercent > 0) {
            let oriValue = pMap.get(BattleProperty.Max_Life)
            let addValue = Math.round((oriValue * lifePercent) / 10000)
            pMap.set(BattleProperty.Max_Life, pMap.get(BattleProperty.Max_Life) + addValue)
        }


        const info = new BattleObjectInfo(tbl.Quality, this.level + 1, tbl.Img, tbl.Name, this.starCount,
            pMap.get(BattleProperty.Max_Life),
            pMap.get(BattleProperty.Attack),
            pMap.get(BattleProperty.Hit),
            pMap.get(BattleProperty.Agility),
            pMap.get(BattleProperty.Crit),
            pMap.get(BattleProperty.Crit_Immune),
            pMap.get(BattleProperty.Crit_Damage),
            pMap.get(BattleProperty.Crit_Resistance),
            pMap.get(BattleProperty.Damage_Enforce),
            pMap.get(BattleProperty.Defend),
            battleSkills
        )
        info.setAttr(
            attr.finalProperty.strength,
            attr.finalProperty.wit,
            attr.finalProperty.speed
        );
        const obj = new BattleObject(info);
        return obj;
    }

}
