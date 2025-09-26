import { RewardData } from "../Window/CongratulationWindow";
import WindowName from "../Window/WindowName";
import KnapsackManager from "../DataManager/KnapsackManager";
import MissionManager, { MissionType } from "../DataManager/MissionManager";
import { ItemData } from "../DataManager/NewBossOrderManager";
import PlayerManager from "../DataManager/PlayerManager";
import RaceData from "../Race/Data/RaceData";
import { RaceMissionType } from "../Race/Data/RaceMissionManager";
import RaceWindowHelper from "../Race/Window/RaceWindowHelper";
import RaceWindowName from "../Race/Window/RaceWindowName";
import ActivityHelper from "./Activitys/ActivityHelper";
import BattleObject from "./Battle/BattleObject";
import { BattleProcessor, BattleResult } from "./Battle/BattleProcessor";
import BattleNetWorkHelper, { BattleObjectInfo } from "./BattleNetWorkHelper";
import GetRewardHelper from "./GetRewardHelper";
import WindowHelper from "./WindowHelper";

export default class BattleHelper {

    private static _instance: BattleHelper;

    public static get s_instance(): BattleHelper {
        if (!BattleHelper._instance) {
            BattleHelper._instance = new BattleHelper();
        }
        return BattleHelper._instance;
    }

    // private BattleMapId: number;
    private BattleType: BattleType;
    private BattleProcessor: BattleProcessor;
    private extra: any;

    private info: BattleInitInfo;

    constructor() {

    }

    getBattleType() {
        return this.BattleType;
    }

    replayBattle(attak: BattleObjectInfo[], defend: BattleObjectInfo[], seed: number) {
        const info = new BattleInitInfo(
            BattleType.FriendBattle,
            BattleNetWorkHelper.infoObjectToData(attak),
            BattleNetWorkHelper.infoObjectToData(defend),
            0,
            0,
            [],
            {
                disableItemObtain: true,
                disableDoubleDiamond: true,
            },
            seed,
        )
        this.initWithInfo(info);
    }

    initWithInfo(info: BattleInitInfo) {
        this.info = info;
        this.BattleType = info.battleType;
        this.BattleProcessor = new BattleProcessor(info.attackTeam, info.defendTeam, info.seed);
        if (info.option.skipBattle) {
            BattleHelper.s_instance.MapSettlement();
        } else {
            WindowHelper.s_instance.openWnd("Negotiation", null, [this.BattleProcessor]);
        }
    }

    getInfo() {
        return this.info;
    }

