import GameDataManager from "../../DataManager/GameDataManager";
import NodePoolManager from "../../DataManager/NodePoolManager";
import { Item } from "../../Entity/Item";
import BaseComp from "../../Framework/UI/BaseComp";
import GetRewardHelper from "../../Helper/GetRewardHelper";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Comps/Effect/GoodsAwards")
export default class GoodsAwards extends BaseComp {
    @property(cc.Sprite)
    icon: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property([cc.SpriteFrame])
    currencySpr: cc.SpriteFrame[] = [];

    @property([cc.SpriteFrame])
    mineRewardSpr: cc.SpriteFrame[] = [];

    @property(cc.Sprite)
    iconSp2: cc.Sprite = null;

    @property(cc.Node)
    frag: cc.Node = null;


    /**
     * 
     * @param id 0代表金币，1代表钻石,2代表奖杯。挖矿物品，0炸弹，1水平激光，2垂直激光，3体力
     * @param count 
     */
    init(id: number, count: number, isMineItem = false, level: number = 0) {
        this.node.opacity = 0;
        this.countLbl.node.active = true;
        this.nameLbl.node.color = new cc.Color().fromHEX("#FFD21C") // 默认颜色
        if (this.frag) {
            this.frag.active = false;
        }

        if (isMineItem) {
            if (id == 3) {
                this.icon.spriteFrame = this.mineRewardSpr[0];
                this.nameLbl.string = MultilingualAllCode.GameDef.MineItemStr.power;
            }
        } else {
            if (id == 0) {
                this.icon.spriteFrame = this.currencySpr[0];
                this.nameLbl.string = MultilingualAllCode.GameDef.Coin;
            } else if (id == 1) {
                this.icon.spriteFrame = this.currencySpr[1];
                this.nameLbl.string = MultilingualAllCode.GameDef.Diamond;
            } else if (id == 2) {
                this.icon.spriteFrame = this.currencySpr[2];
                this.nameLbl.string = MultilingualAllCode.GameDef.Trophy;
            } else {
                let tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);
                const ChestTbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(id);
                let statueItemTbl = GameDataManager.s_instance.getConfigPool().getStatueItemTblById(id);
                if (tbl) {
                    if (tbl.Type == 101) {
                        if (this.frag) {
                            this.frag.active = true;
                        }

                        Loader.loadEmployeeIconImg(tbl.Image, (sp: cc.SpriteFrame) => {
                            this.iconSp2.spriteFrame = sp;
                            this.iconSp2.node.scale = 1.5;
                            this.nameLbl.string = tbl.Name;
                        })
                    } else {
                        if (tbl.Type == 11) {
                            Loader.loadSkinImg(tbl.Image, (sp: cc.SpriteFrame) => {
                                this.icon.spriteFrame = sp;
                                this.nameLbl.string = tbl.Name;
                            }, () => { })
                        } else {
                            Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
                                this.icon.spriteFrame = sp;
                                this.nameLbl.string = tbl.Name;
                            })
                        }
                    }
                } else if (ChestTbl) {
                    Loader.loadTreasureChestImgById(id, (sp: cc.SpriteFrame) => {
                        this.icon.spriteFrame = sp;
                        this.nameLbl.string = ChestTbl.Name;
                    })
                } else if (statueItemTbl) {
                    Loader.loadGodImg(statueItemTbl.Img, (sp: cc.SpriteFrame) => {
                        this.icon.spriteFrame = sp;
                        this.nameLbl.string = statueItemTbl.Name + " Lv." + level;
                        this.countLbl.node.active = false;
                    }, () => {

                    })
                } else {
                    Loader.loadCommonImgWithPromise(id).then(img => {
                        this.icon.spriteFrame = img;
                        this.nameLbl.string = GetRewardHelper.GetItemName(id)
                        this.nameLbl.node.color = Item.getQualityColor(id)
                    })
                }

            }
        }
        this.countLbl.string = "x" + numToString.s_instance.getNumString(count);
        this.node.y = 300;
        cc.tween(this.node)
            .parallel(
                cc.tween().to(0.2, { opacity: 255 })
                    .delay(0.6)
                    .to(0.2, { opacity: 0 })
                    .call(() => {
                        NodePoolManager.s_instance.GoodsAwardEffectNodePool.put(this.node);
                    }),
                cc.tween().by(0.2, { y: 120 })
            )
            .start();
    }

    // @message(EventName.ToastMoveUp)
    // ToastMoveUp() {
    //     cc.tween(this.node).by(0.2, { y: 120 }).start();
    // }
}