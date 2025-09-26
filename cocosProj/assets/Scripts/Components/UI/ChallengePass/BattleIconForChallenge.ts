import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import { TowerMonsterTbl } from "../../../tblDataManager/TowerMonsterTbl";
import Loader from "../../../Utils/Loader";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/BattleIconForChallenge")
export default class BattleIconForChallenge extends BaseComp {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Sprite)
    frameSp: cc.Sprite = null;

    @property(cc.Sprite)
    quality: cc.Sprite = null;

    @property(cc.Node)
    bg: cc.Node = null;

    init(id: number) {
        let tbl = GameDataManager.s_instance.getConfigPool().getChallengePassMonsterTblById(id) || GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        this.frameSp.spriteFrame = GlobalResource.getEmployeeFrameByQuality(tbl.Quality);
        this.quality.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(tbl.Quality);
        Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
            if (this.iconSp) {
                this.iconSp.spriteFrame = sp;
            }
        });
    }

    commonReadyFightInit(iconInfo: number | TowerMonsterTbl) {
        if (typeof iconInfo === "number") {
            let tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(iconInfo);
            this.frameSp.spriteFrame = GlobalResource.getEmployeeFrameByQuality(tbl.Quality);
            this.quality.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(tbl.Quality);
            Loader.loadEmployeeIconImg(tbl.Img, (sp: cc.SpriteFrame) => {
                if (this.iconSp) {
                    this.iconSp.spriteFrame = sp;
                }
            });
        }
        else {
            this.frameSp.spriteFrame = GlobalResource.getEmployeeFrameByQuality(iconInfo.Quality);
            this.quality.spriteFrame = GlobalResource.getEmployeeQualityCharByQuality(iconInfo.Quality);
            Loader.loadEmployeeIconImg(iconInfo.Img, (sp: cc.SpriteFrame) => {
                if (this.iconSp) {
                    this.iconSp.spriteFrame = sp;
                }
            });
        }
    }

    hideBg() {
        this.bg.active = false;
    }

}