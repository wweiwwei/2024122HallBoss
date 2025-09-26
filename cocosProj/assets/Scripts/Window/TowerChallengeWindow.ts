import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import TowerchallengeInfoListItem from "../../Scripts/Components/UI/TowerchallengeInfoListItem";
import TowerChallengeItem from "../../Scripts/Components/UI/TowerChallengeItem";
import EventName from "../../Scripts/Config/EventName";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import { ItemData, ItemDataHelper } from "../../Scripts/DataManager/NewBossOrderManager";
import TowerChallengeManager from "../../Scripts/DataManager/TowerChallengeManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleCalculateHelper from "../../Scripts/Helper/BattleCalculateHelper";
import BattleHelper from "../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../Scripts/Helper/BattleInfoBuilder";
import RankingNetworkHelper from "../../Scripts/Helper/RankingNetworkHelper";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { TowerChallengeTbl } from "../../Scripts/tblDataManager/TowerChallengeTbl";
import { TowerMonsterTbl } from "../../Scripts/tblDataManager/TowerMonsterTbl";
import { ReadyFightInitObject } from "./CommonReadyFightWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/TowerChallengeWindow")
export default class TowerChallengeWindow extends BaseWindow {

    @property(cc.Prefab) towerPrefab: cc.Prefab = null;
    @property(cc.Node) towerContent: cc.Node = null;
    @property(cc.ScrollView) towerScrollView: cc.ScrollView = null;

    @property(cc.Prefab) rankPrefab: cc.Prefab = null;
    @property(cc.ScrollView) rankScrollView: cc.ScrollView = null;
    @property(cc.Node) rankContent: cc.Node = null;

    @property(cc.Button) hangupRwdBtn: cc.Button = null;
    @property(cc.Button) challengeRwdBtn: cc.Button = null;
    @property(cc.Button) closeBtn: cc.Button = null;

    @property(cc.Prefab) knapsackListItemPrefab: cc.Prefab = null;
    @property(cc.Node) knapsackListItemNode: cc.Node = null;
    @property([cc.Label]) rewardTitle: cc.Label[] = [];
    @property([cc.Node]) reward: cc.Node[] = [];

    towerChallengeTbls: TowerChallengeTbl[] = null;
    towerMonsterTbls: TowerMonsterTbl[] = null;
    rankInfoItems: TowerchallengeInfoListItem[] = [];
    maxCount: number = 7;
    maxRank: number = 50;
    towerChallengeItems: TowerChallengeItem[] = [];


    onShown(args?: [{}]) {
        this.towerChallengeTbls = TowerChallengeManager.s_instance.towerChallengeTbls
        this.towerMonsterTbls = TowerChallengeManager.s_instance.towerMonsterTbls
        let adaptor = Math.max(Math.ceil(cc.view.getVisibleSize().height / 283), 7)
        this.maxCount = adaptor;//适配屏幕较高的情况
        for (let i = 0; i < this.maxCount; i++) {
            let nd = cc.instantiate(this.towerPrefab)
            let comp = nd.getComponent(TowerChallengeItem)
            nd.parent = this.towerContent
            this.towerChallengeItems.push(comp)
        }
        this.refItems()
        this.initRank()
        this.refRank()
        this.schedule(this.refRank, 60 * 15, cc.macro.REPEAT_FOREVER)
    }
    initRank() {
        for (let i = 0; i < this.maxRank; i++) {
            let nd = cc.instantiate(this.rankPrefab)
            nd.parent = this.rankContent
            this.rankInfoItems[i] = nd.getComponent(TowerchallengeInfoListItem)
        }
        this.rankScrollView.scrollToTop()
    }
    refRank() {
        this.rankInfoItems.forEach((item, idx) => { item.node.active = false })
        RankingNetworkHelper.towerRanking().then(res => {
            let rank = res.rank
            this.rankInfoItems.forEach((item, idx) => {
                if (rank[idx]) {
                    item.init({ rank: idx + 1, name: rank[idx].playerName, lv: rank[idx].tower })
                    item.node.active = true
                }
            })
            this.rankScrollView.scrollToTop()
        }, () => {

        })
    }

    @message([EventName.refTowerReward])
    refItems() {
        let curlLv = TowerChallengeManager.s_instance.getCurPassLv()
        let startLv = Math.min(Math.max(1, curlLv - 3), this.towerChallengeTbls.length - this.maxCount + 1)//使当前挑战大致处于中间偏下
        if (startLv === 1) { startLv = 0 }//初次打时不让其在最低层
        this.towerChallengeItems.forEach((item, idx) => {
            item.init({ lv: startLv + idx, click_callback: this.challengeCallBack.bind(this) })
        })

        Array.of(0, 1).forEach((_, idx) => {
            let lv = Math.min(this.towerChallengeTbls.length, curlLv + idx + 1)
            let tbl = this.towerChallengeTbls[lv - 1]
            let items: ItemData[] = ItemDataHelper.formatItemsFromList(tbl.Item);
            this.rewardTitle[idx].string = LanguageTool.paramAppend(MultilingualAllCode.Global.common_tip.towerchallenge, [lv.toString()])
            this.reward[idx].removeAllChildren()
            items.forEach(item => {
                let nd = cc.instantiate(this.knapsackListItemNode)
                nd.active = true
                nd.getComponent(KnapsackListItem).init(item.id, item.count)
                nd.parent = this.reward[idx]
            })
        })

        // let { unRecvLv: unRecv } = TowerChallengeManager.s_instance.getRemainChallengeRewardInfo()
        // this.challengeRwdBtn.node.getChildByName('redTip').active = unRecv.size > 0
        this.hangupRwdBtn.node.getChildByName('redTip').active = TowerChallengeManager.s_instance.getHangupReward().length > 0;
    }
    challengeCallBack(lv: number) {
        if (TowerChallengeManager.s_instance.getCurPassLv() + 1 === lv) {
            const battleTbl = this.towerChallengeTbls[lv - 1]
            const info = new ReadyFightInitObject(
                GameDataManager.s_instance.getConfigPool().getTowerMonsterTblById(battleTbl.Staff[0]),
                LanguageTool.paramAppend(MultilingualAllCode.TowerChallengeWindow.text1, [battleTbl.TowerLv.toString()]),
                battleTbl.Staff.map(id => {
                    let towerenemy = GameDataManager.s_instance.getConfigPool().getTowerMonsterTblById(id)
                    return BattleCalculateHelper.getBattleObjectByTowerMonsterTbl(towerenemy)
                }),
                ItemDataHelper.formatItemsFromList(battleTbl.Item),
                (uids: number[]) => {
                    const i = BattleInfoBuilder.buildTowerChallengePassInfo(uids, battleTbl);
                    i.option.winCallBack = () => {
                        TowerChallengeManager.s_instance.setPassLv(lv)
                        this.refItems()
                    }
                    BattleHelper.s_instance.initWithInfo(i);
                },
                () => {
                    console.log(`爬塔${lv}层胜利`)
                },
                {
                    attackLimit: battleTbl.limit
                }
            )
            WindowHelper.s_instance.openWnd("CommonReadyFight", null, [info, null]);
        }
    }
    onSelectedClick() {
    }
    onHide() {

    }
    onChallengeRewardClick() {
        // WindowHelper.s_instance.openWnd('TowerRewardWindow')
    }
    onHangupRewardClick() {
        WindowHelper.s_instance.openWnd('HangupRewardWindow', null, [{ mode: 'towerchallenge' }])
    }
    onRuleClick() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["TowerChallenge"]);
    }
}
