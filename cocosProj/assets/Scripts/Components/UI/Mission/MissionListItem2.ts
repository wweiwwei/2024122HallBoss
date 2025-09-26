import EventName from "../../../Config/EventName";
import WarOrderManager, {
	WarOrderState,
} from "../../../DataManager/WarOrderManager";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { WarOrderTbl } from "../../../tblDataManager/WarOrderTbl";
import WindowName from "../../../Window/WindowName";
import KnapsackListItem from "../Knapsack/KnapsackListItem";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Comps/Mission/MissionListItem2")
export default class MissionListItem2 extends BaseComp {
	@property(KnapsackListItem) rewardItem: KnapsackListItem = null;
	@property(cc.Label) missionDes: cc.Label = null;
	@property(cc.Button) recvBtn: cc.Button = null;
	@property(cc.Label) btnTxt: cc.Label = null;
	@property(cc.Sprite) redTip: cc.Sprite = null;
	@property(cc.Sprite) lockSp: cc.Sprite = null;
	private tbl: WarOrderTbl = null;
	private itemState: WarOrderState = WarOrderState.UnKnow;
	private isLock: boolean = true;
	init(args: { tbl: WarOrderTbl; state: WarOrderState; isLock: boolean }) {
		this.tbl = args.tbl;
		this.itemState = WarOrderManager.s_instance.getWarOrderState(
			args.tbl.Name,
			args.tbl.id
		);
		this.isLock = args.isLock;
		this.rewardItem.init(args.tbl.Reward[0], args.tbl.Reward[1]);
		console.log("35")
		this.rewardItem.setOnlyShow(true)
		this.missionDes.string = args.tbl.Description;
		this.rewardItem.setCheckState(this.itemState === WarOrderState.RecvReward);
		this.recvBtn.interactable = this.itemState === WarOrderState.UnFinished || this.itemState === WarOrderState.Finished;
		this.redTip.node.active = this.itemState === WarOrderState.Finished;;
		switch (this.itemState) {
			case WarOrderState.UnFinished:
				this.btnTxt.string = MultilingualAllCode.GameDef.MissionBtnStr_Goto;
				break;
			case WarOrderState.Finished:
				this.btnTxt.string = MultilingualAllCode.Global.common_tip.recv;
				break;
			case WarOrderState.RecvReward:
				this.btnTxt.string = MultilingualAllCode.Global.common_tip.recved;
				break;
			default:
				this.btnTxt.string = "unknow";
		}
		if (this.isLock) {
			this.btnTxt.string = "";
			this.redTip.node.active = false;
		}
		this.lockSp.node.active = args.isLock;
	}
	onRecvbtnClick() {
		if (this.isLock) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unlockneed);
			return;
		}
		if (this.itemState === WarOrderState.Finished) {
			WarOrderManager.s_instance.RecvWarOrderReward(this.tbl.Name, this.tbl.id);
		}
		if (this.itemState === WarOrderState.UnFinished) {
			switch (this.tbl.Name) {
				case "Challenge":
					WindowHelper.s_instance.closeWnd(WindowName.WarOrderWindow);
					WindowHelper.s_instance.openWnd("ChallengePassWindow", () => {
						// WindowHelper.s_instance.openWnd('WarOrderWindow', null, [{ defaultSelected: 'Challenge' }]);
					});
					break;
				case "Underground":
					WindowHelper.s_instance.closeWnd(WindowName.WarOrderWindow);
					WindowHelper.s_instance.openWnd("Mine", () => {
						// WindowHelper.s_instance.openWnd('WarOrderWindow', null, [{ defaultSelected: 'Underground' }]);
					});
					break;
				case "Statue":
					WindowHelper.s_instance.closeWnd(WindowName.WarOrderWindow);
					WindowHelper.s_instance.openWnd("GodWindow", () => {
						// WindowHelper.s_instance.openWnd('WarOrderWindow', null, [{ defaultSelected: 'Statue' }]);
					});
					break;
				case "AncientTree":
					WindowHelper.s_instance.closeWnd(WindowName.Combine1Window);
					Dispatcher.dispatchEvent(EventName.openFacilityDetail, [140023])
					break;
			}
		}
	}
}
