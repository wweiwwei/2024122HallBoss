import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import ChallengePassManager from "../../Scripts/DataManager/ChallengePassManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import TowerChallengeManager from "../../Scripts/DataManager/TowerChallengeManager";
import { CLICKLOCK } from "../../Scripts/Framework/Decorator";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import DateTool from "../../Scripts/Utils/DateTool";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/HangupRewardWindow")
export default class HangupRewardWindow extends BaseWindow {

    @property(cc.Prefab) ItemPrefab: cc.Prefab = null;

    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Node) tip: cc.Node = null;
    @property(cc.Label) time: cc.Label = null;
    @property(cc.Button) recvBtn: cc.Button = null;
    private knapsackListItem: KnapsackListItem[] = [];
    private mode: 'towerchallenge' | 'challengepass' = 'towerchallenge';
    onShown([args]) {
        this.mode = args.mode
        this.refItem()
        this.updateHangup()
        this.schedule(this.updateHangup, 1, cc.macro.REPEAT_FOREVER)
        this.schedule(this.refItem, 5, cc.macro.REPEAT_FOREVER)
    }
    getHangupData() {
        if (this.mode === 'towerchallenge') {
            return TowerChallengeManager.s_instance.getHangupData()
        } else if (this.mode === 'challengepass') {
            return ChallengePassManager.s_instance.getHangupData()
        }
    }
    getHangupReward() {
        if (this.mode === 'towerchallenge') {
            return TowerChallengeManager.s_instance.getHangupReward()
        } else if (this.mode === 'challengepass') {
            return ChallengePassManager.s_instance.getHangupReward()
        }
    }
    receieveHangupReward() {
        if (this.mode === 'towerchallenge') {
            return TowerChallengeManager.s_instance.receieveHangupReward()
        } else if (this.mode === 'challengepass') {
            return ChallengePassManager.s_instance.receieveHangupReward()
        }
    }
    updateHangup() {
        let info = this.getHangupData()
        if (info.settlementLv === 0) {
            this.time.string = `00:00:00`
        }
        else {
            let now = GameDataManager.s_instance.getPerformTime()
            let interval = Math.min(now - info.startTime, DateTool.OneDay)
            this.time.string = DateTool.formatMillisecondTohhmmss(interval)
        }
        if (Object.keys(info.fixedReawrdList).length === 0) {
            this.tip.active = true
            this.scrollView.node.active = false
        } else {
            this.tip.active = false
            this.scrollView.node.active = true
        }
    }
    refItem() {
        let items = this.getHangupReward()
        this.knapsackListItem.forEach(item => item.node.active = false)
        items.forEach((item, idx) => {
            if (!this.knapsackListItem[idx]) {
                let nd = cc.instantiate(this.ItemPrefab)
                nd.active = true
                let comp = nd.getComponent(KnapsackListItem)
                this.knapsackListItem[idx] = comp
                nd.parent = this.content
            }
            this.knapsackListItem[idx].init(item.id, item.count)
            this.knapsackListItem[idx].node.active = true
        })
        this.recvBtn.interactable = items.length > 0
    }
    @CLICKLOCK(0.5, true)
    onRecieveClick() {
        this.receieveHangupReward()
        this.refItem()
        if (this.mode === 'towerchallenge') {
            Dispatcher.dispatchEvent(EventName.refTowerReward)
        } else if (this.mode === 'challengepass') {
            Dispatcher.dispatchEvent(EventName.refChallengePassHangupReward)
        }
    }
    onHide() {
        this.unschedule(this.updateHangup)
        this.unschedule(this.refItem)
    }

    initOnLoad(): void {

    }
}
