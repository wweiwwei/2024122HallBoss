import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import BattleManager from "../DataManager/BattleManager";
import ChallengePassManager from "../DataManager/ChallengePassManager";
import EmployeeManager from "../DataManager/EmployeeManager";
import EnemyManager from "../DataManager/EnemyManager";
import FacilityManager from "../DataManager/FacilityManager";
import GameDataManager from "../DataManager/GameDataManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import MineManager from "../DataManager/MineManager";
import MissionManager, { MissionType } from "../DataManager/MissionManager";
import { ItemData, ItemDataHelper } from "../DataManager/NewBossOrderManager";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager from "../DataManager/PropertyManager";
import NewRadarManager from "../DataManager/Radar/NewRadarManager";
import RadarManager, { RadarBattleEvent } from "../DataManager/Radar/RadarManager";
import YearBeastManager from "../DataManager/YearBeastManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { EnemyBattleTbl } from "../tblDataManager/EnemyBattleTbl";
import { RadarBossTbl } from "../tblDataManager/RadarBossTbl";
import { RadarMonsterTbl } from "../tblDataManager/RadarMonsterTbl";
import { TowerChallengeTbl } from "../tblDataManager/TowerChallengeTbl";
import ArrayTool from "../Utils/ArrayTool";
import Loader from "../Utils/Loader";
import BattleObject from "./Battle/BattleObject";
import { BattleProcessor, BattleResult } from "./Battle/BattleProcessor";
import BattleCalculateHelper, { BaseMonsterTbl } from "./BattleCalculateHelper";
import { BattleInitInfo, BattleType } from "./BattleHelper";
import GetRewardHelper from "./GetRewardHelper";

export default class BattleInfoBuilder {

    /**从表创建敌人队伍*/
    private static buildEnemyTeamByTbls(mTbls: BaseMonsterTbl[]): BattleObject[] {
        const EnemyTeam: BattleObject[] = [];
        mTbls.forEach(tbl => {
            EnemyTeam.push(BattleCalculateHelper.getBattleObjByMTbl(tbl));
        })
        return EnemyTeam;
    }

