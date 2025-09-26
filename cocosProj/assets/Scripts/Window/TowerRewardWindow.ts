import KnapsackListGroup from "../../Scripts/Components/UI/KnapsackListGroup";
import { ItemData, ItemDataHelper } from "../../Scripts/DataManager/NewBossOrderManager";
import TowerChallengeManager from "../../Scripts/DataManager/TowerChallengeManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ScrollOptimizer from "../../Scripts/Utils/ScrollOptimizer";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/TowerRewardWindow")
export default class TowerRewardWindow extends BaseWindow {

    @property(cc.Prefab) ItemPrefab: cc.Prefab = null;

    @property(cc.ScrollView) scrollView: cc.ScrollView = null;
    @property(cc.Node) content: cc.Node = null;
    @property(cc.Label) title: cc.Label = null;
    @property(cc.Button) recvBtn: cc.Button = null;

    private compList: KnapsackListGroup[] = [];
    private scrollOptimizer: ScrollOptimizer;
    onShown() {
        this.refItem()
    }
    refItem() {
        const tbls = TowerChallengeManager.s_instance.towerChallengeTbls
        let cur = TowerChallengeManager.s_instance.getCurPassLv()
        let recv = TowerChallengeManager.s_instance.getRecievedAward()
        for (let i = 0; i < cur; i++) {
            let tbl = tbls[i];
            let items: ItemData[] = ItemDataHelper.formatItemsFromList(tbl.Item);
            if (!this.compList[i]) {
                let nd = cc.instantiate(this.ItemPrefab)
                nd.parent = this.content
                let comp = nd.getComponent(KnapsackListGroup);
                this.compList[i] = comp
            }
            this.compList[i].init({ items: items, bCheck: recv.includes(i + 1), lv: i + 1 })
        }
        this.recvBtn.interactable = TowerChallengeManager.s_instance.getRemainChallengeRewardInfo().unRecvLv.size > 0;

        if (!this.scrollOptimizer) {
            this.scrollOptimizer = new ScrollOptimizer(this.scrollView.node);
        }
    }
    onRecieveClick() {
        // TowerChallengeManager.s_instance.receieveRemainChallengeReward()
        // this.refItem()
        // Dispatcher.dispatchEvent(EventName.refTowerReward)
    }
    onHide() {

    }

    initOnLoad(): void {

    }
}
