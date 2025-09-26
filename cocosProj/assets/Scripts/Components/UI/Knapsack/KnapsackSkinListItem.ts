import EventName from "../../../Config/EventName";
import GameDataManager from "../../../DataManager/GameDataManager";
import SkinManager from "../../../DataManager/SkinManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import WindowName from "../../../Window/WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Make/KnapsackSkinListItem')
export default class KnapsackSkinListItem extends BaseComp {
    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property([cc.SpriteFrame])
    coinImgList: cc.SpriteFrame[] = [];

    @property(cc.Node)
    useNode: cc.Node = null;

    @property(cc.Node)
    replaceNode: cc.Node = null;

    @property(cc.Label)
    descLbl: cc.Label = null;

    @property(cc.Label)
    useText: cc.Label = null;

    @property(cc.Node)
    replaceBtn: cc.Node = null;

    @property(cc.Sprite)
    skinSp: cc.Sprite = null;

    private GoodId: number;
    private index: number;
    private info;
    private tbl;
    private isGlobal: boolean = false;
    /**
     * 初始化
     * @param id 填写0为金币，1为钻石，2为奖杯，其他Id为物品ID，Id超过110000将读取建筑数据
     * @param index 标记
     * 
     */
    init(id: number, index: number, isGlobal: boolean = false) {
        this.GoodId = id;
        this.index = index;
        this.isGlobal = isGlobal;
        const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);

        this.tbl = tbl;

        if (!this.isGlobal) {
            let skinType = SkinManager.s_instance.getSkinType();
            if (id == skinType.forestType) {
                this.iconSp.spriteFrame = this.coinImgList[0];
            } else if (id == skinType.snowType) {
                this.iconSp.spriteFrame = this.coinImgList[1];
            } else if (id == skinType.valentine) {
                this.iconSp.spriteFrame = this.coinImgList[2];
            }
            this.useNode.active = false;
            this.replaceNode.active = false;
            this.setType();
        } else {
            this.replaceNode.active = false;
            // 全局皮肤
            this.useNode.active = !(SkinManager.s_instance.getGlobalSkin().id == id);
        }
        this.setGlobalSkin();
        this.nameLbl.string = tbl.Name;
        this.descLbl.string = tbl.Description;
    }

    @message([EventName.SkinUseUi])
    updateUi() {
        if (!this.isGlobal) {
            let skinType = SkinManager.s_instance.getSkinType();
            if (this.GoodId == skinType.forestType) {
                this.iconSp.spriteFrame = this.coinImgList[0];
            } else if (this.GoodId == skinType.snowType) {
                this.iconSp.spriteFrame = this.coinImgList[1];
            } else if (this.GoodId == skinType.valentine) {
                this.iconSp.spriteFrame = this.coinImgList[2];
            }
            this.useNode.active = false;
            this.replaceNode.active = false;
            this.setType();
        } else {
            this.replaceNode.active = false;
            // 全局皮肤
            this.useNode.active = !(SkinManager.s_instance.getGlobalSkin().id == this.GoodId);
        }
        this.setGlobalSkin();
        this.nameLbl.string = this.tbl.Name;
        this.descLbl.string = this.tbl.Description;
    }

    setGlobalSkin() {
        if (this.isGlobal) {
            // 拥有全局的皮肤
            Loader.loadRes("resources/Textures/Dialog/FacilityDetail/skin/" + this.tbl.Image, cc.SpriteFrame, (res) => {
                this.skinSp.spriteFrame = res;
            });
        } else {
            // 拥有挂饰
            let globalSkinUse = SkinManager.s_instance.getGlobalSkin();
            let globalSkinData = GameDataManager.s_instance.getConfigPool().getMaterialTblById(globalSkinUse.id);
            Loader.loadRes("resources/Textures/Dialog/FacilityDetail/skin/" + globalSkinData.Image, cc.SpriteFrame, (res) => {
                this.skinSp.spriteFrame = res;
            });
        }
    }

    setType() {
        let tData = {
            goodId: this.GoodId,
            index: this.index,
        }

        this.info = SkinManager.s_instance.querySkinInfoById(tData)
        let skinType = SkinManager.s_instance.getSkinType();

        if (this.info.floor == -1) {
            this.useNode.active = true;
        } else {
            this.replaceNode.active = true;
            let floor = Number(this.info.floor) + 1
            this.useText.string = `${MultilingualAllCode.KnapsackSkinListItem.text1} ??value1==${floor}`;
            this.replaceBtn.active = true;
            if (this.GoodId == skinType.classic) {
                this.replaceBtn.active = false;
            }
        }
    }

    onReplaceSkinClicked() {
        let TipStr = MultilingualAllCode.KnapsackSkinListItem.text2;
        WindowHelper.s_instance.openWnd("SkinConfirmWindow", null, [TipStr, () => {
            WindowHelper.s_instance.closeWnd(WindowName.SkinConfirmWindow);
            this.onUseSkinClicked()
        }, null]);
    }

    @CLICKLOCK(0.5)
    onUseSkinClicked() {
        if (!this.isGlobal) {
            WindowHelper.s_instance.openWnd("SkinSelectWindow", null, [this.info, this.tbl, this.GoodId])
        } else {
            // 全局动态皮肤
            let _allGlobalSkinItems = SkinManager.s_instance.getAllGlobalSkinItems();
            for (let i = 0; i < _allGlobalSkinItems.length; i++) {
                if (_allGlobalSkinItems[i].id == this.GoodId) {
                    SkinManager.s_instance.setGlobalSkin(_allGlobalSkinItems[i]);
                    break;
                }
            }
        }
    }

    onItemClicked() {
        if (this.GoodId < 10 || GameDataManager.s_instance.getConfigPool().getMaterialTblById(this.GoodId)) {
            WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.GoodId]);
        }
    }
}
