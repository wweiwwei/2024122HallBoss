import EmployeeManager from "../../../DataManager/EmployeeManager";
import BaseComp from "../../../Framework/UI/BaseComp";

const {ccclass, property} = cc._decorator;

@ccclass
export default class EmployeeListItemAssemble extends BaseComp {

    @property(cc.ProgressBar)
    breakUpProgress:cc.ProgressBar = null;

    @property(cc.Label)
    current:cc.Label = null;

    @property(cc.Label)
    max:cc.Label = null;

    @property(cc.Node)
    redNode:cc.Node = null;

    init(id:number){
        const data = EmployeeManager.s_instance.getEmployeeExpDataById(id);
        if(data.breakLevel===0){
            this.node.active = true;
            const require = data.getAssembleRequire();
            this.max.string = "/"+require;
            this.current.string = data.frag.toString();
            this.redNode.active = data.frag>=require;
            this.breakUpProgress.progress = data.frag/require;
        }else{
            this.node.active = false;
        }
    }

}
