import TowerchallengeInfoListItem from "../../Scripts/Components/UI/TowerchallengeInfoListItem";
import EventName from "../../Scripts/Config/EventName";
import BanquetManager from "../../Scripts/DataManager/BanquetManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import { LvMissionDataHelper, MissionState } from "../../Scripts/DataManager/MissionManager";
import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import { CLICKLOCK, message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import RuleTextHelper from "../../Scripts/Helper/RuleTextHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import Loader from "../../Scripts/Utils/Loader";
import GroupPurchasesItem from "../Components/UI/GroupPurchasesItem";
import GameActivity from "../Config/GameActivity";
import ArrayTool from "../Utils/ArrayTool";
import { BanquetTeamBuyTbl } from "../tblDataManager/BanquetTeamBuyTbl";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/BanquetWindow")
export default class BanquetWindow extends BaseWindow {
    @property(cc.Prefab) rankPrefab: cc.Prefab = null;
    @property(cc.ScrollView) rankScrollView: cc.ScrollView = null;
    @property(cc.Node) rankContent: cc.Node = null;

    @property([cc.Node]) foods: cc.Node[] = [];

    @property(cc.Sprite) activeItem: cc.Sprite = null;

    @property(cc.Button) rankBtn: cc.Button = null;
    @property(cc.Button) shopBtn: cc.Button = null;
    @property(cc.Button) taskBtn: cc.Button = null;
    @property(cc.Button) exchangeBtn: cc.Button = null;
    @property(cc.Button) closeBtn: cc.Button = null;

    @property(cc.ProgressBar) progress: cc.ProgressBar = null;
    @property(cc.Label) lvTip: cc.Label = null;
    @property(cc.Label) itemName: cc.Label = null;
    @property(cc.Label) exp: cc.Label = null;

    @property(cc.Label) timeLabel: cc.Label = null;
    @property(cc.Label) curMyRank: cc.Label = null;
    @property(cc.Label) curMyPoint: cc.Label = null;
    @property(cc.Label) integration: cc.Label = null;
    @property(cc.Label) todayRemain: cc.Label = null;
    @property(cc.Node) labelRoot: cc.Node = null;
    @property(cc.Node) labelNodeClone: cc.Node = null;
    @property(GroupPurchasesItem) groupPurchasesItem: GroupPurchasesItem = null;
    // @property(cc.Node) entranceNode: cc.Node = null;//秒杀入口
    rankInfoItems: TowerchallengeInfoListItem[] = [];

    private GPTbl: BanquetTeamBuyTbl = null

    myRank: number = -1;
    private endTime: number = 0;
    private taskEndTime: number = 0;

    onShown(args?: [{}]) {
        this.groupPurchasesItem.node.opacity = 0
        this.endTime = BanquetManager.s_instance.getEndTime()
        this.taskEndTime = BanquetManager.s_instance.getTaskEndTime()
        this.schedule(this.updateTime, 1, cc.macro.REPEAT_FOREVER, 0);
        this.refBanquetInfo()
        this.onItemAddPress()
        this.checkRedDot()
        this.refRank()
        this.schedule(this.refRank, 60 * 15, cc.macro.REPEAT_FOREVER)

        this.groupPurchasesItem.node.opacity = 0
        this.schedule(this.updataBanquet, 1, cc.macro.REPEAT_FOREVER)
    }

    updataBanquet() {
        let tbls: BanquetTeamBuyTbl[] = ArrayTool.ObjectToArray(
            GameDataManager.s_instance.getConfigPool().getAllBanquetTeamBuyTbl()
        );
        let tbl: BanquetTeamBuyTbl = null
        let notOpen: boolean = false
        //遍历列表
        for (let i = 0; i < tbls.length; i++) {
            const element = tbls[i];
            if (Date.parse(element.OpenTime) < GameDataManager.s_instance.getPerformTime() && GameDataManager.s_instance.getPerformTime() < Date.parse(element.EndTime)) {
                tbl = element
                break
            }
        }
        if (!tbl) {
            // for (let i = 0; i < tbls.length; i++) {
            //     const element = tbls[i]
            //     if (GameDataManager.s_instance.getPerformTime() > Date.parse(element.EndTime)) {
            //         tbl = tbls[i]
            //     }
            // }
            let tblsReverse = tbls.reverse()
            for (let i = 0; i < tblsReverse.length; i++) {
                const element: BanquetTeamBuyTbl = tblsReverse[i];
                if (GameDataManager.s_instance.getPerformTime() > Date.parse(element.EndTime)) {
                    break
                }
                tbl = tbls[i]
            }
        }
        if (!tbl || (this.GPTbl && this.GPTbl.id == tbl.id))
            return
        this.GPTbl = tbl
        this.groupPurchasesItem.init({ tbl: tbl, isShowRemainingTime: true }, () => {
            this.groupPurchasesItem.node.opacity = 255
        })
    }

    //打开日历详情
    onEntranceClick() {
        WindowHelper.s_instance.openWnd("BanquetGroupPurchasesWindow", null, [])
    }

    updateTime() {
        this.curMyRank.string = `${LanguageTool.setLabelString('gkey_3891')}:${this.myRank}`
        this.curMyPoint.string = `${LanguageTool.setLabelString('gkey_4436')}:${BanquetManager.s_instance.getintegrationCount()}`
        let now = GameDataManager.s_instance.getPerformTime();
        if (now < this.taskEndTime) {
            this.timeLabel.string = `${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.activity_time)}:${DateTool.formatToDDHHMM(this.taskEndTime - now)}`
        } else if (now < this.endTime) {
            this.timeLabel.string = `${LanguageTool.setLabelString(MultilingualAllCode.Global.common_tip.exchange_time)}:${DateTool.formatToDDHHMM(this.endTime - now)}`
        } else {

        }
    }
    refRank() {
        this.reportIntegrationCount()
            .then(() => {
                this.rankInfoItems.forEach((item, idx) => { item.node.active = false })
                NetworkManager.request('banquet/ranking', {}).then(res => {
                    this.myRank = res.playerRanking
                    this.curMyRank.string = `${LanguageTool.setLabelString('gkey_3891')}:${this.myRank}`
                    this.curMyPoint.string = `${LanguageTool.setLabelString('gkey_4436')}:${BanquetManager.s_instance.getintegrationCount()}`
                    res.topPlayer.forEach((item, idx) => {
                        if (!this.rankInfoItems[idx]) {
                            let nd = cc.instantiate(this.rankPrefab)
                            nd.parent = this.rankContent
                            this.rankInfoItems[idx] = nd.getComponent(TowerchallengeInfoListItem)
                        }
                        this.rankInfoItems[idx].node.active = true
                        this.rankInfoItems[idx].init({ rank: idx + 1, name: item.playerName, lv: item.count })
                    })
                })
            })
    }
    onSelectedClick() {
    }
    onHide() {

    }
    @message([EventName.refBanquetItemAdd])
    refBanquetInfo() {
        let count0 = KnapsackManager.s_instance.getGoodsById(BanquetManager.s_instance.getBanquetConfig().commonItemId)
        let count1 = KnapsackManager.s_instance.getGoodsById(BanquetManager.s_instance.getBanquetConfig().rareItemId)
        this.foods[0].getChildByName('count').getComponent(cc.Label).string = `${count0}`
        this.foods[0].getChildByName('item').active = count0 > 0
        this.foods[0].getChildByName('addBtn').active = count0 <= 0
        this.foods[1].getChildByName('count').getComponent(cc.Label).string = `${count1}`
        this.foods[1].getChildByName('item').active = count1 > 0
        this.foods[1].getChildByName('addBtn').active = count1 <= 0
        let info = BanquetManager.s_instance.getBanquetLvInfo()
        this.lvTip.string = `Lv.${info.Lv}`
        this.itemName.string = `Lv.${info.Lv} ${LanguageTool.setLabelString('gkey_6387')}`
        this.exp.string = `${info.LvOverflow}/${info.NextLvRequire}`
        this.progress.progress = info.LvOverflow / info.NextLvRequire

        let tbl = BanquetManager.s_instance.banquetLvRewardTbls[info.Lv - 1]
        if (tbl) {
            Loader.loadRes('resources/Textures/Dialog/Banquet/' + tbl.Img, cc.SpriteFrame, (img: cc.SpriteFrame) => {
                this.activeItem.spriteFrame = img
            })
        }
        this.todayRemain.string = `${LanguageTool.setLabelString('gkey_3953')}\n${BanquetManager.s_instance.getBanquetConfig().commonItemDailyMax - BanquetManager.s_instance.getTodayRemain()}/${BanquetManager.s_instance.getBanquetConfig().commonItemDailyMax}`
        this.integration.string = `${LanguageTool.setLabelString('gkey_3952')}:${KnapsackManager.s_instance.getGoodsById(BanquetManager.s_instance.getBanquetConfig().integrationId)}`
    }
    onRankRewardClick() {
        WindowHelper.s_instance.openWnd("RankRewardWindow", null, [{ showType: 'RankReward' }]);
    }
    onShopClick() {
        WindowHelper.s_instance.openWnd("ChargeOrigin", null, [{ shopType: 'banquet', defaultPage: 3 }]);
    }
    onTaskClick() {
        WindowHelper.s_instance.openWnd("BanquetTaskWindow", null, []);
    }
    onExchangeClick() {
        WindowHelper.s_instance.openWnd("CommonChargeWindow", null, [{ showType: "Banquet" }]);
    }
    onItemAddClick(_: any, data: string, count: number = 1) {
        if (Number(data) === 1) {
            let ret = BanquetManager.s_instance.addItem('common', count)
            if (ret) {
                this.showAddEff(BanquetManager.s_instance.getBanquetConfig().commonItemScore, count)
            }
            return ret
        } else if (Number(data) === 2) {
            let ret = BanquetManager.s_instance.addItem('rare', count)
            if (ret) {
                this.showAddEff(BanquetManager.s_instance.getBanquetConfig().rareItemScore, count)
            }
            return ret
        }
    }
    showAddEff(num: number, count: number) {
        let nd = cc.instantiate(this.labelNodeClone)
        nd.parent = this.labelRoot
        nd.position = cc.v2(0, 0)
        nd.active = true
        nd.getComponent(cc.Label).string = `+${num * count}`
        cc.tween(nd)
            .delay(1 * 0.25)
            .to(2.3, { position: cc.v2(0, 225), scale: 1.2 })
            .delay(0.3)
            .call(() => {
                nd.removeFromParent()
            })
            .start()
    }
    onItemAddPress() {//模拟一下长按
        this.foods.forEach((nd, idx) => {
            let count = 0;
            let add = () => {
                if (count++ > 0 && count < 110) {
                    if (!this.onItemAddClick(null, (idx + 1).toString(), 10)) {//不知道为什么有长按无法关闭，反正物品消耗完后本次定时器就让它失效
                        count = 10000
                    }
                }
            }
            nd.getChildByName("item").on(cc.Node.EventType.TOUCH_START, () => {
                this.schedule(add, 0.3, 110, 0)
            })
            nd.getChildByName("item").on(cc.Node.EventType.TOUCH_END, () => {
                count = 0;
                this.unschedule(add)
            })
            nd.getChildByName("item").on(cc.Node.EventType.TOUCH_CANCEL, () => {
                count = 0;
                this.unschedule(add)
            })
        })
    }
    onLvRewardClick() {
        WindowHelper.s_instance.openWnd("RankRewardWindow", null, [{ showType: 'LvReward' }]);
    }
    onRuleClick() {
        WindowHelper.s_instance.openWnd("CommonRule", null, ["Banquet"]);
    }
    reportIntegrationCount() {
        return NetworkManager.request('banquet/report', { count: BanquetManager.s_instance.getintegrationCount() })
    }
    @message([EventName.refBanquetTaskState])
    checkRedDot() {
        this.taskBtn.node.getChildByName('redTip').active = BanquetManager.s_instance.getMissionList().some(task => LvMissionDataHelper.getState(task) === MissionState.FINISH)
    }
}
