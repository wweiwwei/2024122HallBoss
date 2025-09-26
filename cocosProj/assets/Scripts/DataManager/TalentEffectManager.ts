import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Item } from "../Entity/Item";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseMgr } from "../Framework/Manager/BaseManager";
import { BattleProperty } from "../Helper/Battle/BattleObject";
import DataHelper from "../Helper/DataHelper";
import ToastHelper from "../Helper/ToastHelper";
import WindowHelper from "../Helper/WindowHelper";
import { MissionLvTbl } from "../tblDataManager/MissionLvTbl";
import { NewTalentEffectTbl } from "../tblDataManager/NewTalentEffectTbl";
import { TalentEffectTbl } from "../tblDataManager/TalentEffectTbl";
import ArrayTool from "../Utils/ArrayTool";
import EmployeeManager from "./EmployeeManager";
import GameDataManager from "./GameDataManager";
import KnapsackManager from "./KnapsackManager";
import MissionManager, { MissionType } from "./MissionManager";
import PlayerManager from "./PlayerManager";

export default class TalentEffectManager extends BaseMgr {
    protected id: string = "TalentEffectManager";
    protected localDataKey = GameDef.TalentEffectManager;

    private static _instance: TalentEffectManager;
    public static get s_instance(): TalentEffectManager {
        if (!TalentEffectManager._instance) {
            TalentEffectManager._instance = new TalentEffectManager();
        }
        return TalentEffectManager._instance;
    }
    private data: TalentData;
    private lvAwardPointConf: { [lv: number]: number } = {};
    private TalentTreeMap: Map<number, NewTalentEffectTbl[]>;
    public static readonly AwardPointPerFinishedMission = 2;
    constructor() {
        super();
        this.data = DataHelper.s_instance.getData(this.localDataKey, this.id);
        if (!this.data) {
            this.data = new TalentData()
        }
        Object.keys(TalentEffectHelper.s_instance.Talent).forEach(talentName => {
            if (this.data.talents[talentName] === undefined) {
                this.data.talents[talentName] = 0;
            }
        })
        this.initLvAwardPointConf();
        // 监听升级和科技完成时，发放奖励
        Dispatcher.addEventListener(EventName.checkUnlockUI, this.obtainMissionTicket, this);
        // 适配老玩家，在每日登陆时额外检测一次奖励
        Dispatcher.addEventListener(EventName.DailyLogin, this.obtainMissionTicket, this);
        this.initData();
    }

    static release() {
        this._instance = null;
    }

    initData() {
        if (this.data.isReturn == null)
            this.data.isReturn = false
        if (this.data.talent == null) {
            this.data.talent = {}
        }
        this.talentDataRecovery()

        // if (this.data.testIsReturn == null) {
        //     this.data.talent = {}
        // }

        const TalentTbls: NewTalentEffectTbl[] = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllNewTalentEffectTbl()
        );

