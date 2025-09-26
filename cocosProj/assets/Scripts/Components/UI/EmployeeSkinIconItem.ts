
import EventName from "../../Config/EventName";
import GameDef from "../../Config/GameDef";
import { EmployeeExp } from "../../DataManager/EmployeeManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { EmployeeEntity } from "../../Entity/EmployeeEntity";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/EmployeeSkinIconItem")
export default class EmployeeSkinIconItem extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Sprite)
    frameSp: cc.Sprite = null;

    @property(cc.Sprite)
    quality: cc.Sprite = null;

    @property([cc.Node])
    stars: cc.Node[] = [];

    @property(cc.Node)
    useNode: cc.Node = null;

    private employeeId: number = 0;
    private _expData: EmployeeExp | EmployeeEntity;
    private _isUse: boolean = false;
    private _isCloseParent: boolean = false;

    init(id: number, star = 0, expData: EmployeeExp | EmployeeEntity, _isUse: boolean, isCloseParent: boolean = false) {
        this._isCloseParent = isCloseParent;
        this.employeeId = id;
        this._expData = expData;
        this._isUse = _isUse;
        this.frameSp.node.color = cc.Color.WHITE;
        this.iconSp.node.opacity = 255;
        let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrame(id);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityChar(id);
        Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
            if (this.iconSp) {
                this.iconSp.spriteFrame = sp;
            }
        });
        this.stars.forEach((node, index) => {
            node.active = star > index;
        })

        this.useNode.active = _isUse;
    }

    limestone() {
        // this.iconSp.node.color = cc.Color.BLACK;
        // this.iconSp.node.opacity = 145;
        this.iconSp.setMaterial(0, GlobalResource.getGreyMaterial());
    }

    onUseSkinIdClicked() {
        if (GameDef.SystemInclude.serverSettlement) {
            // todo 换皮肤逻辑
            // if (this._isUse) {
            //     return;
            // }
            // this._expData.setId(this.employeeId);
            // if (this._isCloseParent) {
            //     this._expData.initSpecial();
            //     this._expData.resetStar();
            // }
            // Dispatcher.dispatchEvent(EventName.refEmploySkin, [this.employeeId]);
            // Dispatcher.dispatchEvent(EventName.refEmployee);
        } else {
            const e = this._expData as EmployeeExp
            if (this._isUse) {
                return;
            }
            e.setId(this.employeeId);
            if (this._isCloseParent) {
                e.initSpecial();
                e.resetStar();
            }
            Dispatcher.dispatchEvent(EventName.refEmploySkin, [this.employeeId]);
            Dispatcher.dispatchEvent(EventName.refEmployee);
        }
    }

}