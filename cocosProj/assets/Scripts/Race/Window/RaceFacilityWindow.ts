import GameDataManager from "../../DataManager/GameDataManager";
import NodePoolManager from "../../DataManager/NodePoolManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import { FacilityTbl } from "../../tblDataManager/FacilityTbl";
import RaceFacilityListItem from "../Components/RaceFacilityListItem";
import RaceData from "../Data/RaceData";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const {ccclass, property, menu} = cc._decorator;
@ccclass
@menu("Window/RaceFacilityWindow")
export default class RaceFacilityWindow extends BaseWindow {
    @property(cc.Node)
    containerNode:cc.Node = null;

    @property([cc.Node])
    redDotNodes:cc.Node[] = [];

    @property([cc.Toggle])
    toggles:cc.Toggle[] = [];

    private facilityTbls:Array<FacilityTbl> = [];


    initOnLoad(){
        let tbls = GameDataManager.s_instance.getConfigPool().getAllFacilityTbl();
        Object.keys(tbls).forEach(str => {
            this.facilityTbls.push(tbls[str]);
        })
    }
    
    onShown(args:Array<any>) {
        this.toggles[0].isChecked = true;
        this.onToggleEvent(this.toggles[0], 0);
        this.checkRedDot();
    }

    onToggleEvent(toggle:cc.Toggle, data){
        Dispatcher.dispatchEvent(RaceEventName.FacilityChangeTap);
        let stock = RaceData.s_instance.getManager("Facility").getFacilityStock();
        let workplace = RaceData.s_instance.getManager("Facility").getAllBuildingFacilityId();
        let pool = NodePoolManager.s_instance.getRaceFacilityListNodePool();
        this.recoveryNode();
        this.facilityTbls.sort((a, b) => stock.indexOf(b.id) - stock.indexOf(a.id));
        const builded = this.facilityTbls.filter(tbl=>workplace.indexOf(tbl.id)>-1);
        const canBuild = this.facilityTbls.filter(tbl=>stock.indexOf(tbl.id) > -1);
        const renderTbls = canBuild.concat(builded);
        if(toggle.isChecked){
            let result:Array<string> = []
            for(let i = 0; i < renderTbls.length; ++i){
                let tbl = renderTbls[i];
                if(tbl.Type == 6) continue;
                if(this.getTag(tbl.Type) == data && result.indexOf(tbl.Name) == -1){
                    let node = pool.get();
                    node.name = tbl.id.toString();
                    node.getComponent(RaceFacilityListItem).init(tbl.id);
                    this.containerNode.addChild(node);
                    result.push(tbl.Name);
                } 
            }
        }
    }

    onHide() {
        this.recoveryNode();
    }

    recoveryNode(){
        let pool = NodePoolManager.s_instance.getRaceFacilityListNodePool();
        while(this.containerNode.childrenCount > 0){
            pool.put(this.containerNode.children[0])
        };
    }

    checkRedDot(){
        let stocks = RaceData.s_instance.getManager("Facility").getFacilityStock();
        let map = [];
        stocks.forEach(id => {
            let tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            map.push(this.getTag(tbl.Type));
        })
        for(let i = 0; i < 4; ++i){
            let active = map.indexOf(i) > -1;
            this.redDotNodes[i * 2].active = this.redDotNodes[i * 2 + 1].active = active;
        }
    }

    private getTag(type:number){
        if(type > 2 && type < 6){
            return 3;
        } else {
            return type;
        }
    }

    onClose(){
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceFacility);
    }
}