        this.TalentTreeMap = new Map();
        TalentTbls.forEach((tbl) => {
            const col = tbl.Grid[0];
            if (!this.TalentTreeMap.get(col)) {
                this.TalentTreeMap.set(col, []);
            }
            this.TalentTreeMap.get(col).push(tbl);
        });

    }
    getData() {
        return this.data;
    }
    saveData() {
        DataHelper.s_instance.saveData(this.localDataKey, this.data);
    }
    public checkSystemOpen(): boolean {
        const systbl = GameDataManager.s_instance.getConfigPool().getSystemUnlockTblById(GameDef.SystemUnlockId.TalentEffect);
        return MissionManager.s_instance.isMissionComplete(systbl.MissionId[0])
    }
    public upgradeTalent(talentName: string): boolean {
        if (this.canTalentUpgrade(talentName) && this.data.talents[talentName] !== undefined) {
            let nextLv: TalentEffectTbl = TalentEffectHelper.s_instance.getTblByTalentNameAndLv(talentName, this.data.talents[talentName] + 1)
            PlayerManager.s_instance.subMoney(nextLv.CoinCost);
            KnapsackManager.s_instance.subGoods(GameDef.skillTicketId, nextLv.buffCost);
            this.data.talents[talentName] += 1;
            Dispatcher.dispatchEvent(EventName.refTalentEffect);
            MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_LIFE_TECH, 0, 1);
            MissionManager.s_instance.updateMissionProgress(MissionType.UPGRADE_ATTACK_TECH, 0, 1);
            this.saveData();
            return true;
        }
        return false;
    }
    public getLvByTalentName(talentName: string) {
        return this.data.talents[talentName];
        // return this.data.talent
    }
    public getTalentNames(): string[] {
        return Object.keys(this.data.talents);
    }
    public canAnyTalentUpgrade(): boolean {
        if (!this.checkSystemOpen()) return false;

        for (let talentName of Object.keys(this.data.talents)) {
            if (this.canTalentUpgrade(talentName)) {
                return true;
            }
        }
        return false;
    }
    public canTalentUpgrade(talentName: string): boolean {
        if (this.data.talents[talentName] === undefined) return false;
        if (!TalentEffectHelper.s_instance.isExistTalent(talentName)) return false;
        if (!this.checkSystemOpen()) return false;

        let nextLv: TalentEffectTbl = TalentEffectHelper.s_instance.getTblByTalentNameAndLv(talentName, this.data.talents[talentName] + 1)
        let remainMoney = PlayerManager.s_instance.getMoney();

        if (nextLv && this.getRemainTalentPoint() >= nextLv.buffCost && remainMoney >= nextLv.CoinCost) {
            return true;
        }
        return false;
    }
    initLvAwardPointConf() {
        let tbs: MissionLvTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllMissionLvTbl())
        tbs.forEach((val, idx) => {
            this.lvAwardPointConf[idx] = val.SkillPoint
        })
    }
    public getLvAwardPoint(lv: number): number {
        return this.lvAwardPointConf[lv] || 0;
    }
    public getRemainTalentPoint(): number {
        // let summaryTalentPoint = this.getSummaryPoint()
        // let usedTalentPoint = this.getUsedTalentPoint()
        // return summaryTalentPoint - usedTalentPoint;
        return KnapsackManager.s_instance.getGoodsById(GameDef.skillTicketId);
    }

    // 升级和升科技发放奖励
    private obtainMissionTicket() {
        const needObtain = this.getSummaryPoint() - this.data.missionObtained;
        if (needObtain > 0) {
            if (MissionManager.s_instance.isMissionComplete(190004)) {
                ToastHelper.showGoodsReward(GameDef.skillTicketId, needObtain);
            }
            KnapsackManager.s_instance.addGoods(GameDef.skillTicketId, needObtain);
            this.data.missionObtained += needObtain;
        }
    }

    private getSummaryPoint(): number {
        let lvPoint = 0;
        let missionPoint = 0;
        let lv = PlayerManager.s_instance.getLevel();
        Object.keys(this.lvAwardPointConf).forEach(key => {
            if (Number(key) <= lv) {
                lvPoint += this.lvAwardPointConf[key];
            }
        })
        let completedCount = MissionManager.s_instance.completedMissionCount();
        missionPoint = completedCount * TalentEffectManager.AwardPointPerFinishedMission;
        return lvPoint + missionPoint;
    }
    // public getUsedTalentPoint(): number {
    //     let usedPoint = 0;
    //     Object.keys(this.data.talents).forEach(talentName => {
    //         let lv = this.getLvByTalentName(talentName);
    //         let curTalentCostAccu = TalentEffectHelper.s_instance.getTalentCostAccumulative(talentName, lv);
    //         usedPoint += curTalentCostAccu;
    //     })
    //     return usedPoint;
    // }
    public getTalentEffect(): Map<BattleProperty, number> {
        const map = new Map<BattleProperty, number>();
        if (!this.checkSystemOpen()) {
            return map
        };
        Object.keys(this.data.talents).forEach(talentName => {
            const tbl = TalentEffectHelper.s_instance.getTblByTalentNameAndLv(talentName, this.data.talents[talentName]);
            map.set(tbl.bufftype, tbl.buffVal);
        })

        Object.keys(this.data.talents).forEach(talentName => {

        })
        return map;
    }
    public getTblByTalentNameAndLv(talentName: string, lv: number) {
        return TalentEffectHelper.s_instance.getTblByTalentNameAndLv(talentName, lv);
    }

    public newGetTalentEffect(): Map<BattleProperty, number> {
        const map = new Map<BattleProperty, number>();
        if (!this.checkSystemOpen()) {
            return map
        };
        Object.values(this.data.talent).forEach((data) => {
            if (data.isUpdate) {
                const tbl = this.newGetTblByTalentNameAndLv(data.id);
                // if (tbl.bufftype == 1001 || tbl.bufftype == 1002)
                //     map.set(tbl.bufftype, tbl.buffVal);
                // else 
                if (tbl.bufftype < 2000) {
                    map.set(tbl.bufftype, tbl.buffVal);
                }
            }
        })

        // Object.keys(this.data.talents).forEach(talentName => {

        // })
        return map;
    }
    public newGetTblByTalentNameAndLv(id: number) {
        const tbl: NewTalentEffectTbl = GameDataManager.s_instance.getConfigPool().getNewTalentEffectTblById(id);
        return tbl;
    }


    //返还旧升级资源
    returnPastUpgradeResources() {
        // this.data.talents["attack"] = 2
        // this.data.talents["life"] = 2
        if (this.data.isReturn) {
            return
        }
        let buffCost: number = 0, coinCost: number = 0

        let tbls: TalentEffectTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllTalentEffectTbl());
        let attackTbl = tbls.filter((tbl) => {
            return tbl.skillCode == "attack"
        })
        let lifeTbl = tbls.filter((tbl) => {
            return tbl.skillCode == "life"
        })
        for (let i = 0; i < attackTbl.length; i++) {
            let tbl: TalentEffectTbl = tbls[i]
            if (this.data.talents["attack"] >= tbl.buffLevel) {
                buffCost += tbl.buffCost
                coinCost += tbl.CoinCost
            } else {
                break
            }
        }

        // console.log("buffCost =", buffCost)
        // console.log("coinCost =", coinCost)

        for (let i = 0; i < lifeTbl.length; i++) {
            const tbl: TalentEffectTbl = lifeTbl[i];
            if (this.data.talents["life"] >= tbl.buffLevel) {
                buffCost += tbl.buffCost
                coinCost += tbl.CoinCost
            } else {
                break
            }
        }
        // console.log("buffCost =", buffCost)
        // console.log("coinCost =", coinCost)

        let arr = []
        if (coinCost > 0)
            arr.push(new Item(0, coinCost))
        if (buffCost > 0)
            arr.push(new Item(30059, buffCost))
        if (coinCost > 0 && buffCost > 0)
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: arr }]);
        this.data.isReturn = true
        this.saveData()
    }

    // //返还旧升级资源
    // TestReturnPastUpgradeResources() {
    //     if (this.data.testIsReturn)
    //         return

    //     let buffCost: number = 0

    //     Object.values(this.data.talent).forEach((data) => {
    //         if (data.isUpdate) {
    //             buffCost += GameDataManager.s_instance.getConfigPool().getNewTalentEffectTblById(data.id).SkillpointCost
    //         }
    //     })
    //     let arr = []
    //     arr.push(new Item(30059, buffCost))
    //     WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: arr }]);
    //     this.saveData()
    //     this.data.talent = {}
    //     this.data.testIsReturn = true

    //     Dispatcher.dispatchEvent(EventName.RefreshTaltentItem2)
    //     Dispatcher.dispatchEvent(EventName.RefreshTaltentItem)
    // }


    // getTalentData() {
    //     return this.data.talent;
    // }

    //数据修复，只存已经点亮的
    talentDataRecovery() {
        let arr = Object.entries(this.data.talent).filter((data) => {
            return data[1].isUpdate == true
        })
        if (arr.length <= 0)
            return
        this.data.talent = {}

        arr.forEach(element => {
            this.data.talent[Number(element[0])] = new TalentInfo(Number(element[0]), true)
        });
    }

    getTalentTreeMap() {
        return this.TalentTreeMap;
    }

    getTalentDataByIsUpdate(id: number) {
        if (!this.data.talent[id])
            return false
        return this.data.talent[id].isUpdate;
    }

    public getTalentLength() {
        let arr = Object.entries(this.data.talent).filter((data) => {
            return data[1].isUpdate == true
        })

        return arr.length
    }

    newUpgradeTalent(id: number, callback: Function) {
        let tbl = GameDataManager.s_instance.getConfigPool().getNewTalentEffectTblById(id)

        if (!this.getTalentDataByIsUpdate(id)) {
            KnapsackManager.s_instance.subGoods(GameDef.skillTicketId, tbl.SkillpointCost);
            this.data.talent[id] = new TalentInfo(id, true)
            Dispatcher.dispatchEvent(EventName.RefreshTaltentItem, [id])//CLEAN_RUBBISH

            MissionManager.s_instance.updateMissionProgress(MissionType.OPEN_fight_Knowledge, 0, 1);
            if (callback)
                callback()
        }
    }

    RefreshTalent() {
        let callBack: Function = () => {
            //判断砖石是否够
            let exist = KnapsackManager.s_instance.getGoodsById(1)
            if (exist < 500) {
                ToastHelper.showTip("gkey_3302")//钻石不足
                return
            }

            let buffCost: number = 0
            Object.values(this.data.talent).forEach((data) => {
                if (data.isUpdate) {
                    buffCost += GameDataManager.s_instance.getConfigPool().getNewTalentEffectTblById(data.id).SkillpointCost
                }
            })
            if (buffCost <= 0) {
                ToastHelper.showTip('gkey_6177')//技能点没有点
                return
            }
            if (PlayerManager.s_instance.getDiamond() >= 500) {
                PlayerManager.s_instance.subDiamond(500, true, "DrawCard");
            }
            let arr = []
            arr.push(new Item(30059, buffCost))
            WindowHelper.s_instance.openWnd("Congratulation", null, [{ reward: arr }]);
            this.data.talent = {}
            this.saveData()
            Dispatcher.dispatchEvent(EventName.RefreshTaltentItem)
            Dispatcher.dispatchEvent(EventName.RefreshTaltentItem2)
        }

        WindowHelper.s_instance.openWnd("CommonConfirm", null, ["gkey_6176",
            callBack
        ])
    }
}
// public Attack = 0, //攻击
// public Max_Life = 0, //生命
// public Crit = 0, //暴击
// public Crit_Immune = 0, //暴击减少
// public Crit_Damage = 0, //暴伤
// public Crit_Resistance = 0, //暴伤减少
// public Agility = 0, //闪避
// public Hit = 0, //命中

