import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import GameDataManager from "../../../DataManager/GameDataManager";
import KnapsackManager from "../../../DataManager/KnapsackManager";
import MineManager from "../../../DataManager/MineManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import BattleCalculateHelper from "../../../Helper/BattleCalculateHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import numToString from "../../../Utils/numToString";
import BattleIconForMine from "../Negotiation/BattleIconForMine";


const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu('Comps/Common/MineUI')
export default class MineUI extends BaseComp {

    @property(cc.Label)
    powerLabel: cc.Label = null;

    @property(cc.Label)
    pointLabel: cc.Label = null;

    @property([cc.Label])
    FloorLabels: cc.Label[] = [];

    @property(cc.Node)
    BlockNode: cc.Node = null;

    @property(cc.Label)
    resetRequireLabel: cc.Label = null;

    @property(cc.Label)
    BossNegotiationLabel: cc.Label = null;

    @property(cc.Label)
    BossNameLabel: cc.Label = null;

    @property(BattleIconForMine)
    BossIcon: BattleIconForMine = null;

    @property(cc.Node)
    resetBtn: cc.Node = null;

    @property(cc.Label)
    resetRequireFloorLabel: cc.Label = null;

    @property(cc.Node)
    accelerate: cc.Node = null;

    initOnLoad() {
        this.accelerate.active = true;
        this.refMinePoint();
        this.refFloor();
        this.refPower();
        this.refBlock();
        this.resetRequireFloorLabel.string = LanguageTool.paramAppend(MultilingualAllCode.GameDef.MineItemStr.resetRequireFloor, [GameDef.Mine.resetFloor.toString()]);
    }

    @message(EventName.refMinePoint)
    refMinePoint() {
        this.pointLabel.string = numToString.s_instance.getNumStringOn10000(KnapsackManager.s_instance.getGoodsById(GameDef.mineCointId));
    }

    @message(EventName.refMinePower)
    refPower() {
        const power = MineManager.s_instance.getMineData().currentPower
        this.powerLabel.string = `${power.toString()}/${GameDef.MineMaxPower.toString()}`;
    }

    @message(EventName.refMineFloor)
    refFloor() {
        let floor = MineManager.s_instance.getMineData().currentFloor;
        // this.resetBtn.active = floor>=GameDef.Mine.resetFloor;
        this.resetBtn.active = true;
        this.resetBtn.getComponent(cc.Button).interactable = floor >= GameDef.Mine.resetFloor;
        this.resetRequireLabel.string = GameDef.Mine.resetRequire.toString();
        if (floor > 99999) {
            this.FloorLabels.forEach(Lbl => Lbl.string = "9");
        } else {
            for (let i = 0; i < 5; i++) {
                this.FloorLabels[i].string = (floor % 10).toString();
                floor = Math.floor(floor / 10);
            }
        }
    }

    @message(EventName.refMineBlock)
    refBlock() {
        const isBlock = MineManager.s_instance.isBlock();
        if (isBlock) {
            this.BlockNode.active = true;
            const tbl = MineManager.s_instance.getBlockMapTbl();
            this.BossIcon.init(tbl.Staff[tbl.Staff.length - 1]);
            this.BossNameLabel.string = tbl.Name;
            let nego = 0;
            tbl.Staff.forEach(id => {
                const tbl = GameDataManager.s_instance.getConfigPool().getMineMonsterTblById(id);
                nego += BattleCalculateHelper.getBattlePointByMTbl(tbl);
            })
            this.BossNegotiationLabel.string = nego.toString();
        } else {
            this.BlockNode.active = false;
        }
    }

    @CLICKLOCK(1)
    onRestFloorClick() {
        WindowHelper.s_instance.openWnd("MineResetConfirm");
    }

    @CLICKLOCK(1)
    onBeginBattleClick() {
        MineManager.s_instance.BeginBlockBattle(false);
    }

    @CLICKLOCK(1)
    onPointShopClick() {
        ToastHelper.showTip(MultilingualAllCode.Global.toasttip.activetip);
    }

    @CLICKLOCK(1)
    onAccelerateClick() {
        let bol = this.accelerate.active;
        this.accelerate.active = !bol;
        if (!bol) {
            Dispatcher.dispatchEvent(EventName.MineAccelerateStart);
        } else {
            Dispatcher.dispatchEvent(EventName.MineAccelerateStop);
        }
    }
}
