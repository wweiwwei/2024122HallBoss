
import BaseComp from "../../../Framework/UI/BaseComp"

const {ccclass, property, menu} = cc._decorator;
@ccclass
@menu("Comps/Roles/Miner")
export default class Miner extends BaseComp{

    @property(sp.Skeleton)
    spine:sp.Skeleton = null;

    playHit(turnLeft:boolean){
        if(turnLeft){
            this.node.scaleX = -1;
        }else{
            this.node.scaleX = 1;
        }
        this.spine.animation = "work";
        this.spine.timeScale = 2;
        this.spine.setCompleteListener(()=>{
            this.spine.animation = "idle";
            this.spine.timeScale = 1;
        })
    }
}