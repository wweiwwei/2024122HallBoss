import ManorManager from "../../../DataManager/ManorManager";
import Loader from "../../../Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FacilityDecorationTemplate extends cc.Component {

    init(adormentUid: number) {

        let data = ManorManager.s_instance.getBouquetByUniqueId(adormentUid)
        const tbl = GTable.getManorMakeFormulaTblById(data.id)
        this.node.setContentSize(cc.size(50 * tbl.area[0], 50 * tbl.area[1]))
        Loader.loadRes("Manor/Textures/Icon/bouquet/" + tbl.Img, cc.SpriteFrame, (img) => {
            this.node.getChildByName("img").getComponent(cc.Sprite).spriteFrame = img
        })
        // this.nameLabal.node.color = Item.getQualityColor(data.id)
    }
}
