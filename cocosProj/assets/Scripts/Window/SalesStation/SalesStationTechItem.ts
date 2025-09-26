import EventName from "../../../Scripts/Config/EventName";
import GameDataManager from "../../../Scripts/DataManager/GameDataManager";
import SalesStationManager from "../../../Scripts/DataManager/SalesStationManager";
import { message } from "../../../Scripts/Framework/Decorator";
import BaseComp from "../../../Scripts/Framework/UI/BaseComp";
import Loader from "../../../Scripts/Utils/Loader";
import NodeHelper from "../../../Scripts/Utils/NodeHelper";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class SalesStationTechItem extends BaseComp {
    @property(cc.Sprite) iconSp: cc.Sprite = null;
    @property(cc.Node) redDot: cc.Node = null;
    @property(cc.Label) levelLabel: cc.Label = null;

    private id: number;

    init(id: number) {
        this.id = id;
        this.refresh();
    }

    @message(EventName.refSalesStationTech)
    refresh() {
        const lv = SalesStationManager.s_instance.getTechLv(this.id);
        if (lv === 0) {
            NodeHelper.setNodeGray(this.node);
        } else {
            NodeHelper.setNodeNormal(this.node);
        }
        this.levelLabel.string = lv.toString();
        const techTbl = GameDataManager.s_instance.getConfigPool().getSaleStationTechTblById(this.id);
        Loader.loadCollectionImg(techTbl.img, (img: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = img;
        })
        this.redDot.active = SalesStationManager.s_instance.isTechCanUpgrade(this.id);
    }

}



