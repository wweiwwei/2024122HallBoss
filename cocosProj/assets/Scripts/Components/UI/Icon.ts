import GameDataManager from "../../DataManager/GameDataManager";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/Icon")
export default class Icon extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Sprite)
    frameSp: cc.Sprite = null;

    @property(cc.Sprite)
    quality: cc.Sprite = null;

    @property([cc.Node])
    stars: cc.Node[] = [];

    init(id: number, star = 0) {
        this.frameSp.node.color = cc.Color.WHITE;
        this.iconSp.node.opacity = 255;
        let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrame(id);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityChar(id);
        Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
            if (this.iconSp) {
                this.iconSp.spriteFrame = sp;
            }
        });
        this.stars.forEach((node, index) => {
            node.active = star > index;
        })
    }

    limestone() {
        // this.iconSp.node.color = cc.Color.BLACK;
        // this.iconSp.node.opacity = 145;
        this.iconSp.setMaterial(0, GlobalResource.getGreyMaterial());
    }

    normalLimestone() {
        this.iconSp.setMaterial(0, GlobalResource.getNormalMaterial());
    }


}