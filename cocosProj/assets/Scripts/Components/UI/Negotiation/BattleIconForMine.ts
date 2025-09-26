import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";

const {ccclass, property, menu} = cc._decorator;
@ccclass
@menu("Comps/BattleIconForMine")
export default class BattleIconForMine extends BaseComp {
    @property(cc.Sprite)
    iconSp:cc.Sprite = null;

    @property(cc.Sprite)
    frameSp:cc.Sprite = null;

    @property(cc.Sprite)
    quality:cc.Sprite = null;

    init(id:number){
        let tbl = GameDataManager.s_instance.getConfigPool().getMineMonsterTblById(id);
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrameByQuality(tbl.Quality);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(tbl.Quality);
        Loader.loadEmployeeIconImg(tbl.Img,(sp:cc.SpriteFrame) => {
            if(this.iconSp){
                this.iconSp.spriteFrame = sp;
            }
        });
    }

}