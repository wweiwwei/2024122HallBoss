import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const {ccclass, property, menu} = cc._decorator;

@ccclass
@menu('Comps/TreasureChest/Chest')
export default class Chest extends BaseComp {

    @property(sp.Skeleton)
    idleSpine:sp.Skeleton = null;

    @property(sp.Skeleton)
    openSpine:sp.Skeleton = null;

    @property(cc.Node)
    idleNode:cc.Node = null;

    @property(cc.Node)
    openNode:cc.Node = null;

    private id:number;
    
    init(id:number){
        this.id = id;
        const chestTbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(id);
        Loader.loadChestSpine(chestTbl.Img,(img:sp.SkeletonData)=>{
            this.idleSpine.skeletonData = img;
            this.idleSpine.animation = "idle";
            this.idleSpine.loop = false;
            this.openSpine.skeletonData = img;
            this.openSpine.animation = "open3";
            this.openSpine.loop = false;
            this.showOpen();
        })
    }

    showIdle(){
        this.idleNode.active = true;
        this.openNode.active = false;
        this.idleSpine.animation = "idle";
        this.idleNode.getComponent(cc.Animation).play();
    }

    showOpen(){
        this.idleNode.active = false;
        this.openNode.active = true;
        this.openSpine.animation = "open3";
    }

}