    RaceInit(id: number, type: BattleType, battleProcessor: BattleProcessor) {
        this.BattleType = type;
        this.BattleProcessor = battleProcessor;
        if (type === BattleType.RaceCave) {
            this.info = new BattleInitInfo(BattleType.RaceCave, [], [], 0, 0, [], {
                winCallBack: () => {
                    RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCaveAttack);
                    RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceCaveDefend, null, [id]);
                }
            })
        } else if (type === BattleType.RaceChallenge) {
            this.info = new BattleInitInfo(BattleType.RaceChallenge, [], [], 0, 0, [], {
                winCallBack: () => {
                    RaceData.s_instance.getManager("Mission").updateRaceMission(RaceMissionType.Fight_Guard, id, 1);
                }
            })
        } else if (type === BattleType.RaceRankingChallenge) {
            this.info = new BattleInitInfo(BattleType.RaceRankingChallenge, [], [], 0, 0, [])
        }
        if (this.BattleProcessor.isDefendNothing()) {
            this.MapSettlement();
            // this.onBattleWin();
        } else {
            WindowHelper.s_instance.openWnd("Negotiation", null, [this.BattleProcessor]);
        }
    }

    ArenaInit(type: BattleType, battleProcessor: BattleProcessor, pointChange: number) {
        this.BattleType = type;
        this.BattleProcessor = battleProcessor;
        // 把之前战斗的回调覆盖掉
        this.info = new BattleInitInfo(
            type,
            [],
            [],
            0,
            0,
            [],
            {
                specialRewardImg: GlobalResource.getPointImg(),
                specialRewardText: MultilingualAllCode.ArenaTips_ch.text15 + pointChange,
                specialImgScale: 1.5,
                winCallBack: () => {
                    // 活动道具
                    let activity = ActivityHelper.s_instance.activityDailyGatherCount(8);
                    if (activity) {
                        activity.forEach((m) => {
                            if (m.count > 0) {
                                KnapsackManager.s_instance.addGoods(m.id, m.count);
                                ActivityHelper.s_instance.saveActivityDailyGather(m.count, m.ActivityEnum);
                            }
                        })
                    }
                },
                failCallBack: () => {
                    let activity = ActivityHelper.s_instance.activityDailyGatherCount(8);
                    if (activity) {
                        activity.forEach((m) => {
                            if (m.count > 0) {
                                // 失败减半
                                let addCount = Math.ceil(m.count / 2);
                                KnapsackManager.s_instance.addGoods(m.id, addCount == 0 ? 1 : addCount);
                                ActivityHelper.s_instance.saveActivityDailyGather(addCount, m.ActivityEnum);
                            }
                        })
                    }
                }
            }
        )
        if (this.BattleProcessor.isDefendNothing()) {
            this.MapSettlement();
        } else {
            WindowHelper.s_instance.openWnd("Negotiation", null, [this.BattleProcessor]);
        }
        this.extra = pointChange;
        MissionManager.s_instance.updateMissionProgress(MissionType.ARENA_CHALLENGE, 0, 1);
    }

    // 战斗结束时的回调
    MapSettlement() {
        const result = this.BattleProcessor.getBattleResult();
        if (result === BattleResult.Win) {
            WindowHelper.s_instance.closeWnd(WindowName.Negotiation);
            // 竞速跳过胜利窗口
            let rewardList: RewardData[] = [];//增加胜利界面点击按钮的奖励弹框显示效果
            let getRewardListinfo = function (): RewardData[] {
                return rewardList
            }
            if ([BattleType.RaceChallenge,
            BattleType.RaceCave,
            BattleType.RaceRankingChallenge].indexOf(this.BattleType) === -1) {
                if (this.info.battleType === BattleType.MapChallenge || this.info.battleType === BattleType.TowerBattle) {
                    WindowHelper.s_instance.openWnd("Victory", null, [["clickshowReward", getRewardListinfo]]);
                } else {
                    WindowHelper.s_instance.openWnd("Victory");
                }
            }
            if (this.info.option.winCallBack) this.info.option.winCallBack();
            if (!this.info.option.disableItemObtain) {
                if (this.info.coin > 0) {
                    PlayerManager.s_instance.addMoney(this.info.coin);
                    rewardList.push(new RewardData(0, this.info.coin))
                }
                if (this.info.diamond > 0) {
                    PlayerManager.s_instance.addDiamond(this.info.diamond);
                    rewardList.push(new RewardData(1, this.info.diamond))
                }
                if (this.info.rewards.length > 0) {
                    GetRewardHelper.getItemRewardByList(this.info.rewards);
                    rewardList = [...rewardList, ...this.info.rewards]
                }
            }
        } else {
            WindowHelper.s_instance.closeWnd(WindowName.Negotiation);
            WindowHelper.s_instance.openWnd("Defeat");
        }
    }

    // 战斗窗口全部关闭后的回调
    onBattleWin() {
        if (this.info.option.allWindowCloseCallBack) this.info.option.allWindowCloseCallBack();
    }

    onBattleFail() {
        if (this.info.option.failCallBack) this.info.option.failCallBack();
    }

}

export enum BattleType {
    Floor = 0,
    Mine = 1,
    RaceChallenge = 2,
    RaceCave = 3,
    MapChallenge = 4,
    YearBeast = 5,
    RaceRankingChallenge = 6,
    OutSideEnemy = 7, // 外敌入侵
    ArenaBattle = 8,
    RadarBattle = 9,
    TowerBattle = 10,//爬塔
    FriendBattle = 11,//好友战斗
    HistoryRecordBattle = 11,//历史记录
}

export class BattleInitInfo {
    constructor(
        /**战斗类型*/
        public battleType: BattleType,
        /**攻方队伍*/
        public attackTeam: BattleObject[],
        /**防守方队伍*/
        public defendTeam: BattleObject[],
        /**战斗胜利展示的金币，在胜利时将自动获取，可以在option参数中取消获取*/
        public coin: number = 0,
        /**战斗胜利展示的钻石，在胜利时将自动获取，可以在option参数中取消获取*/
        public diamond: number = 0,
        /**战斗胜利展示的奖品，在胜利时将自动获取，可以在option参数中取消获取*/
        public rewards: ItemData[] = [],
        public option: {
            /**特殊奖励图片*/
            specialRewardImg?: cc.SpriteFrame,
            /**特殊奖励文本*/
            specialRewardText?: string,
            /**特殊奖励图片的缩放*/
            specialImgScale?: number,
            /**胜利回调*/
            winCallBack?: Function,
            /**失败回调*/
            failCallBack?: Function,
            /**所有战斗窗口关闭后的回调（胜利后）*/
            allWindowCloseCallBack?: Function,
            /**不获取战斗胜利展示的奖品*/
            disableItemObtain?: boolean,
            /**禁止看视频双倍钻石选项*/
            disableDoubleDiamond?: boolean,
            /**跳过战斗画面,initWithInfo方法有效*/
            skipBattle?: boolean,
            /**挑战用，是否显示下一局按钮及进入下一局 */
            MapChallengeAutoShowNext?: boolean,
        } = {},
        public seed: number = Date.now() % 1000000,
    ) { }

}