    /**从拷贝中创建敌人的队伍，适用于咸鱼之王和外敌入侵*/
    private static buildEnemyTeamByCopy(datas: {
        employeeId: number;
        nego: number;
    }[]): BattleObject[] {
        const EnemyTeam: BattleObject[] = [];
        const baseTeam = PropertyManager.s_instance.get("PlayerBaseTeam");
        datas.forEach((data, i) => {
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
        return EnemyTeam;
    }

    /**创建玩家队伍*/
    public static buildPlayerTeamByUids(uids: number[]): BattleObject[] {
        const PlayerTeam: BattleObject[] = [];
        uids.forEach(uid => {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(uid);
            PlayerTeam.push(expData.getBattleObject());
        })
        return PlayerTeam;
    }

    /**创建玩家队伍，额外加命中，适用于外敌入侵和咸鱼之王*/
    private static buildPlayerTeamByUidsAndAddHit(uids: number[]): BattleObject[] {
        return uids.map(uid => {
            const expData = EmployeeManager.s_instance.getEmployeeExpDataById(uid);
            const info = expData.getBattleObject().getInfo()
            info.hit += 10000
            return new BattleObject(info)
        });
    }

    /**从表获取物品和宝箱*/
    private static getItemDataByList(tbl: BaseBattleRewardTbl): ItemData[] {
        const res: ItemData[] = [];
        if (tbl.Item.length > 1) {
            for (let i = 0; i < tbl.Item.length; i += 2) {
                res.push(new ItemData(tbl.Item[i], tbl.Item[i + 1]));
            }
        }
        if (tbl.Chest.length > 1) {
            for (let i = 0; i < tbl.Chest.length; i += 2) {
                res.push(new ItemData(tbl.Chest[i], tbl.Chest[i + 1]));
            }
        }
        return res;
    }

    /**只获取宝箱*/
    private static getChestDataOnlyByList(tbl: BaseBattleRewardTbl): ItemData[] {
        const res: ItemData[] = [];
        if (tbl.Chest.length > 1) {
            for (let i = 0; i < tbl.Chest.length; i += 2) {
                res.push(new ItemData(tbl.Chest[i], tbl.Chest[i + 1]));
            }
        }
        return res;
    }

    /**挑战关卡初始化信息*/
    static buildChallengePassInfo(uids: number[], mapId: number): BattleInitInfo {
        const tbl = GameDataManager.s_instance.getConfigPool().getChallengePassInfoTblById(mapId);
        return new BattleInitInfo(
            BattleType.MapChallenge,
            this.buildPlayerTeamByUids(uids),
            this.buildEnemyTeamByTbls(tbl.Staff.map(mid => GameDataManager.s_instance.getConfigPool().getChallengePassMonsterTblById(mid))),
            tbl.Coin,
            tbl.Diamond,
            this.getItemDataByList(tbl),
            {
                specialRewardText: tbl.Name,
                MapChallengeAutoShowNext: true,
                winCallBack: () => {
                    ChallengePassManager.s_instance.updateBattleLevel();
                },
                disableDoubleDiamond: true
            },
        )
    }

    /**楼层战斗初始化信息*/
    static async buildFloorFightInfo(uids: number[], mapId: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getBattleMapTblById(mapId);
        let img: cc.SpriteFrame;
        let spName: string;
        if (tbl.Facility > 0) {
            const FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(tbl.Facility);
            img = await Loader.loadFacilityTagImgWithPromise(FacilityTbl.Image) as any;
            spName = LanguageTool.paramAppend(MultilingualAllCode.GameDef.BattleStr.facility, [FacilityTbl.Name]);
        } else {
            const style = FacilityManager.s_instance.getFacilityByPos(tbl.Floor[1], tbl.Floor[0]);
            if (style === 3) {
                img = await Loader.loadFacilityTagImgWithPromise("stair") as any;
                spName = LanguageTool.paramAppend(MultilingualAllCode.GameDef.BattleStr.facility, [MultilingualAllCode.GameDef.stairName]);
            } else {
                img = await Loader.loadFacilityTagImgWithPromise("emptyCave") as any;
                spName = LanguageTool.paramAppend(MultilingualAllCode.GameDef.BattleStr.facility, [MultilingualAllCode.GameDef.caveName]);
            }
        }
        return new BattleInitInfo(
            BattleType.Floor,
            this.buildPlayerTeamByUids(uids),
            this.buildEnemyTeamByTbls(tbl.Staff.map(mid => GameDataManager.s_instance.getConfigPool().getMonsterTblById(mid))),
            tbl.Coin,
            tbl.Diamond,
            this.getItemDataByList(tbl),
            {
                specialRewardImg: img,
                specialRewardText: spName,
                winCallBack: () => { BattleManager.s_instance.completeFloor(tbl.Floor[0], tbl.Floor[1]); },
                allWindowCloseCallBack: () => { FacilityManager.s_instance.showCaveConquerAnim(); },
                disableDoubleDiamond: true
            },
        )
    }

    /** 静默结算挖矿伤害 */
    static silentMineBattle(mapId: number): boolean {
        const tbl = GameDataManager.s_instance.getConfigPool().getMineBattleMapTblById(mapId);
        let Formation = EmployeeManager.s_instance.getEmployeeFormationInKey("Common");
        if (Formation.length === 0) {
            Formation = EmployeeManager.s_instance.getEmployeeList()
                .sort((a, b) => b.getBattlePoint() - a.getBattlePoint())
                .slice(0, FacilityManager.s_instance.getDormitoryCapacity())
                .map(e => e.uniqueId)
        }
        const attackTeam = this.buildPlayerTeamByUids(Formation)
        const defendTeam = this.buildEnemyTeamByTbls(tbl.Staff.map(mid => GameDataManager.s_instance.getConfigPool().getMineMonsterTblById(mid)))
        const coin = tbl.Coin
        let diamond = MineManager.s_instance.isReduceReward(tbl) ? 0 : tbl.Diamond
        // 去掉免广告自动双倍
        // diamond = PlayerManager.s_instance.isSkipAd() ? diamond * 2 : diamond
        const items = MineManager.s_instance.isReduceReward(tbl) ? this.getChestDataOnlyByList(tbl) : this.getItemDataByList(tbl)
        items.push({ id: 0, count: coin })
        items.push({ id: 1, count: diamond })
        const reward = items.filter(i => i.count)
        const p = new BattleProcessor(attackTeam, defendTeam)
        const attackWin = p.getBattleResult() === BattleResult.Win
        if (attackWin) {
            reward.forEach(i => GetRewardHelper.getItemReward(i.id, i.count))
            KnapsackManager.s_instance.addGoods(GameDef.mineCointId, tbl.Point);
            Dispatcher.dispatchEvent(EventName.refMinePoint);
            MineManager.s_instance.BattleWin();
            Dispatcher.dispatchEvent(EventName.MineBattleWin);
        } else {
            Dispatcher.dispatchEvent(EventName.MineBattleFail);
        }
        return attackWin
    }

    /**挖矿战斗初始化信息*/
    static async buildMineFightInfo(uids: number[], mapId: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getMineBattleMapTblById(mapId);
        const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(GameDef.mineCointId);
        const img: cc.SpriteFrame = await Loader.loadMaterialImgWithPromise(materialTbl.Image) as any;
        const spName = MultilingualAllCode.GameDef.MineItemStr.point + tbl.Point;
        return new BattleInitInfo(
            BattleType.Mine,
            this.buildPlayerTeamByUids(uids),
            this.buildEnemyTeamByTbls(tbl.Staff.map(mid => GameDataManager.s_instance.getConfigPool().getMineMonsterTblById(mid))),
            tbl.Coin,
            MineManager.s_instance.isReduceReward(tbl) ? 0 : tbl.Diamond,
            MineManager.s_instance.isReduceReward(tbl) ? this.getChestDataOnlyByList(tbl) : this.getItemDataByList(tbl),
            {
                specialRewardImg: img,
                specialRewardText: spName,
                specialImgScale: 1.5,
                winCallBack: () => {
                    KnapsackManager.s_instance.addGoods(GameDef.mineCointId, tbl.Point);
                    Dispatcher.dispatchEvent(EventName.refMinePoint);
                    MineManager.s_instance.BattleWin();
                    Dispatcher.dispatchEvent(EventName.MineBattleWin);
                },
                failCallBack: () => {
                    Dispatcher.dispatchEvent(EventName.MineBattleFail);
                },
                disableDoubleDiamond: true,
            },
        )
    }

    /**咸鱼之王战斗初始化信息*/
    static buildYearBeastFightInfo(uids: number[], mapId: number) {
        const datas = YearBeastManager.s_instance.getCurYearBeastTeam();
        const tbl = GameDataManager.s_instance.getConfigPool().getYearBeastTblById(mapId);
        return new BattleInitInfo(
            BattleType.YearBeast,
            this.buildPlayerTeamByUidsAndAddHit(uids),
            this.buildEnemyTeamByCopy(datas),
            tbl.Coin,
            tbl.Diamond,
            this.getItemDataByList(tbl),
            {
                disableDoubleDiamond: true,
                winCallBack: () => {
                    YearBeastManager.s_instance.updateYearBeast();
                },
                failCallBack: () => {
                    YearBeastManager.s_instance.updateYearBeast();
                }
            },

        )
    }

    /**外敌入侵战斗初始化信息*/
    static async buildOutSideEnemyFightInfo(uids: number[], rank: number) {
        const tbls: EnemyBattleTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllEnemyBattleTbl());
        const tbl = tbls.filter(tbl => tbl.Rank === rank + 1)[0];
        const datas = EnemyManager.s_instance.getCurEnemyTeam(rank);
        const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(EnemyManager.s_instance.getScoreType().attack);
        const img: cc.SpriteFrame = await Loader.loadMaterialImgWithPromise(materialTbl.Image) as any;
        const spName = materialTbl.Name + tbl.score;
        return new BattleInitInfo(
            BattleType.OutSideEnemy,
            this.buildPlayerTeamByUidsAndAddHit(uids),
            this.buildEnemyTeamByCopy(datas),
            tbl.Coin,
            tbl.Diamond,
            this.getItemDataByList(tbl),
            {
                specialRewardImg: img,
                specialRewardText: spName,
                specialImgScale: 1.5,
                winCallBack: () => {
                    EnemyManager.s_instance.subEnemyChallengeLimit();
                    EnemyManager.s_instance.EnemyBattleSuccess(tbl.Rank - 1);
                    MissionManager.s_instance.updateMissionProgress(MissionType.ENEMYC_COUNT, 0, 1);
                },
                disableDoubleDiamond: true,
            },
        )
    }

    /**雷达战斗初始化信息*/
    static buildRadarFightInfo(uids: number[], eventData: RadarBattleEvent, isSkip: boolean, callFunc: Function) {
        // const battleTbl = GameDataManager.s_instance.getConfigPool().getRadarBattleTblById(eventData.id);
        let battleTbl: RadarMonsterTbl = GameDataManager.s_instance.getConfigPool().getRadarMonsterTblById(eventData.id);//新雷达改动
        // if (!battleTbl) {
        //     let tbls: RadarBossTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBossTbl());//新雷达改动
        //     battleTbl = tbls.find(tbl => {
        //         const lv = PlayerManager.s_instance.getLevel()
        //         if (tbl.level == 8 && tbl.id == eventData.id) {
        //             return tbl
        //         }
        //     })
        // }
        const rewardList = ItemDataHelper.formatItemsFromList(battleTbl.rewards);
        const coinList = rewardList.filter(i => i.id === 0);
        let coin = 0;
        if (coinList.length > 0) {
            coin = coinList[0].count;
        }
        const diamondList = rewardList.filter(i => i.id === 1);
        let diamond = 0;
        if (diamondList.length > 0) {
            diamond = diamondList[0].count;
        }
        return new BattleInitInfo(
            BattleType.RadarBattle,
            this.buildPlayerTeamByUids(uids),
            eventData.team.map(i => new BattleObject(i)),
            coin,
            diamond,
            rewardList.filter(i => i.id !== 0 && i.id !== 1),
            {
                winCallBack: () => {
                    NewRadarManager.s_instance.completeEvent();
                    if (callFunc)
                        callFunc()
                },
                allWindowCloseCallBack: () => {
                    // RadarManager.s_instance.checkCompleteMission();
                },
                disableItemObtain: false,
                disableDoubleDiamond: true,
                skipBattle: isSkip,
            },
        )
    }

    /**雷达boss战斗初始化信息*/
    static buildRadarBossFightInfo(uids: number[], eventData: RadarBattleEvent, isSkip: boolean) {
        let battleTbl: any = null
        let tbls: RadarBossTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllRadarBossTbl());//新雷达改动
        battleTbl = tbls.find(tbl => {
            // const lv = PlayerManager.s_instance.getLevel()
            if (tbl.id == eventData.id) {
                return tbl
            }
        })

        const rewardList = ItemDataHelper.formatItemsFromList(battleTbl.reward);
        const coinList = rewardList.filter(i => i.id === 0);
        let coin = 0;
        if (coinList.length > 0) {
            coin = coinList[0].count;
        }
        const diamondList = rewardList.filter(i => i.id === 1);
        let diamond = 0;
        if (diamondList.length > 0) {
            diamond = diamondList[0].count;
        }
        return new BattleInitInfo(
            BattleType.RadarBattle,
            this.buildPlayerTeamByUids(uids),
            eventData.team.map(i => new BattleObject(i)),
            coin,
            diamond,
            rewardList.filter(i => i.id !== 0 && i.id !== 1),
            {
                winCallBack: () => {
                    NewRadarManager.s_instance.completeEvent();
                },
                allWindowCloseCallBack: () => {
                    // RadarManager.s_instance.checkCompleteMission();
                },
                disableItemObtain: true,
                disableDoubleDiamond: true,
                skipBattle: isSkip,
            },
        )
    }


