import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import OrderManager from "../../../DataManager/OrderManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import { FacilityTbl } from "../../../tblDataManager/FacilityTbl";
import Loader from "../../../Utils/Loader";
const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu('Comps/Make/MakeTagItem')
export default class MakeTagItem extends BaseComp {
    @property(cc.Toggle)
    toggleComp: cc.Toggle = null;

    @property([cc.Sprite])
    iconSps: cc.Sprite[] = [];

    @property(cc.Node)
    lockNode: cc.Node = null;

    @property(cc.Node)
    redDotNode: cc.Node = null;

    @property(cc.Node)
    autoTimeNode: cc.Node = null;

    private facilityId: number = -1;
    private openRedDot: boolean = true;
    init(id: number = -1, openRedDot = true) {
        this.facilityId = id;
        this.openRedDot = openRedDot
        this.redDotNode.active = false;
        if (id == -1) {
            this.toggleComp.enabled = false;
            this.iconSps.forEach(sp => sp.node.active = false);
            this.lockNode.active = true;
            this.redDotNode.active = false;
            this.autoTimeNode.active = false;
        } else {
            let tbl: FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            Loader.loadMakeTagImg(tbl.TagImg, (res) => {
                this.iconSps[0].spriteFrame = res;
            });

            Loader.loadMakeTagImg(tbl.TagImg + "_grey", (res) => {
                this.iconSps[1].spriteFrame = res;
            });

            // Loader.loadMakeTagImg(tbl.TagImg, (res) => {
            //     this.iconSps[0].spriteFrame = res[0];
            //     this.iconSps[1].spriteFrame = res[1];
            // });
            this.refRedDot();
            this.refAutoMake();
            this.lockNode.active = false;
        }

    }

    @message([EventName.addOrder, EventName.refAutoMake])
    refRedDot() {
        if (this.facilityId != -1 && this.openRedDot) {
            let tbl: FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.facilityId);
            this.redDotNode.active = tbl.Formula.some(id => OrderManager.s_instance.getCountByFormulaId(id) > 0);
        }
    }

    @message(EventName.refAutoMake)
    refAutoMake() {
        if (this.facilityId != -1) {
            let tbl: FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.facilityId);
            this.autoTimeNode.active = tbl.Formula.some(id => {
                for (let item of PropertyManager.s_instance.get("makeVideoData")) {
                    if (item.makeId == id) {
                        return true;
                    }
                }
                return false;
            });
        }
    }

    getId(): number {
        return this.facilityId;
    }
}