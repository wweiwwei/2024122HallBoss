import EventName from "../../Config/EventName";
import EmployeeManager, { EmployeeExp } from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import ManorManager, { PetsData } from "../../DataManager/ManorManager";
import { Item } from "../../Entity/Item";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import ToastHelper from "../../Helper/ToastHelper";
import WindowHelper from "../../Helper/WindowHelper";
import { RaceEmployeeExp } from "../../Race/Data/RaceEmployeeManager";
import Loader from "../../Utils/Loader";
import PowerBarForIcon from "./Employee/PowerBarForIcon";

const { ccclass, property } = cc._decorator; // 从 cc._decorator 命名空间中引入 ccclass 和 property 两个装饰器
@ccclass // 使用装饰器声明 CCClass
export default class BattleSelectIconItem extends BaseComp {

    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Sprite) frameSp: cc.Sprite = null;
    @property(cc.Sprite) quality: cc.Sprite = null;
    @property(cc.Node) powerNode: cc.Node = null;
    @property(cc.Prefab) powerBarPrefab: cc.Prefab = null;
    @property(cc.Node) lvNode: cc.Node = null;
    @property(cc.Label) LvTextLabel: cc.Label = null;
    @property(cc.Label) LvLabel: cc.Label = null;
    @property(cc.Node) CheckNode: cc.Node = null;
    @property([cc.Node]) stars: cc.Node[] = [];
    @property(cc.Label) selectedOrder: cc.Label = null;
    @property(cc.Button) itembtn: cc.Button = null;
    @property(cc.Node) redTip: cc.Node = null;
    @property(cc.Label) petStarLevel: cc.Label = null;

    private expData: EmployeeExp | RaceEmployeeExp;
    private powerBar: PowerBarForIcon;
    private itemType: 'emp' | 'pet' = 'emp'
    init(expData: EmployeeExp | RaceEmployeeExp) {
        this.expData = expData;
        this.itemType = 'emp'
        let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrame(expData.getId());
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityChar(expData.getId());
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
            node.active = expData.getStar() > index;
        })
        if (this.itembtn) {
            this.itembtn.enabled = false
        }
    }
    getExpData() {
        return this.expData;
    }
    private petData: PetsData;
    private petOption: {
        cb?: Function, // 点击回调
        detail?: boolean, // 点击展示详情页
        equipCheck?: boolean, // 检查装备情况并二次确认卸下
    } = {}
    initPet(petData: PetsData, option: typeof this.petOption) {
        this.petData = petData
        this.itemType = 'pet'
        this.petOption = option
        let tbl = ManorManager.s_instance.getTblById(this.petData.id)
        Loader.loadRes("Manor/Textures/Icon/animal/" + tbl.Img, cc.SpriteFrame, (res) => {
            this.iconSp.spriteFrame = res;
        })
        this.petStarLevel.node.active = petData.star !== 0
        this.petStarLevel.string = `+${petData.star}`
        this.stars.forEach((node, index) => {
            node.active = false
        })
        this.frameSp.spriteFrame = GlobalResource.getPetFrameByQuality(Item.getQuality(petData.id));
        this.quality.node.active = false
        this.itembtn.enabled = true
        // this.LvLabel.string = '0'
        this.lvNode.active = false
        this.showPetEquip()
    }
    selectedPet(uid: number) {
        this.setCheckNode(uid === this.petData.uniqueId)
    }
    handlerClick(e: cc.Event, data: string) {
        if (this.itemType === 'pet') {
            if (this.petOption.cb) {
                if (this.petOption.equipCheck && !this.petData.isFree()) {
                    WindowHelper.s_instance.openWnd("CommonConfirm", null, [
                        MultilingualAllCode.Manor.releasePet, () => {
                            EmployeeManager.s_instance.getEmployeeExpDataById(this.petData.relationUid).releasePet()
                            this.showPetEquip()
                            this.petOption.cb(this.petData.uniqueId)
                        }
                    ])
                } else {
                    this.petOption.cb(this.petData.uniqueId)
                }
            } else if (this.petOption.detail) {
                WindowHelper.s_instance.openWnd("ManorPetDetailWindow", null, [this.petData, true])
            }
        }
    }
    getPetData() {
        return this.petData;
    }
    @message(EventName.refEmployeePower)
    refPower() {
        if (this.expData) {
            const powerData = this.expData.getPower();
            this.powerBar.init(powerData.currentPower, powerData.maxPower);
        }
    }

    /** 设置选中节点 */
    setCheckNode(active: boolean) {
        this.CheckNode.active = active;
    }

    setSelectedOrder(bShow: boolean, order?: string) {
        this.selectedOrder.node.active = bShow;
        if (order) {
            this.selectedOrder.string = order
        }
    }

    /** 设置选中红点 */
    setRedTip(active: boolean) {
        this.redTip.active = active
    }

    /** 显示宠物装备信息 */
    showPetEquip() {
        if (!this.petData.isFree()) {
            this.lvNode.active = true
            const employeeData = EmployeeManager.s_instance.getEmployeeExpDataById(this.petData.relationUid)
            this.LvTextLabel.node.x = 0
            this.LvTextLabel.string = employeeData.getEmployeeTbl().Name
            this.LvLabel.node.active = false
        } else {
            this.lvNode.active = false
        }
    }
}