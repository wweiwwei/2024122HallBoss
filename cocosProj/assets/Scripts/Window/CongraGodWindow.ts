import GodListItem from "../../Scripts/Components/UI/God/GodListItem";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/CongraGodWindow")
export default class CongraGodWindow extends BaseWindow {
    @property(cc.Node) godItemNode: cc.Node = null;
    onShown(args?: any[]) {
        console.log("args[0]:", args[0]);
        console.log("args[1]:", args[1]);
        this.godItemNode.getComponent(GodListItem).init(args[0], args[1]);
    }

    onHide() {

    }

}



