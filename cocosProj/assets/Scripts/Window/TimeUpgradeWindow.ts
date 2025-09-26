import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import { ChargeTbl } from "../../Scripts/tblDataManager/ChargeTbl";
import DateTool from "../../Scripts/Utils/DateTool";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TimeUpgradeWindow extends BaseWindow {
    @property(cc.Node)
    getRewardBtn: cc.Node = null;

    @property(cc.Label)
    timeLabel: cc.Label = null;

    @property(cc.Node)
    itemNodes: cc.Node[] = [];

    @property(cc.Label)
    moneyLabel: cc.Label = null;

    private tbl: ChargeTbl = null;
    private info: { packId: number, endTime: number };

    onShown(args?: any[]) {
        this.info = args[0];
        let val = 2020;
        this.tbl = GameDataManager.s_instance.getConfigPool().getChargeTblById(val);

        this.schedule(() => {
            this.refTime();
        }, 60)
        this.refTime();

        this.getRewardBtn.on(cc.Node.EventType.TOUCH_END, () => {
            this.onGetRewardClick();
        }, this)

        this.moneyLabel.string = this.tbl.PriceLabel;

        this.itemNodes.forEach((m, i) => {
            let id = i * 2;
            let mat_id = this.tbl.Material[id];
            const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(mat_id) || GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(mat_id);
            m.getChildByName("txt2").getComponent(cc.Label).string = 'x' + numToString.s_instance.getNumString(this.tbl.Material[id + 1]);

            Loader.loadCommonById(mat_id, (img: cc.SpriteFrame) => {
                m.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = img;
                if (GameDataManager.s_instance.getConfigPool().getTreasureChestTblById(mat_id)) {
                    m.getChildByName("icon").scale = 100 / img.getOriginalSize().height;
                }
            })
        })
    }

    refTime() {
        if (this.info.endTime === -1) {
            this.timeLabel.string = "";
        } else {
            const now = GameDataManager.s_instance.getPerformTime();
            if (this.info.endTime - now < 0) this.node.active = false;
            this.timeLabel.string = DateTool.formatToDDHHMM(this.info.endTime - now);
        }

    }

    onHide() {
        this.unscheduleAllCallbacks();
    }

    onGetRewardClick() {
        PlayerManager.s_instance.chargeDiamond(this.tbl.id);
    }
}
