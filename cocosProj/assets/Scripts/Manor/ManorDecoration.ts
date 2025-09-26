import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorDecoration extends cc.Component {

    init(id: number) {
        const tbl = GTable.getPlantUnlockTblById(id)
        this.node.getChildByName("img").active = false
        Loader.loadManorBuildingImg(tbl.icon).then(img => {
            this.node.getChildByName("img").getComponent(cc.Sprite).spriteFrame = img
            if (tbl.imgOffset[0]) this.node.getChildByName("img").x += tbl.imgOffset[0]
            if (tbl.imgOffset[1]) this.node.getChildByName("img").y += tbl.imgOffset[1]
            this.node.getChildByName("img").active = true
        })
    }

}
