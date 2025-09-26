import GameDataManager from "../DataManager/GameDataManager";
import BaseComp from "../Framework/UI/BaseComp";

const { ccclass, property } = cc._decorator;

declare global {
    const GlobalResource: GlobalResource;
}

@ccclass
export default class GlobalResource extends BaseComp {

    @property([cc.SpriteFrame])
    EmployeeFrameImgs: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    EmployeeQualityCharImgs: cc.SpriteFrame[] = [];

    @property([cc.Material])
    MaterialList: cc.Material[] = [];

    @property(cc.SpriteFrame)
    PointImg: cc.SpriteFrame = null;

    @property([cc.SpriteFrame])
    ItemFrameImgs: cc.SpriteFrame[] = [];

    @property(cc.SpriteFrame)
    StatueMarginImgList: cc.SpriteFrame[] = [];

    // @property([cc.Color])
    // EmployeeLabelColor:cc.Color[] = [];

    initOnLoad() {
        window["GlobalResource"] = this;
        cc.game.addPersistRootNode(this.node);
    }

    getEmployeeFrame(id: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        return this.getEmployeeFrameByQuality(tbl.Quality);
    }

    getEmployeeQualityChar(id: number) {
        const tbl = GameDataManager.s_instance.getConfigPool().getEmployeeTblById(id);
        return this.getEmployeeQualityCharByQuality(tbl.Quality);
    }

    getEmployeeFrameByQuality(quality: number) {
        return this.EmployeeFrameImgs[quality > 3 ? 3 : quality];
    }

    getPetFrameByQuality(quality: number) {
        return this.EmployeeFrameImgs[quality > 4 ? 4 : quality];
    }

    getEmployeeQualityCharByQuality(quality: number) {
        return this.EmployeeQualityCharImgs[quality];
    }

    getNormalMaterial() {
        return this.MaterialList[0];
    }

    getGreyMaterial() {
        return this.MaterialList[1];
    }

    getPointImg() {
        return this.PointImg;
    }

}
