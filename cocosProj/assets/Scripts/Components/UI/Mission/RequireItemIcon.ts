import GameDataManager from "../../../DataManager/GameDataManager";
import BaseComp from "../../../Framework/UI/BaseComp";
import WindowHelper from "../../../Helper/WindowHelper";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Common/ItemIcon')
export default class RequireItemIcon extends BaseComp {

    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property([cc.SpriteFrame])
    coinImgList: cc.SpriteFrame[] = [];

    @property(cc.Node)
    completeNode: cc.Node = null;


    private GoodId: number;

    /**
     * 初始化
     * @param id 填写0为金币，1为钻石，2为奖杯，其他Id为物品ID，超过id超过110000将读取建筑数据
     * @param count 数量
     * 
     */
    init(id: number, count: number, LabelColor?: cc.Color) {
        this.GoodId = id;
        this.countLbl.string = numToString.s_instance.getNumString(count);
        if (LabelColor) {
            this.countLbl.node.color = LabelColor;
        }
        if (id < 10) {
            this.iconSp.spriteFrame = this.coinImgList[id];
            this.iconSp.node.scale = 42 / this.coinImgList[id].getRect().height;
        } else if (id > 110000) {
            const tbl = GameDataManager.s_instance.getConfigPool().getFacilityTblById(id);
            Loader.loadFacilityTagImg(tbl.Image, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
                this.iconSp.node.scale = 75 / img.getRect().height;
            })
            this.countLbl.node.active = false;
        } else {
            const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(id);

            Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
                this.iconSp.spriteFrame = img;
                this.iconSp.node.scale = 42 / img.getRect().height;
            })
        }
    }

    setComplete() {
        this.completeNode.active = true;
    }

    onClick() {
        WindowHelper.s_instance.openWnd("MaterialDetail", null, [this.GoodId]);
    }

}
