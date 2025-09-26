import BaseComp from "../../../Framework/UI/BaseComp";
import BattleObject from "../../../Helper/Battle/BattleObject";
import Loader from "../../../Utils/Loader";
import NodeHelper from "../../../Utils/NodeHelper";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/BattleIcon")
export default class BattleIcon extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Sprite)
    frameSp: cc.Sprite = null;

    @property(cc.Sprite)
    quality: cc.Sprite = null;

    @property(cc.Label)
    LvLabel: cc.Label = null;

    @property(cc.Material)
    GreyMaterial: cc.Material = null;

    @property(cc.Node)
    failNode: cc.Node = null;

    init(data: BattleObject, isLeft: boolean) {
        this.failNode.active = false;
        // let tbl = data.getTbl();
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrameByQuality(data.quality);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(data.quality);
        Loader.loadEmployeeIconImg(data.img, (sp: cc.SpriteFrame) => {
            if (this.iconSp) {
                this.iconSp.spriteFrame = sp;
            }
        });
        // if (isLeft) {
        //     this.LvLabel.string = (data.Level + 1).toString();
        //     this.LvLabel.node.parent.active = true;
        // } else {
        //     this.LvLabel.node.parent.active = false;
        // }
        this.LvLabel.node.parent.active = false;
    }

    setGrey() {
        const sp = this.node.getComponent(cc.RenderComponent);
        if (sp) {
            sp.setMaterial(0, this.GreyMaterial);
        }
        NodeHelper.TraverseAllChild(this.node, (node: cc.Node) => {
            const sp = node.getComponent(cc.RenderComponent);
            if (sp) {
                sp.setMaterial(0, this.GreyMaterial);
            }
        })
        this.failNode.active = true;
    }
}