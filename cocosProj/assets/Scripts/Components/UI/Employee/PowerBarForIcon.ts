import BaseComp from "../../../Framework/UI/BaseComp";
import CalculateTool from "../../../Utils/CalculateTool";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/UI/PowerBar')
export default class PowerBarForIcon extends BaseComp {

    @property([cc.SpriteFrame]) EmotionImg: cc.SpriteFrame[] = [];
    @property(cc.Sprite) EmotionSp: cc.Sprite = null;
    @property(cc.Sprite) BarSp: cc.Sprite = null;
    @property([cc.SpriteFrame]) BarImgs: cc.SpriteFrame[] = [];
    @property(cc.ProgressBar) progressBar: cc.ProgressBar = null;
    @property(cc.Node) arrow: cc.Node = null;
    init(current: number, max: number) {
        const progress = CalculateTool.divide(current, max);
        this.progressBar.progress = current / max;
        this.arrow.active = current < max
        if (progress < 0.33) {
            this.EmotionSp.spriteFrame = this.EmotionImg[0];
            this.BarSp.spriteFrame = this.BarImgs[0];
        } else if (progress < 0.67) {
            this.EmotionSp.spriteFrame = this.EmotionImg[1];
            this.BarSp.spriteFrame = this.BarImgs[1];
        } else {
            this.EmotionSp.spriteFrame = this.EmotionImg[2];
            this.BarSp.spriteFrame = this.BarImgs[2];
        }
    }

}
