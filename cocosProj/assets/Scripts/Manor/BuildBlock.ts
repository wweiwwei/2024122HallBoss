const { ccclass, property } = cc._decorator;

@ccclass
export default class BuildBlock extends cc.Component {

    @property([cc.Color])
    blockColor: cc.Color[] = []

    @property(cc.Node)
    blockNode: cc.Node = null

    /** 0默认，1可以建造，2不可建造，hide隐藏格子 */
    setColor(colorIndex: 0 | 1 | 2 | "hide") {
        if (colorIndex === "hide") {
            this.node.opacity = 0
        } else {
            this.node.opacity = 120
            this.blockNode.color = this.blockColor[colorIndex]
        }
    }

}
