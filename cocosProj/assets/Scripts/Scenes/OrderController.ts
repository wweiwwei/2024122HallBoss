import Hamster from "../Components/Games/Roles/Hamster";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import BattleManager from "../DataManager/BattleManager";
import GameDataManager from "../DataManager/GameDataManager";
import MissionManager from "../DataManager/MissionManager";
import OrderManager, { HamsterOrder } from "../DataManager/OrderManager";
import PlayerManager from "../DataManager/PlayerManager";
import { message } from "../Framework/Decorator";
import BaseComp from "../Framework/UI/BaseComp";
import ArrayTool from "../Utils/ArrayTool";
import NodeHelper from "../Utils/NodeHelper";

const { ccclass, property, menu } = cc._decorator;


@ccclass
@menu("Scene/OrderController")
export default class OrderController extends BaseComp {

    @property(cc.Node)
    takeawayArea: cc.Node = null;

    @property(cc.Node)
    HamsterArea: cc.Node = null;

    @property(cc.Prefab)
    deliveryManPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    hamsterPrefab: cc.Prefab = null;

    @property(cc.Node)
    roleBubbleArea: cc.Node = null;

    private staffOrderTimer: number = 0;

    initOnLoad() {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            cc.game.on(cc.game.EVENT_SHOW, () => {
                OrderManager.s_instance.refreshTakeawayOrders();
                this.showDeliverMan();
            }, this);
            let hamsterOrders = OrderManager.s_instance.getHamsterOrders();
            for (let i = 0; i < hamsterOrders.length; ++i) {
                this.addHamsterMan(hamsterOrders[i], false);
            }

            this.schedule(this.refTakeawayOrders, 60, cc.macro.REPEAT_FOREVER)
        }
    }

    refTakeawayOrders() {
        OrderManager.s_instance.refreshTakeawayOrders();
        this.showDeliverMan();
    }

    @message(EventName.showHamster)
    showHamster() {
        this.roleBubbleArea.active = true;
        this.HamsterArea.active = true;
    }

    @message(EventName.hideHamster)
    hideHamster() {
        this.roleBubbleArea.active = false;
        this.HamsterArea.active = false;
    }

    @message(EventName.addHamsterOrder)
    addHamsterMan(order: HamsterOrder, showAnim = true) {
        let node = cc.instantiate(this.hamsterPrefab);
        this.HamsterArea.addChild(node);
        const bubble = node.getChildByName("bubble");
        NodeHelper.changeParent(bubble, this.roleBubbleArea);
        let floor: number;
        if (OrderManager.s_instance.getHamsterOrderTimes() < 1) {
            node.x = 0;
            node.y = -2 * GameDef.CaveHeight + 25;
            floor = 1;
        } else {
            floor = Math.floor(Math.random() * BattleManager.s_instance.getMaxFloor());
            const xAvailable = floor < 2 ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : (GameDef.SystemInclude.serverSettlement ? GModel.facility.getUnlockCave(floor) : BattleManager.s_instance.getUnlockCave(floor));
            const x = ArrayTool.getRandomElement(xAvailable);
            node.x = (x - (GameDef.CaveColumn - 2) / 2 - 0.5) * GameDef.CaveWidth;
            node.y = -(floor + 1) * GameDef.CaveHeight + 25;
        }
        node.getComponent(Hamster).init(order, showAnim, floor);

    }

    @message(EventName.showDeliverMan)
    showDeliverMan() {
        const takeAwayUnlock = GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.takeAwayOrder);
        if (!takeAwayUnlock) {
            OrderManager.s_instance.setDeliverManCount(0)
            return;
        }
        if (!OrderManager.s_instance.isTakeawayOrdersFinish()) {
            if (this.takeawayArea.childrenCount > 0) {
                OrderManager.s_instance.setDeliverManCount(this.takeawayArea.childrenCount)
                return
            };
            let node = cc.instantiate(this.deliveryManPrefab);
            this.takeawayArea.addChild(node);
        }
        OrderManager.s_instance.setDeliverManCount(this.takeawayArea.childrenCount)
    }

    update(dt) {
        if (GameDef.SystemInclude.serverSettlement) {

        } else {
            const lv = PlayerManager.s_instance.getLevel();
            const lvTbl = MissionManager.s_instance.getMissionLvTbl(lv);
            if (OrderManager.s_instance.canShowHamster() && OrderManager.s_instance.getHamsterCount() < GameDataManager.s_instance.getHamsterOrderMax() + lvTbl.HamsterCount) {
                this.staffOrderTimer += dt;
                if (this.staffOrderTimer > OrderManager.s_instance.getHamsterColdTime()) {
                    if (this.staffOrderTimer > 5) {
                        this.staffOrderTimer = 0;
                        OrderManager.s_instance.addHamsterOrder();
                    }
                }
            }
        }
    }

}