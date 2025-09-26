import { ReadyFightInitObject } from "../../../Window/CommonReadyFightWindow";
import EventName from "../../../Config/EventName";
import EmployeeManager from "../../../DataManager/EmployeeManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ArenaNetWorkHelper, { ArenaBattleHistory, ArenaBattleHistorySide, ArenaRevengeType } from "../../../Helper/ArenaNetWorkHelper";
import BattleObject from "../../../Helper/Battle/BattleObject";
import { BattleProcessor } from "../../../Helper/Battle/BattleProcessor";
import BattleHelper, { BattleType } from "../../../Helper/BattleHelper";
import BattleNetWorkHelper from "../../../Helper/BattleNetWorkHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ArenaHistoryListItem extends BaseComp {
    @property(cc.Label) playerName: cc.Label = null;
    @property(cc.Sprite) roleIcon: cc.Sprite = null;
    @property(cc.Sprite) headFrame: cc.Sprite = null;
    @property(cc.Label) addScore: cc.Label = null;
    @property(cc.Label) subScore: cc.Label = null;
    @property(cc.Node) keep: cc.Node = null;
    @property(cc.Node) attack: cc.Node = null;
    @property([cc.Node]) states: cc.Node[] = [];
    @property(cc.Node) revengeBtn: cc.Node = null;

    private info: ArenaBattleHistory = null;
    init(info: ArenaBattleHistory) {
        //名字
        this.info = info
        this.playerName.string = info.playerName;
        //头像
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(info.playerIcon);
        Loader.loadEmployeeIconImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.roleIcon.spriteFrame = img;
        })
        //状态
        if (info.side == ArenaBattleHistorySide.Attack) {
            this.attack.active = true;
            this.keep.active = false;
        } else if (info.side == ArenaBattleHistorySide.Defend) {
            this.attack.active = false;
            this.keep.active = true;
        }
        //积分
        if (info.pointChange > 0) {
            this.addScore.node.active = true;
            this.subScore.node.active = false;
            this.addScore.string = "+" + info.pointChange.toString();
        } else {
            this.addScore.node.active = false;
            this.subScore.node.active = true;
            this.subScore.string = info.pointChange.toString();
        }
        let isAttact = (info.side == ArenaBattleHistorySide.Attack)
        let isWin = info.pointChange > 0
        if (!info.isRevenge) {
            this.states[0].active = isAttact && isWin//挑战胜利
            this.states[1].active = isAttact && !isWin//挑战失败

            this.states[4].active = !isAttact && isWin//防守胜利
            this.states[5].active = !isAttact && !isWin//防守失败
            if (info.revengeType === ArenaRevengeType.Revengeable) {
                this.states[5].active = false
            }
        }
        else {
            this.states[2].active = isAttact && isWin//复仇胜利
            this.states[3].active = isAttact && !isWin//复仇失败
            this.states[6].active = !isAttact && isWin//反击胜利
            this.states[7].active = !isAttact && !isWin//被复仇
        }
        this.revengeBtn.active = (info.revengeType === ArenaRevengeType.Revengeable)
        // this.revengeBtn.active = true

        //头像框
        const _tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(info.headFrame);
        if (_tbl) {
            Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
                this.headFrame.spriteFrame = img;
            })
        }
    }
    //
    onRevengeBtnClick() {
        if (!ArenaNetWorkHelper.isChallengeableTime()) {
            ToastHelper.showTip(`${MultilingualAllCode.ArenaHistoryListItem.text1}`);
            return
        }
        ArenaNetWorkHelper.ArenaInfo().then(info => {
            //剩余挑战次数
            let challengeTimes = info.challengeTimes;
            //剩余购买次数
            let remainPurchase = info.remainPurchase;

            if (challengeTimes > 0) {
                this.onRevenge()
            }
            else {
                if (remainPurchase == 0) {
                    ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text14);
                } else {
                    WindowHelper.s_instance.openWnd("ArenaAddTimesWindow", null, [remainPurchase]);
                }
            }
        }).catch(() => {
            // this.onCloseBtnClicked();
            // ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text8);
        })
    }
    onRevenge() {
        GameDataManager.s_instance.NetWordCheck(() => {
            let info = this.info
            ArenaNetWorkHelper.ArenaEnemyGuardInfo(info.playerId).then(data => {
                const EnemyTeam: BattleObject[] = BattleNetWorkHelper.GuardStringToDatas(data.data);
                WindowHelper.s_instance.openWnd("CommonReadyFight", null, [
                    new ReadyFightInitObject(
                        info.playerIcon,
                        info.playerName,
                        EnemyTeam,
                        [],
                        (playerTeam: number[]) => {
                            const objs = playerTeam.map(uid => EmployeeManager.s_instance.getEmployeeExpDataById(uid).getBattleObject());
                            const guardString = BattleNetWorkHelper.GuardDataToString(objs);
                            ArenaNetWorkHelper.ArenaRevenge(info.playerId, guardString, info.historyId).then(data => {
                                const EnemyTeam: BattleObject[] = BattleNetWorkHelper.GuardStringToDatas(data.guard);
                                const processor = new BattleProcessor(objs, EnemyTeam, data.seed);
                                BattleHelper.s_instance.ArenaInit(BattleType.ArenaBattle, processor, data.pointChange);

                                Dispatcher.dispatchEvent(EventName.updateArenaInfo);
                                Dispatcher.dispatchEvent(EventName.updateArenaTop100);
                                Dispatcher.dispatchEvent(EventName.updateArenaEnemy);
                                Dispatcher.dispatchEvent(EventName.updateArenaBattleHistory);
                            })
                        },
                        null,
                        {
                            showEnemyInsteadReward: true,
                        }
                    )
                    , null])
            })
        })
    }
}
