import ManorManager from "../../Scripts/DataManager/ManorManager";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { FlowerSkillTbl } from "../../Scripts/tblDataManager/FlowerSkillTbl";
import { PetSkillTbl } from "../../Scripts/tblDataManager/PetSkillTbl";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorSkillItem extends cc.Component {

    @property(cc.Sprite)
    skillBgSp: cc.Sprite = null

    @property(cc.Sprite)
    skillIconSp: cc.Sprite = null

    @property([cc.SpriteFrame])
    skillBgImg: cc.SpriteFrame[] = []

    tbl: PetSkillTbl | FlowerSkillTbl = null
    type: "pet" | "bouquet"

    init(type: "pet" | "bouquet", id: number) {
        this.type = type
        const skillTbl = (() => {
            if (type === "pet") {
                return GTable.getPetSkillTblById(id)
            } else if (type === "bouquet") {
                return GTable.getFlowerSkillTblById(id)
            } else {
                throw `illegal type`
            }
        })()
        this.tbl = skillTbl
        const quality = skillTbl.Quality > 3 ? 3 : skillTbl.Quality
        this.skillBgSp.spriteFrame = this.skillBgImg[quality]
        Loader.loadSkillImg(skillTbl.Img, (img: cc.SpriteFrame) => {
            this.skillIconSp.spriteFrame = img;
            this.skillIconSp.node.scale = 80 / img.getRect().height;
        })
    }

    onClicked() {
        let text = ManorManager.getManorSkillDetailText(this.type, this.tbl.id)
        WindowHelper.s_instance.openWnd("CommonTextWindow", null, [{
            title: "gkey_5751",
            text,
            labelType: "RichText",
        }])
    }
}
