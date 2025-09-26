import KnapsackListItem from "../../Scripts/Components/UI/Knapsack/KnapsackListItem";
import EventName from "../../Scripts/Config/EventName";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { message } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import { ChargeTbl } from "../../Scripts/tblDataManager/ChargeTbl";
import Loader from "../../Scripts/Utils/Loader";

const { ccclass, property, menu } = cc._decorator;
const ColorArr = ["#79D442", "#41BDFE", "#E984F4", "#F5F142"];
@ccclass
@menu("Window/GiftChargeWindow")
export default class GiftChargeWindow extends BaseWindow {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;  // 礼包图片 共5个
    @property(cc.Prefab)
    giftItem: cc.Prefab = null; // 展示Item
    @property(cc.Label)
    nameLabel: cc.Label = null; // 礼包名字
    @property(cc.Label)
    countLabel: cc.Label = null; // 每日限购
    @property(cc.Label)
    showLabel: cc.Label = null; // 展示钱
    @property(cc.Node)
    btnNode: cc.Node = null; //按钮节点
    @property(cc.Node)
    giftParent: cc.Node = null; // 展示父节点
    @property(cc.Label)
    dimLabel: cc.Label = null; // 展示钱
    @property(cc.SpriteFrame)
    dimSf: cc.SpriteFrame[] = [];
    @property(cc.Sprite)
    dimSp: cc.Sprite = null;  // 礼包图片 共5个
    private _giftTbl: ChargeTbl = null;

    onShown(args?: any[]) {
        const giftChargeTbls = PlayerManager.s_instance.getDiamondChargeTbl().filter(tbl => tbl.Type === 4);
        const tb2 = giftChargeTbls[args[0]];
        this._giftTbl = tb2;

        this.btnNode.on(cc.Node.EventType.TOUCH_END, () => {
            this.onGiftChargeClicked(this._giftTbl);
        }, this)

        this.showLabel.string = this._giftTbl.PriceLabel;
        this.dimSp.spriteFrame = this._giftTbl.Price == 6 ? this.dimSf[0] : this.dimSf[1]; // 替换宝石图片
        this.nameLabel.string = this._giftTbl.name.substring(0, this._giftTbl.name.indexOf("礼包"));
        this.dimLabel.string = `x${this._giftTbl.Diamond}`;

        Loader.loadChargeGiftImg(this._giftTbl.PngName, (res) => {
            this.iconSp.spriteFrame = res;
        }, () => { });

        switch (this._giftTbl.id) {
            case 2011:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[0]);
                break;
            case 2012:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[1]);
                break;
            case 2013:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[2]);
                break;
            case 2014:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[3]);
                break;
            case 2015:
                this.nameLabel.node.color = new cc.Color().fromHEX(ColorArr[3]);
                break;
        }

        let awardArr = [];
        // 增加金币
        if (this._giftTbl.Coin > 0) awardArr.push({ id: 0, count: this._giftTbl.Coin });
        // 增加钻石
        if (this._giftTbl.Diamond > 0) awardArr.push({ id: 1, count: this._giftTbl.Diamond });
        // 增加材料
        for (let i = 0; i < this._giftTbl.Material.length; i += 2) {
            let _materisl_id = this._giftTbl.Material[i];
            let _materisl_num = this._giftTbl.Material[i + 1];
            awardArr.push({ id: _materisl_id, count: _materisl_num });
        }

        for (let i = 0; i < awardArr.length; i++) {
            if (awardArr[i].id == 1) continue;
            let _nGift = cc.instantiate(this.giftItem);
            _nGift.parent = this.giftParent;
            _nGift.getChildByName("KnapsackListItem").getComponent(KnapsackListItem).init(awardArr[i].id, awardArr[i].count);
            // _nGift.getChildByName("KnapsackListItem").getChildByName("icon").scale = 1;
            // let _nameLabel = _nGift.getChildByName("showLabel").getComponent(cc.Label);
            // if (awardArr[i].id < 10) {
            //     if (awardArr[i].id == 0) {
            //         _nameLabel.string = MultilingualAllCode.GameDef.Coin + `x${numToString.s_instance.getNumString(awardArr[i].count)}`;
            //     } else if (awardArr[i].id == 1) {
            //         _nameLabel.string = MultilingualAllCode.GameDef.Diamond + `x${numToString.s_instance.getNumString(awardArr[i].count)}`;
            //     } else if (awardArr[i].id == 2) {
            //         _nameLabel.string = MultilingualAllCode.GameDef.Trophy + `x${numToString.s_instance.getNumString(awardArr[i].count)}`;
            //     }
            // } else if (GameDataManager.s_instance.getConfigPool().getMaterialTblById(awardArr[i].id)) {
            //     const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(awardArr[i].id);
            //     _nameLabel.string = `${tbl.Name} x${numToString.s_instance.getNumString(awardArr[i].count)}`;
            // } else {
            //     const tbl = GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(awardArr[i].id);
            //     _nameLabel.string = `${tbl.Name} x${numToString.s_instance.getNumString(awardArr[i].count)}`;
            // }
        }

        this.refCharge();
    }

    onHide() {

    }

    @message(EventName.refcharge)
    refCharge() {
        const shopGiftArr = PlayerManager.s_instance.shopGiftArr;
        // 初始化礼物数据
        this.countLabel.string = ` 每 日 限 购  ( ${3} / 3 )`
        if (shopGiftArr.length > 0) {
            shopGiftArr.forEach(_s => {
                if (_s[0] == this._giftTbl.id) {
                    this.countLabel.string = ` 每 日 限 购  ( ${3 - _s[1]} / 3 )`
                }
            })
        }
    }

    onGiftChargeClicked(index: ChargeTbl) {
        const tb2 = index;
        const giftArr = PlayerManager.s_instance.shopGiftArr;
        let isTrue = false;
        for (let i = 0; i < giftArr.length; i++) {
            if (giftArr[i][0] === tb2.id && giftArr[i][1] >= 3) {
                isTrue = true;
            }
        }

        if (isTrue) {
            console.log("超出");
            ToastHelper.showTip(MultilingualAllCode.Global.toasttip.timetip3);
        } else {
            PlayerManager.s_instance.chargeDiamond(tb2.id);
        }
    }


}
