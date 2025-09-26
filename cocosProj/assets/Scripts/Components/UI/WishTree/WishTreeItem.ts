import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import CollectionManager from "../../../DataManager/CollectionManager";
import { message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";

const { ccclass, menu, property } = cc._decorator;

@ccclass
@menu('Comps/WishTree/WishTreeItem')
export default class WishTreeItem extends BaseComp {

    @property(cc.ProgressBar)
    ExpProgress: cc.ProgressBar = null;

    @property(cc.Sprite)
    QualityBgSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    QualityBgImg: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Node)
    redDot: cc.Node = null;

    @property(cc.Label)
    LvLabel: cc.Label = null;

    @property(cc.Label)
    progressLabel: cc.Label = null;

    @property(cc.Sprite)
    arrowSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    arrowImgs: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    barSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    barImg: cc.SpriteFrame[] = [];

    @property(cc.Material)
    grayMaterial: cc.Material = null;

    @property(cc.Material)
    normalMaterial: cc.Material = null;

    private collectionId: number;

    init(collectionId: number) {
        this.collectionId = collectionId;
        this.refresh();
    }

    @message(EventName.refCollection)
    refresh() {
        if (GameDef.SystemInclude.serverSettlement) {
            const tbl = GTable.getCollectionTblById(this.collectionId);
            Loader.loadCollectionImgById(this.collectionId, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            })
            this.QualityBgSp.spriteFrame = this.QualityBgImg[tbl.Quality];
            const expData = GModel.collection.getCollectionExp(this.collectionId);
            this.LvLabel.string = expData.lv.toString();
            const isMaxLv = GModel.collection.isMaxLv(expData.id);
            if (isMaxLv) {
                this.redDot.active = false;
                this.barSp.spriteFrame = this.barImg[0];
                this.arrowSp.spriteFrame = this.arrowImgs[0];
                this.ExpProgress.progress = 1;
                this.progressLabel.string = `${expData.exp}/Max`;
            } else {
                const canUpgrade = GModel.collection.canUpgrade(expData.id);
                this.redDot.active = canUpgrade;
                this.barSp.spriteFrame = this.barImg[canUpgrade ? 0 : 1];
                this.arrowSp.spriteFrame = this.arrowImgs[canUpgrade ? 0 : 1];
                const require = GModel.collection.getUpgradeRequire(expData.id);
                this.ExpProgress.progress = expData.exp / require;
                this.progressLabel.string = `${expData.exp}/${require}`;
            }
            if (expData.lv === 0) {
                this.iconSp.setMaterial(0, this.grayMaterial);
            } else {
                this.iconSp.setMaterial(0, this.normalMaterial);
            }
        } else {
            const tbl = GTable.getCollectionTblById(this.collectionId);
            Loader.loadCollectionImgById(this.collectionId, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
            })
            this.QualityBgSp.spriteFrame = this.QualityBgImg[tbl.Quality];
            const expData = CollectionManager.s_instance.getCollectionExp(this.collectionId);
            this.LvLabel.string = expData.lv.toString();
            const isMaxLv = expData.isMaxLv();
            if (isMaxLv) {
                this.redDot.active = false;
                this.barSp.spriteFrame = this.barImg[0];
                this.arrowSp.spriteFrame = this.arrowImgs[0];
                this.ExpProgress.progress = 1;
                this.progressLabel.string = `${expData.exp}/Max`;
            } else {
                const canUpgrade = expData.canUpgrade();
                this.redDot.active = canUpgrade;
                this.barSp.spriteFrame = this.barImg[canUpgrade ? 0 : 1];
                this.arrowSp.spriteFrame = this.arrowImgs[canUpgrade ? 0 : 1];
                const require = expData.getUpgradeRequire();
                this.ExpProgress.progress = expData.exp / require;
                this.progressLabel.string = `${expData.exp}/${require}`;
            }
            if (expData.lv === 0) {
                // this.node.getComponent(cc.RenderComponent).setMaterial(0,this.grayMaterial);
                // NodeHelper.TraverseAllChild(this.node,(node:cc.Node)=>{
                //     const sp = node.getComponent(cc.RenderComponent);
                //     if(sp){
                //         sp.setMaterial(0,this.grayMaterial);
                //     }
                // })
                this.iconSp.setMaterial(0, this.grayMaterial);
            } else {
                // this.node.getComponent(cc.RenderComponent).setMaterial(0,this.normalMaterial);
                // NodeHelper.TraverseAllChild(this.node,(node:cc.Node)=>{
                //     const sp = node.getComponent(cc.RenderComponent);
                //     if(sp){
                //         sp.setMaterial(0,this.normalMaterial);
                //     }
                // })
                this.iconSp.setMaterial(0, this.normalMaterial);
            }
        }
    }

    onClick() {
        WindowHelper.s_instance.openWnd("WishTreeDetail", null, [this.collectionId]);
    }
}
