import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import  { EmployeeExp } from "../../DataManager/EmployeeManager";
import { EmployeeEntity } from "../../Entity/EmployeeEntity";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import PowerBarForIcon from "./Employee/PowerBarForIcon";
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/SelectIconItem")
export default class SelectIconItem extends BaseComp {
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Sprite) frameSp: cc.Sprite = null;
    @property(cc.Sprite) quality: cc.Sprite = null;
    @property(cc.Node) workingNode: cc.Node = null;
    @property(cc.Node) exploringNode: cc.Node = null;
    @property(cc.Node) powerNode: cc.Node = null;
    @property(cc.Prefab) powerBarPrefab: cc.Prefab = null;
    @property(cc.Label) LvLabel: cc.Label = null;
    @property(cc.Node) recommond: cc.Node = null;
    @property(cc.Label) workingLabel: cc.Label = null;
    @property([cc.Node]) stars: cc.Node[] = [];
    @property(cc.Label) selectedOrder: cc.Label = null;
    @property(cc.Node) selectedIcon: cc.Node = null;
    @property(cc.Node) weakGuide: cc.Node = null;
    expData: EmployeeExp | EmployeeEntity;
    private powerBar: PowerBarForIcon;

    init(expData: EmployeeExp | EmployeeEntity) {
        this.expData = expData;
        if (GameDef.SystemInclude.serverSettlement) {
            const e = this.expData as EmployeeEntity
            let tbl = GTable.getEmployeeTblById(e.id);
            this.frameSp.spriteFrame = GlobalResource.getEmployeeFrame(e.id);
            this.quality.spriteFrame = GlobalResource.getEmployeeQualityChar(e.id);
            Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
                if (this && this.iconSp) {
                    this.iconSp.spriteFrame = sp;
                }
            });
            this.powerNode.removeAllChildren();
            const node = cc.instantiate(this.powerBarPrefab);
            this.powerNode.addChild(node);
            this.powerBar = node.getComponent(PowerBarForIcon);
            this.refPower();
            this.LvLabel.string = (expData.level + 1).toString();
            this.stars.forEach((node, index) => {
                node.active = e.star > index;
            })
            this.setFree()
        } else {
            const e = this.expData as EmployeeExp
            let tbl = GTable.getEmployeeTblById(e.getId());
            this.frameSp.spriteFrame = GlobalResource.getEmployeeFrame(e.getId());
            this.quality.spriteFrame = GlobalResource.getEmployeeQualityChar(e.getId());
            Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
                if (this && this.iconSp) {
                    this.iconSp.spriteFrame = sp;
                }
            });
            this.powerNode.removeAllChildren();
            const node = cc.instantiate(this.powerBarPrefab);
            this.powerNode.addChild(node);
            this.powerBar = node.getComponent(PowerBarForIcon);
            this.refPower();
            this.LvLabel.string = (expData.level + 1).toString();
            this.stars.forEach((node, index) => {
                node.active = e.getStar() > index;
            })
            this.setFree()
        }
    }

    getExpData() {
        return this.expData;
    }

    @message(EventName.refEmployeePower)
    refPower() {
        if (GameDef.SystemInclude.serverSettlement) {
            if (this.expData) {
                const e = this.expData as EmployeeEntity
                this.powerBar.init(e.currentPower, e.maxPower);
            }
        } else {
            if (this.expData) {
                const e = this.expData as EmployeeExp
                const powerData = e.getPower();
                this.powerBar.init(powerData.currentPower, powerData.maxPower);
            }
        }
    }

    setFree() {
        this.workingNode.active = false;
        this.exploringNode.active = false;
    }

    setState(bshow = true, stateStr: string) {
        this.workingNode.active = bshow;
        this.workingLabel.string = stateStr;
    }

    setRecommend(active = true) {
        this.recommond.active = active;
    }

    setSelectedOrder(bShow: boolean, order?: string) {
        // this.selectedOrder.node.active = bShow;
        // if (order) {
        //     this.selectedOrder.string = order
        // }
        this.selectedIcon.active = bShow;
    }
    setWeakGuide(bshow: boolean) {
        this.weakGuide.active = bshow
    }
}