//配置表所设置的技能信息
class TalentEffectHelper {
    private static _instance: TalentEffectHelper;
    public static get s_instance(): TalentEffectHelper {
        if (!TalentEffectHelper._instance) {
            TalentEffectHelper._instance = new TalentEffectHelper();
        }
        return TalentEffectHelper._instance;
    }
    constructor() {
        this.initData();
    }
    public Talent: { [talentName: string]: { [level: number]: TalentEffectTbl } } = {};

    private initData() {
        const tbls: TalentEffectTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllTalentEffectTbl());
        console.log(this)
        for (let tbl of tbls) {
            let talentName = tbl.skillCode;
            if (!this.Talent[talentName]) {
                this.Talent[talentName] = {};
            }
            this.Talent[talentName][tbl.buffLevel] = tbl;
        }
    }

    public getTblByTalentNameAndLv(talentName: string, lv: number) {
        return this.Talent[talentName][lv];
    }
    public isExistTalent(talentName: string): boolean {
        return this.Talent[talentName] !== undefined;
    }
    public getTalentCostAccumulative(talentName: string, lv: number): number {
        let sum = 0;
        if (talentName in this.Talent) {
            Object.keys(this.Talent[talentName]).forEach(key => {
                if (Number(key) <= lv) {
                    sum += this.Talent[talentName][Number(key)].buffCost;
                }
            })
        }
        return sum;
    }
}

class TalentData {
    constructor(
        public talents: { [talentName: string]: number } = {},//旧技能点数据
        public missionObtained = 0, //已经发放的物品
        public isReturn: boolean = false,//是否返还点数

        // public testIsReturn: boolean = false,

        public talent: { [id: number]: TalentInfo } = {},//新技能点
    ) {
    }
}

export class TalentInfo {
    constructor(
        public id: number,
        public isUpdate: boolean) {
    }
}
