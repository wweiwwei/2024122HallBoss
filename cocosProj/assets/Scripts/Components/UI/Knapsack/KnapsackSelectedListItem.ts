import KnapsackListItem from "./KnapsackListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Make/KnapsackSelectedListItem')
export default class KnapsackSelectedListItem extends KnapsackListItem {
    @property(cc.Node) selectedIcon: cc.Node = null;
    private item_call: (id: number) => void;
    initEx(param: { id: number, count: number, setZindex?: boolean, numberIsRed?: boolean, playAnim?: boolean, itemType?: number, item_call?: (id: number) => void }) {
        super.init(param.id, param.count, param.setZindex, param.numberIsRed, param.playAnim, param.itemType)
        this.item_call = param.item_call
    }
    setSelectedOrder(bShow: boolean) {
        this.selectedIcon.active = bShow;
    }
    onItemClicked() {
        if (this.item_call) {
            this.item_call(this.GoodId)
        }
        else {
            super.onItemClicked()
        }
    }
}