    static buildFriendBattleInitInfo(uids: number[], friendTeam: BattleObject[]) {
        return new BattleInitInfo(
            BattleType.FriendBattle,
            this.buildPlayerTeamByUids(uids),
            friendTeam,
            0,
            0,
            [],
            {
                disableItemObtain: true,
                disableDoubleDiamond: true,
            }
        )
    }

    /**爬塔初始化信息*/
    static buildTowerChallengePassInfo(uids: number[], tbl: TowerChallengeTbl): BattleInitInfo {
        return new BattleInitInfo(
            BattleType.TowerBattle,
            this.buildPlayerTeamByUids(uids),
            tbl.Staff.map(id => {
                let towerenemy = GameDataManager.s_instance.getConfigPool().getTowerMonsterTblById(id)
                return BattleCalculateHelper.getBattleObjectByTowerMonsterTbl(towerenemy)
            }),
            0,// tbl.Coin,
            0,//tbl.Diamond,
            ItemDataHelper.formatItemsFromList(tbl.Item),
            {
                winCallBack: () => { },
                // disableItemObtain: true,
            },
        )
    }
    //历史记录相关信息
    static buildHistoryRecordInfo(att: BattleObject[], def: BattleObject[], seed: number): BattleInitInfo {
        let bi = new BattleInitInfo(
            BattleType.HistoryRecordBattle,
            att,
            def,
            0,// tbl.Coin,
            0,//tbl.Diamond,
            [],
            {
                disableItemObtain: true,
            },
        )
        bi.seed = seed
        return bi
    }
}

type BaseBattleRewardTbl = {
    /**金币奖励*/
    Coin: number;
    /**钻石奖励*/
    Diamond: number;
    /**道具奖励*/
    Item: number[];
    /**宝箱奖励*/
    Chest: number[];
}