import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const {ccclass, menu, property} = cc._decorator;

@ccclass
@menu('Comps/WishTree/WishTreeSimpleItem')
export default class WishTreeSimpleItem extends BaseComp {

    @property(cc.Sprite)
    QualityBgSp:cc.Sprite = null;

    @property([cc.SpriteFrame])
    QualityBgImg:cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    iconSp:cc.Sprite = null;

    private collectionId:number;

    init(collectionId:number){
        this.collectionId = collectionId;
        this.refresh();
    }

    @message(EventName.refCollection)
    refresh(){
        const tbl = GameDataManager.s_instance.getConfigPool().getCollectionTblById(this.collectionId);
        Loader.loadCollectionImgById(this.collectionId,(img:cc.SpriteFrame)=>{
            this.iconSp.spriteFrame = img;
        })
        this.QualityBgSp.spriteFrame = this.QualityBgImg[tbl.Quality];
    }
    
}
