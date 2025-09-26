import BaseWindow from "../../../Scripts/Framework/UI/BaseWindow";
import Loader from "../../../Scripts/Utils/Loader";

const { ccclass, property } = cc._decorator;

@ccclass
export default class ManorBuildWindow extends BaseWindow {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null

    @property(cc.Label)
    nameLabel: cc.Label = null

    @property(cc.Label)
    descLabel: cc.Label = null

    @property(cc.RichText)
    buffLabel: cc.RichText = null

    @property(cc.Label)
    areaLabel: cc.Label = null

    @property(cc.Label)
    buildTypeLabel: cc.Label = null

    private id: number

    onShown(args?: [number]) {
        this.id = args[0]
        const tbl = GTable.getPlantUnlockTblById(this.id)
        Loader.loadManorBuildingIcon(tbl.icon).then(img => {
            this.iconSp.spriteFrame = img
        })
        this.nameLabel.string = tbl.name
        this.descLabel.string = tbl.description
        this.areaLabel.string = tbl.area.join("*")
        const s = tbl.buffText[0].split("xxx_1")
        if (s.length === 2) {
            // 有xxx_1
            s[2] = s[1]
            s[1] = tbl.buffText[1]
            this.buffLabel.string = s.map((str, i) => {
                if (i === 1) {
                    return `<outline color=#206e28 width=3><color=#94eb63>${str}</color></outline>`
                } else {
                    return `<color=#5C3C2D>${str}</color>`
                }
            }).join("")
        } else {
            // 没有xxx_1
            this.buffLabel.string = `<color=#5C3C2D>${tbl.buffText[0]}</color>`
        }
        // 未处理超过一个xxx_1的情况
        this.buildTypeLabel.string = (() => {
            switch (tbl.Type) {
                case 1:
                case 2:
                case 3:
                    return "gkey_5429"
                case 4:
                    return "gkey_5430"
            }
        })()
    }

    onHide() {

    }

}
