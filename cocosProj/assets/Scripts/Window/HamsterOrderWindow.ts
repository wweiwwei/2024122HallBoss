import EventName from "../../Scripts/Config/EventName";
import FormulaManager, { OrderType } from "../../Scripts/DataManager/FormulaManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import KnapsackManager from "../../Scripts/DataManager/KnapsackManager";
import OrderManager, { HamsterOrder } from "../../Scripts/DataManager/OrderManager";
import PlayerManager from "../../Scripts/DataManager/PlayerManager";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import { FormulaAttrTbl } from "../../Scripts/tblDataManager/FormulaAttrTbl";
import { MaterialTbl } from "../../Scripts/tblDataManager/MaterialTbl";
import Loader from "../../Scripts/Utils/Loader";
import numToString from "../../Scripts/Utils/numToString";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/HamsterOrderWindow")
export default class HamsterOrderWindow extends BaseWindow {
    @property(cc.Sprite)
    iconSp: cc.Sprite = null;

    @property(cc.Label)
    nameLbl: cc.Label = null;

    @property(cc.Label)
    priceLbl: cc.Label = null;

    @property(cc.Label)
    countLbl: cc.Label = null;

    @property(cc.Label)
    trophyCountLbl: cc.Label = null;

    @property(cc.Label)
    bagLbl: cc.Label = null;

    @property(cc.Node)
    makeBtnNode: cc.Node = null;

    @property(cc.Node)
    deliverBtnNode: cc.Node = null;

    private order: HamsterOrder = null;

    onShown(args?: any[]) {
        let order: HamsterOrder = args[0];
        this.init(order);
    }

    init(order: HamsterOrder) {
        this.order = order;
        let tbl: MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(order.formulaId);
        let attrTbl: FormulaAttrTbl = FormulaManager.s_instance.getFormulaTblById(tbl.id);
        let stock: number = KnapsackManager.s_instance.getGoodsById(tbl.id);
        Loader.loadMaterialImg(tbl.Image, (sp: cc.SpriteFrame) => {
            this.iconSp.spriteFrame = sp;
            this.iconSp.node.scale = 200 / sp.getOriginalSize().height;
        });

        this.nameLbl.string = tbl.Name;
        this.trophyCountLbl.string = numToString.s_instance.getNumString(PlayerManager.s_instance.getTrophyByFormulaId(tbl.id, order.count, OrderType.Hamster));
        this.priceLbl.string = numToString.s_instance.getNumString(FormulaManager.s_instance.getPrice(tbl.id, OrderType.Hamster) * order.count);
        this.countLbl.string = order.count.toString();
        this.bagLbl.string = stock.toString();
        this.makeBtnNode.active = stock < order.count;
        this.deliverBtnNode.active = stock >= order.count;
    }

    onHide() {

    }

    onDeliverBtnClicked() {
        OrderManager.s_instance.finishHamsterOrder(this.order.hamsterId);
        WindowHelper.s_instance.closeWnd(WindowName.HamsterOrder);
    }

    onMakeBtnClicked() {
        WindowHelper.s_instance.closeWnd(WindowName.HamsterOrder);
        Dispatcher.dispatchEvent(EventName.openMakeWnd, [this.order.formulaId]);
    }

    onPrevClick() {
        this.init(OrderManager.s_instance.getPrevHamsterOrder(this.order));
    }

    onNextClick() {
        this.init(OrderManager.s_instance.getNextHamsterOrder(this.order));
    }
}