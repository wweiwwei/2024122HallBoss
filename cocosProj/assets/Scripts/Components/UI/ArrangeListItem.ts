import BaseComp from "../../Framework/UI/BaseComp";
import { SkillsTbl } from "../../tblDataManager/SkillsTbl";
import Loader from "../../Utils/Loader";
import UIHelper from "../../Utils/UIHelper";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ArrangeListItem extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    init(tbl: SkillsTbl) {
        this.nameLbl.string = UIHelper.getSkillDesc(tbl);
        Loader.loadSkillImg(tbl.Img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        })
    }

}
