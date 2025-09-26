import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseComp from "../../Framework/UI/BaseComp";
import Loader from "../../Utils/Loader";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";


const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceMakeLockItem extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Node)
    tipesLbl: cc.Node = null;

    @property(cc.Node)
    container: cc.Node = null;

    @property([cc.Color])
    colors: cc.Color[] = [];

    @property(cc.Label)
    orderCountLbl: cc.Label = null;

    @property(cc.Node)
    orderTipsNode: cc.Node = null;


    private FormulaId: number;

    init(id: number) {
        this.FormulaId = id;
        let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
        if (tbl) {
            Loader.loadMaterialImg(tbl.Image, (spr: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = spr;
            })

            this.container.removeAllChildren();

            if (tbl.FacilityLevel[0] > 0) {
                let facility = GameDataManager.s_instance.getConfigPool().getFacilityTblById(tbl.FacilityLevel[0]);
                let lb = cc.instantiate(this.tipesLbl);
                this.container.addChild(lb);
                lb.getComponent(cc.Label).string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MakeLockTips0, [facility.Name, tbl.FacilityLevel[1].toString()]);
                lb.color = RaceData.s_instance.getManager("Facility").getFacilityLevel(tbl.FacilityLevel[0]) >= tbl.FacilityLevel[1] ? this.colors[1] : this.colors[0];
            }

            let orderCount = RaceData.s_instance.getManager("Order").getCountByFormulaId(this.FormulaId);
            if (orderCount == 0) {
                this.orderCountLbl.node.active = false;
                this.orderTipsNode.active = false;
            } else {
                this.orderCountLbl.node.active = true;
                this.orderTipsNode.active = true;
                this.orderCountLbl.string = orderCount.toString();
            }
        } else {
            console.error("MakeLockItem not Find Id " + id);
        }
    }

    onClick() {
    }
}