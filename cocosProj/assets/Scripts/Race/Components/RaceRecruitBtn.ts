import { removeNode } from "../../Components/Games/RecruitBtn";
import GameDataManager from "../../DataManager/GameDataManager";
import { message } from "../../Framework/Decorator";
import BaseComp from "../../Framework/UI/BaseComp";
import { EmployeeTbl } from "../../tblDataManager/EmployeeTbl";
import Loader from "../../Utils/Loader";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "../Window/RaceWindowHelper";
import RaceWindowName from "../Window/RaceWindowName";

const {ccclass, property, menu} = cc._decorator;
@ccclass
@menu("Comps/RaceRecruitBtn")
export default class RaceRecruitBtn extends BaseComp{
    @property(cc.Sprite)
    iconSp:cc.Sprite = null;

    @property(cc.SpriteFrame)
    addSpr:cc.SpriteFrame = null;

    @property(cc.Sprite)
    bgSp:cc.Sprite = null;

    @property([cc.SpriteFrame])
    bgImgs:cc.SpriteFrame[] = [];

    private facilityId:number = -1;

    init(facilityId:number,facilityNode:cc.Node){
        this.facilityId = facilityId;
        let comp = facilityNode.addComponent(removeNode);
        comp.removeNode = this.node;
        this.refreshIcon();
    }

    @message(RaceEventName.refFacilityEmployee)
    refreshIcon(){
        let uniqueId = RaceData.s_instance.getManager("Facility").getEmployeeSlot(this.facilityId);
        if(uniqueId>-1){
            const expData = RaceData.s_instance.getManager("Employee").getEmployeeExpDataById(uniqueId);
            let tbl:EmployeeTbl = null;
            if(expData) tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(expData.getId());
            if(tbl){
                Loader.loadEmployeeIconImg(tbl.Img, (spr:cc.SpriteFrame) =>{
                    this.iconSp.spriteFrame = spr;
                    this.iconSp.node.scale = 50 / spr.getRect().height;
                    this.bgSp.spriteFrame = this.bgImgs[tbl.Quality>3?3:tbl.Quality];
                })
            } else {
                this.iconSp.spriteFrame = this.addSpr;
                this.iconSp.node.scale = 1;
                this.bgSp.spriteFrame = this.bgImgs[0];
            }
        } else {
            this.iconSp.spriteFrame = this.addSpr;
            this.iconSp.node.scale = 1;
            this.bgSp.spriteFrame = this.bgImgs[0];
        }
    }

    onClicked(){
        RaceWindowHelper.s_instance.openWnd(RaceWindowName.RaceArrange, null, [this.facilityId]);
    }
}