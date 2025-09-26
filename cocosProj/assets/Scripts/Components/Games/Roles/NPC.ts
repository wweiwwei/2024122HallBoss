
import BaseComp from "../../../Framework/UI/BaseComp"

const {ccclass, property, menu} = cc._decorator;
@ccclass
@menu("Comps/Roles/NPC")
export default class NPC extends BaseComp{

    @property(sp.Skeleton)
    spine:sp.Skeleton = null;

    @property([sp.SkeletonData])
    spineDataList:sp.SkeletonData[] = [];


    init(index:number){
        this.spine.skeletonData = this.spineDataList[index];
    }

    setIdle(){
        this.spine.loop = true;
        this.spine.animation = "idle";
    }

    setWalk(){
        this.spine.loop = true;
        this.spine.animation = "walk";
    }

    playBack(){
        this.spine.loop = false;
        this.spine.animation = "unit_back";
    }

    playCome(){
        this.spine.loop = false;
        this.spine.animation = "unit_come";
    }

    playWalk(){
        this.spine.loop = true;
        this.spine.animation = "unit_walk";
    }
}