import BaseComp from "../../Framework/UI/BaseComp";
import WindowHelper from "../../Helper/WindowHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManufactureControl extends BaseComp {

    @property(cc.Node)
    manufactureListContainer: cc.Node = null;

    @property(cc.Prefab)
    manufactureListPrefab: cc.Prefab = null;

    private manufactureListNode: cc.Node = null;

    initOnLoad() {
        const node = cc.instantiate(this.manufactureListPrefab);
        this.manufactureListContainer.children[0].addChild(node);
        this.manufactureListNode = this.manufactureListContainer.children[0];
    }

    openMakeWnd(id: number) {
        WindowHelper.s_instance.openWnd("Make", null, [this.manufactureListNode, id]);
    }


}