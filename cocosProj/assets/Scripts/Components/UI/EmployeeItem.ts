import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import Icon from "./Icon";

const { ccclass, property } = cc._decorator;

@ccclass
export default class FieldGuideItem extends cc.Component {
    @property(cc.Label) nameLabel: cc.Label = null;
    @property(cc.Node) SeIectIconItem: cc.Node = null;
    @property(cc.Node) limitNode: cc.Node = null;
    @property(cc.Node) uniqueNode: cc.Node = null;
    @property(cc.Node) CheckNode: cc.Node = null;
    private employerId: number = -1;
    private cb_click: Function = null;
    setData(data: EmployeeTbl) {
        const colors = [new cc.Color(44, 255, 145), new cc.Color(44, 204, 255), new cc.Color(188, 128, 218), new cc.Color(255, 219, 75)];
        // this.limitNode.active = data.Unique > 0 && data.ApearWeight === 0;
        // this.uniqueNode.active = data.Unique > 0 && data.ApearWeight > 0;
        this.limitNode.active = false
        this.uniqueNode.active = false
        this.SeIectIconItem.getComponent(Icon).init(data.id);
        this.employerId = data.id
        // 图集遍历
        // if (PropertyManager.s_instance.get("fieldGuideEmployee").indexOf(data.id) == -1) {
        //     this.nameLabel.string = "???";
        //     this.nameLabel.node.removeComponent(cc.LabelOutline);
        //     this.SeIectIconItem.getComponent(Icon).limestone();
        // } else {
        this.nameLabel.string = data.Name;
        this.nameLabel.node.color = colors[data.Quality > 3 ? 3 : data.Quality];
        // }
    }
    setClickCallBack(cb: Function) {
        this.cb_click = cb
    }
    getEmployerId() {
        return this.employerId
    }
    setCheckNode(active: boolean) {
        this.CheckNode.active = active;
    }
    onItemClick() {
        if (this.cb_click) {
            this.cb_click(this.employerId)
        }
    }
}
