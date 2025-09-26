import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import Loader from "../../Utils/Loader";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";

const {ccclass, menu, property} = cc._decorator;
@ccclass
export default class RaceMakeTagItem extends BaseComp {
    @property(cc.Toggle)
    toggleComp:cc.Toggle = null;

    @property([cc.Sprite])
    iconSps:cc.Sprite[] = [];

    @property(cc.Node)
    lockNode:cc.Node = null;

    @property(cc.Node)
    redDotNode:cc.Node = null;

    private facilityId:number = -1;

    init(id:number = -1){
        this.facilityId = id;
        if(id == -1 ){
            this.toggleComp.enabled = false;
            this.iconSps.forEach(sp => sp.node.active = false);
            this.lockNode.active = true;
            this.redDotNode.active = false;
        } else {
           let tbl:FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
           Loader.loadMakeTagImg(tbl.TagImg, (res) => {
            this.iconSps[0].spriteFrame = res;
        });

        Loader.loadMakeTagImg(tbl.TagImg + "_grey", (res) => {
            this.iconSps[1].spriteFrame = res;
        });
           this.refRedDot();
           this.lockNode.active = false;
        }
    }

    @message(RaceEventName.addOrder)
    refRedDot(){
        if(this.facilityId != -1){
            let tbl:FacilityTbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(this.facilityId);
            this.redDotNode.active = tbl.Formula.some(id => RaceData.s_instance.getManager("Order").getCountByFormulaId(id) > 0);
        }
    }

    getId():number{
        return this.facilityId;
    }
}