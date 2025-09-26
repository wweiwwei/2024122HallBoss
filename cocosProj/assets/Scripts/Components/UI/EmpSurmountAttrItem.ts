import BaseComp from "../../Framework/UI/BaseComp";
import PowerBarForIcon from "./Employee/PowerBarForIcon";
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/EmpSurmountAttrItem")
export default class EmpSurmountAttrItem extends BaseComp {
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Node) redtag: cc.Node = null;
    @property(cc.Node) selected: cc.Node = null;
    @property(cc.Label) lv: cc.Label = null;
    private powerBar: PowerBarForIcon;
    private call_back: Function;
    private attrname: string;
    init(args: { Lv: number, maxLv: number, attrname: string, click_call: Function }) {
        this.attrname = args.attrname
        this.call_back = args.click_call
        this.lv.string = `${args.Lv}/${args.maxLv}`
    }

    onclick() {
        if (this.call_back) {
            this.call_back(this.attrname);
        }
    }
    setSelected(name: string) {
        this.selected.active = name === this.attrname
    }
    setRedTag(bactive: boolean) {
        this.redtag.active = bactive
    }
}