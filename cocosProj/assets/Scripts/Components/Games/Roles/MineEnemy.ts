
import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp"
import Loader from "../../../Utils/Loader";

const {ccclass, property, menu} = cc._decorator;
@ccclass
@menu("Comps/Roles/MineEnemy")
export default class MineEnemy extends BaseComp{

    @property(sp.Skeleton)
    spine:sp.Skeleton = null;

    init(id:number){
        const tbl = GameDataManager.s_instance.getConfigPool().getMineMonsterTblById(id);
        Loader.loadEmployeeSpine(tbl.Img,(data:sp.SkeletonData)=>{
            if(!this.spine)return;
            this.spine.skeletonData = data;
        });
    }

    setIdle(){
        this.spine.animation = "idle";
    }
}