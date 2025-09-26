import GameDef from "../../../Config/GameDef";
import CollectionManager from "../../../DataManager/CollectionManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import WishTreeSimpleItem from "../WishTree/WishTreeSimpleItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/TreasureChest/ChestReward')
export default class ChestReward extends BaseComp {

    @property(cc.Node)
    RewardNode: cc.Node = null;

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Node)
    ProgressNode: cc.Node = null;

    @property(cc.Label)
    ProgressLabel: cc.Label = null;

    @property(cc.ProgressBar)
    Progress: cc.ProgressBar = null;

    @property(cc.Node)
    canUpgradeNode: cc.Node = null;

    @property(cc.Node)
    newNode: cc.Node = null;

    @property(cc.Label)
    countLabel: cc.Label = null;

    @property([cc.SpriteFrame])
    arrowImgs: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    barImgs: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    arrowSp: cc.Sprite = null;

    @property(cc.Sprite)
    barSprite: cc.Sprite = null;

    @property(cc.Label)
    nameLabel: cc.Label = null;

    @property([cc.SpriteFrame])
    currencyImgs: cc.SpriteFrame[] = [];

    @property(cc.Prefab)
    wishTreeSimpleItemPrefab: cc.Prefab = null;

    @property(cc.Node)
    wishTreeSimpleItemContainer: cc.Node = null;

    @property(cc.Sprite)
    iconSp2: cc.Sprite = null;

    @property(cc.Node)
    frag: cc.Node = null;

    init(data: { id: number, count: number }) {
        cc.tween(this.node).by(GameDef.chestRewardAnim.OpenDuration, { y: GameDef.chestRewardAnim.OpenY }, { easing: GameDef.chestRewardAnim.EndEasingType }).start();
        const materialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(data.id);
        const collectionTbl = GameDataManager.s_instance.getConfigPool().getCollectionTblById(data.id);
        this.ProgressNode.active = false;
        this.newNode.active = false;
        this.countLabel.string = 'x' + numToString.s_instance.getNumString(data.count);
        if (this.frag) {
            this.frag.active = false;
        }
        if (data.id < 10) {
            this.iconSp.spriteFrame = this.currencyImgs[data.id];
            if (data.id === 0) {
                this.nameLabel.string = MultilingualAllCode.GameDef.Coin;
            } else if (data.id === 1) {
                this.nameLabel.string = MultilingualAllCode.GameDef.Diamond;
            } else if (data.id === 2) {
                this.nameLabel.string = MultilingualAllCode.GameDef.Trophy;
            }
        } else if (materialTbl) {
            // console.log("materialTbl", materialTbl.Type);
            // console.log("materialTbl", materialTbl.Image);
            if (this.frag) {
                this.frag.active = true;
            }
            if (materialTbl.Type == 101) {
                Loader.loadEmployeeIconImg(materialTbl.Image, (img: cc.SpriteFrame) => {
                    this.iconSp2.spriteFrame = img;
                    this.iconSp.node.scale = 1.5;
                })
            } else {
                if (materialTbl.Type == 11) {
                    Loader.loadSkinImg(materialTbl.Image, (img: cc.SpriteFrame) => {
                        this.iconSp.spriteFrame = img;
                        this.iconSp.node.scale = 200 / img.getOriginalSize().height;
                    }, () => { })
                } else {
                    Loader.loadMaterialImgById(data.id, (img: cc.SpriteFrame) => {
                        this.iconSp.spriteFrame = img;
                        this.iconSp.node.scale = 200 / img.getOriginalSize().height;
                    })
                }
            }

            this.nameLabel.string = materialTbl.Name;
        } else {
            this.canUpgradeNode.active = false;
            // Loader.loadCollectionImgById(data.id,(img:cc.SpriteFrame)=>{
            //     this.iconSp.spriteFrame = img;
            // })
            this.iconSp.node.active = false;
            const wishTreeItem = cc.instantiate(this.wishTreeSimpleItemPrefab);
            this.wishTreeSimpleItemContainer.addChild(wishTreeItem);
            wishTreeItem.getComponent(WishTreeSimpleItem).init(data.id);
            this.ProgressNode.active = true;
            this.nameLabel.string = collectionTbl.Name;
            const exp = CollectionManager.s_instance.getCollectionExp(data.id);
            const require = exp.getUpgradeRequire();
            if (require === -1) {
                this.arrowSp.spriteFrame = this.arrowImgs[1];
                this.barSprite.spriteFrame = this.barImgs[1];
                this.ProgressLabel.string = `${exp.exp}/MAX`;
                this.Progress.progress = 1;
            } else {
                this.ProgressLabel.string = `${exp.exp}/${require}`;
                this.Progress.progress = (exp.exp) / require;
                if (exp.lv === 0 && exp.exp === 0) {
                    this.newNode.active = true;
                }
                if (exp.exp >= require) {
                    this.canUpgradeNode.active = true;
                    this.arrowSp.spriteFrame = this.arrowImgs[1];
                    this.barSprite.spriteFrame = this.barImgs[1];
                } else {
                    this.arrowSp.spriteFrame = this.arrowImgs[0];
                    this.barSprite.spriteFrame = this.barImgs[0];
                }
            }
        }
    }

}
