/**
 * 当前场景只管理场景的缩放
 * 开发者:Dandlly
 */
const { ccclass, property } = cc._decorator;

@ccclass
export default class CopyItem extends cc.Component {
    @property(cc.Node) iconNode: cc.Node = null;
    @property(cc.Label) countLabel: cc.Label = null;

    init(spriteFrame: cc.SpriteFrame) {
        this.iconNode.getComponent(cc.Sprite).spriteFrame = spriteFrame;
    }

    setCount(c: number, isShow: boolean = true) {
        this.countLabel.string = "x" + c.toString()
        if (!isShow)
            this.countLabel.string = ""
    }


}