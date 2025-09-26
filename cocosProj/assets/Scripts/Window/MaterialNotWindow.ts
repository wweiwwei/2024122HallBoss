import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { ChargeTbl } from "../../Scripts/tblDataManager/ChargeTbl";
import WindowName from "./WindowName";

const ColorArr = ["#79D442", "#41BDFE", "#E984F4", "#F5F142"];
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Window/MaterialNotWindow")
export default class MaterialNotWindow extends BaseWindow {
    @property(cc.Label)
    nameLabel: cc.Label = null;
    @property(cc.Node)
    buyBtn: cc.Node = null;
    public id: number = 0;
    public materialID: number = 0;
    /**
     * 展示
     * @param args 传入id
     */
    onShown(args?: any[]) {
        console.log(args, args[0]);
        this.id = args[0][0].id;
        this.materialID = args[0][0].materialID;
        const ChargeTbls: ChargeTbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(this.id);
        console.log("chargeTbls:", ChargeTbls);
        switch (this.id) {
            case 2011:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[0]);
                break;
            case 2012:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[1]);
                break;
            case 2013:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[2]);
                break;
            case 2014:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[3]);
                break;
            case 2015:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[3]);
                break;
        }
        this.nameLabel.string = ChargeTbls.name;

        this.buyBtn.on(cc.Node.EventType.TOUCH_END, () => {
            this.clickOnBug();
        }, this)
    }

    onHide() {

    }

    /**
     * 点击了购买
     */
    clickOnBug() {
        let index = 0;
        if (this.id == 2012) {
            index = 1;
        } else if (this.id == 2013) {
            index = 2;
        } else if (this.id == 2014) {
            index = 3;
        } else if (this.id == 2015) {
            index = 4;
        }
        WindowHelper.s_instance.closeWnd(WindowName.MaterialNotWindow, () => {
            WindowHelper.s_instance.openWnd("ChargeGiftWindow", null, [index, this.materialID]);
        })
    }

}
