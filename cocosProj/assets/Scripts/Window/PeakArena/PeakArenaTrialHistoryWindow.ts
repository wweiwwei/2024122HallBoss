import PeakArenaTrialHistoryListItem from "../../../Scripts/Components/UI/Arena/PeakArenaTrialHistoryListItem";
import NetworkManager, { PeakArenaTrialHistory } from "../../../Scripts/DataManager/NetworkManager";
import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/PeakArenaTrialHistoryWindow")
export default class PeakArenaTrialHistoryWindow extends BaseWindow {
    @property(cc.Node) scrollNode: cc.Node = null;
    @property(cc.Node) contentNode: cc.Node = null;
    @property(cc.Prefab) PeakArenaTrialHistoryListItemPrefab: cc.Prefab = null;
    private ListItems: PeakArenaTrialHistoryListItem[] = [];
    onShown(args: [PeakArenaTrialHistory]) {
        this.refInfo()
    }
    refInfo() {
        NetworkManager.request('peakarena/trialHistory', {}).then((data) => {
            this.refItems(data)
        })
    }
    refItems(data: PeakArenaTrialHistory) {
        this.ListItems.forEach((item, idx) => { item.node.active = false })
        data.history.forEach((info, idx) => {
            if (!this.ListItems[idx]) {
                let item = cc.instantiate(this.PeakArenaTrialHistoryListItemPrefab);
                item.parent = this.contentNode;
                this.ListItems[idx] = item.getComponent(PeakArenaTrialHistoryListItem)
            }
            this.ListItems[idx].init(info);
            this.ListItems[idx].node.active = true;
        })
    }
    onHide() {

    }
}