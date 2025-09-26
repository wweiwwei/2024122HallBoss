import GameDataManager from "../../DataManager/GameDataManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import BaseWindow from "../../Framework/UI/BaseWindow";
import { MaterialTbl } from "../../tblDataManager/MaterialTbl";
import Loader from "../../Utils/Loader";
import numToString from "../../Utils/numToString";
import RaceData from "../Data/RaceData";
import { RaceOrderType } from "../Data/RaceFormulaManager";
import { RaceHamsterOrder } from "../Data/RaceOrderManager";
import RaceEventName from "../Event/RaceEventName";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const {ccclass, menu, property} = cc._decorator;
@ccclass
@menu("Window/HamsterOrderWindow")
export default class RaceHamsterOrderWindow extends BaseWindow {
    @property(cc.Sprite)
    iconSp:cc.Sprite = null;

    @property(cc.Label)
    nameLbl:cc.Label = null;

    @property(cc.Label)
    priceLbl:cc.Label = null;

    @property(cc.Label)
    countLbl:cc.Label = null;

    // @property(cc.Label)
    // trophyCountLbl:cc.Label = null;

    @property(cc.Label)
    bagLbl:cc.Label = null;

    @property(cc.Node)
    makeBtnNode:cc.Node = null;

    @property(cc.Node)
    deliverBtnNode:cc.Node = null;

    private order:RaceHamsterOrder = null;

    onShown(args?: any[]) {
        let order:RaceHamsterOrder = args[0];
        this.init(order);
    }

    init(order:RaceHamsterOrder){
        this.order = order;
        let tbl:MaterialTbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(order.formulaId);
        // let attrTbl = RaceData.s_instance.getManager("Formula").getFormulaTblById(tbl.id);
        let stock:number = RaceData.s_instance.getManager("Knapsack").getGoodsById(tbl.id);
        Loader.loadMaterialImg(tbl.Image,(sp:cc.SpriteFrame) => {
            this.iconSp.spriteFrame = sp;
            this.iconSp.node.scale = 200 / sp.getOriginalSize().height;
        });

        this.nameLbl.string = tbl.Name;
        // this.trophyCountLbl.string = numToString.s_instance.getNumString(PlayerManager.s_instance.getTrophyByFormulaId(tbl.id,order.count,RaceOrderType.Hamster));
        this.priceLbl.string = numToString.s_instance.getNumString(RaceData.s_instance.getManager("Formula").getPrice(tbl.id,RaceOrderType.Hamster) * order.count);
        this.countLbl.string = order.count.toString();
        this.bagLbl.string = stock.toString();
        this.makeBtnNode.active = stock < order.count;
        this.deliverBtnNode.active = stock >= order.count;
    }

    onHide() {
        
    }

    onDeliverBtnClicked(){
        RaceData.s_instance.getManager("Order").finishHamsterOrder(this.order.hamsterId);
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceHamsterOrder);
    }

    onMakeBtnClicked(){
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceHamsterOrder);
        Dispatcher.dispatchEvent(RaceEventName.openMakeWnd, [this.order.formulaId]);
    }

    onPrevClick(){
        this.init(RaceData.s_instance.getManager("Order").getPrevHamsterOrder(this.order));
    }

    onNextClick(){
        this.init(RaceData.s_instance.getManager("Order").getNextHamsterOrder(this.order));
    }

    onClose(){
        RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceHamsterOrder);
    }
}