import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/TreasureChest/ChestInBag')
export default class ChestInBag extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Node)
    shadowNode: cc.Node = null;

    @property(cc.Label)
    num: cc.Label = null;

    init(id: number, count: number) {
        this.setCount(count);
        Loader.loadTreasureChestImgById(id, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
            // this.shadowNode.y = -this.iconSp.node.height/2;
        })
    }

    setCount(count: number) {
        this.num.string = count.toString();
    }

    hideCount() {
        this.num.node.active = false;
    }

}
