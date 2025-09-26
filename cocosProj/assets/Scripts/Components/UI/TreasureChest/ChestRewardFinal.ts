import GameDef from "../../../Config/GameDef";
import CollectionManager from "../../../DataManager/CollectionManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import WishTreeSimpleItem from "../WishTree/WishTreeSimpleItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/TreasureChest/ChestRewardFinal')
export default class ChestRewardFinal extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Node)
    newNode: cc.Node = null;

    @property(cc.Label)
    countLabel: cc.Label = null;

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
        // cc.tween(this.node).by(1,{y:800}).start();
        if (this.frag) {
            this.frag.active = false;
        }
        const materialTbl = GTable.getMaterialTblById(data.id);
        this.newNode.active = false;
        this.countLabel.string = 'x' + numToString.s_instance.getNumString(data.count);
        if (data.id < 10) {
            this.iconSp.spriteFrame = this.currencyImgs[data.id];
        } else if (materialTbl) {
            if (materialTbl.Type == 101) {
                if (this.frag) {
                    this.frag.active = true;
                }
                Loader.loadEmployeeIconImg(materialTbl.Image, (img: cc.SpriteFrame) => {
                    this.iconSp2.spriteFrame = img;
                    this.iconSp2.node.scale = 1.5;
                })
            } else {
                if (materialTbl.Type === 11) {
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

        } else {
            // Loader.loadCollectionImgById(data.id,(img:cc.SpriteFrame)=>{
            //     this.iconSp.spriteFrame = img;
            // })
            this.iconSp.node.active = false;
            const wishTreeItem = cc.instantiate(this.wishTreeSimpleItemPrefab);
            this.wishTreeSimpleItemContainer.addChild(wishTreeItem);
            wishTreeItem.getComponent(WishTreeSimpleItem).init(data.id);
            const exp = GameDef.SystemInclude.serverSettlement ? GModel.collection.getCollectionExp(data.id) : CollectionManager.s_instance.getCollectionExp(data.id);
            if (exp.lv === 0 && exp.exp === 0) {
                this.newNode.active = true;
            }
        }
    }

}
