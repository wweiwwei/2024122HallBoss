import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import BattleObject from "../../Helper/Battle/BattleObject";
import BattleCalculateHelper from "../../Helper/BattleCalculateHelper";
import Loader from "../../Utils/Loader";
const { ccclass, property, menu } = cc._decorator;
@ccclass
export default class RacePreviewIconCopy extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Sprite)
    frameSp: cc.Sprite = null;

    @property(cc.Sprite)
    quality: cc.Sprite = null;

    @property([cc.Node])
    stars: cc.Node[] = [];

    @property(cc.Label)
    nego: cc.Label = null;

    selfNode: cc.Node = null;
    init(obj: BattleObject, selfNode: cc.Node) {
        this.nego.string = BattleCalculateHelper.getBattlePoint(obj).toString();
        this.selfNode = selfNode;
        // if (obj.getUnit().maxLife === 0) {
        //     this.nego.node.parent.active = false;
        // }
        this.frameSp.node.color = cc.Color.WHITE;
        this.iconSp.node.opacity = 255;
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrameByQuality(obj.quality);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(obj.quality);
        Loader.loadEmployeeIconImg(obj.img, (sp: cc.SpriteFrame) => {
            if (this.iconSp) {
                this.iconSp.spriteFrame = sp;
            }
        });
        this.stars.forEach((node, index) => {
            node.active = obj.star > index;
        })
    }

    hideNego() {
        this.nego.node.parent.active = false;
    }

    limestone() {
        this.iconSp.setMaterial(0, GlobalResource.getGreyMaterial());
    }
}