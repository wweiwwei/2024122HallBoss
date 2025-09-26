import KnapsackListItem from "../../Components/UI/Knapsack/KnapsackListItem";
import GameDataManager from "../../DataManager/GameDataManager";
import BaseWindow from "../../Framework/UI/BaseWindow";
import RaceData from "../Data/RaceData";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/RaceKnapsackWindow")
export default class RaceKnapsackWindow extends BaseWindow {

    @property(cc.Prefab)
    ItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    contentNode: cc.Node = null;

    @property([cc.Toggle])
    toggles: cc.Toggle[] = [];

    @property([cc.Node])
    redDot: cc.Node[] = [];

    onShown(args?: any[]) {
        this.onToggleEvent(this.toggles[0], 0);
        this.redDot.forEach(node => node.active = false);
    }

    onHide() {
    }

    onToggleEvent(toggle: cc.Toggle, data) {
        this.contentNode.removeAllChildren();
        if (data == 0) {
            this.showItemStorage();
        } else if (data == 1) {
            this.showCollectionStorage();
        }
    }

    showItemStorage() {
        const StorageData = RaceData.s_instance.getManager("Knapsack").getAllGoods();
        const idList = Object.keys(StorageData);
        idList.forEach((id) => {
            const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(Number(id));
            if (Math.floor(StorageData[id]) > 0 && tbl.Type !== 1) {
                const item = cc.instantiate(this.ItemPrefab);
                item.getComponent(KnapsackListItem).init(Number(id), Math.floor(StorageData[id]));
                this.contentNode.addChild(item);
            }
        })
    }

    showCollectionStorage() {
        const StorageData = RaceData.s_instance.getManager("Knapsack").getAllGoods();
        const idList = Object.keys(StorageData);
        idList.forEach((id) => {
            const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(Number(id));
            if (Math.floor(StorageData[id]) > 0 && tbl.Type === 1) {
                const item = cc.instantiate(this.ItemPrefab);
                item.getComponent(KnapsackListItem).init(Number(id), Math.floor(StorageData[id]));
                this.contentNode.addChild(item);
            }
        })
    }

    onClose() {
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceKnapsack);
    }
}
