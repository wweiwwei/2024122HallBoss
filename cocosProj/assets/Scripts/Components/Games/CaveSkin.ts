
import SkinManager from "../../DataManager/SkinManager";
import BaseComp from "../../Framework/UI/BaseComp";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/CaveSkin")
export default class CaveSkin extends BaseComp {
    @property([cc.SpriteFrame])
    forestImgs: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    snowImgs: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    valentineImgs: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    sp: cc.Sprite = null;

    init(type: number, index: number) {
        let skinType = SkinManager.s_instance.getSkinType()
        if (type == skinType.forestType) {
            this.sp.spriteFrame = this.forestImgs[index];
        } else if (type == skinType.snowType) {
            this.sp.spriteFrame = this.snowImgs[index];
        } else if (type == skinType.valentine) {
            this.sp.spriteFrame = this.valentineImgs[index];
        }
    }

}   