import PeakArenaTrialRankListItem from "../../../Scripts/Components/UI/Arena/PeakArenaTrialRankListItem";
import { PeakArenaTrialRank } from "../../../Scripts/DataManager/NetworkManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/PeakArenaTrialRankWindow")
export default class PeakArenaTrialRankWindow extends BaseWindow {
    @property(cc.Node) scrollNode: cc.Node = null;
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Prefab) PeakArenaTrialRankListItemPrefab: cc.Prefab = null;
    private ListItems: PeakArenaTrialRankListItem[] = [];
    onShown(args: [PeakArenaTrialRank]) {
        this.refItems(args[0])
    }
    refItems(data: PeakArenaTrialRank) {
        this.ListItems.forEach((item, idx) => { item.node.active = false })
        data.top.forEach((info, idx) => {
            if (!this.ListItems[idx]) {
                let item = cc.instantiate(this.PeakArenaTrialRankListItemPrefab);
                item.parent = this.contentNode;
                this.ListItems[idx] = item.getComponent(PeakArenaTrialRankListItem)
            }
            this.ListItems[idx].init(info);
            this.ListItems[idx].node.active = true;
        })
    }
    onHide() {

    }
}