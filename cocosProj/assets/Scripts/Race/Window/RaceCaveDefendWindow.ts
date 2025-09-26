import GameDataManager from "../../DataManager/GameDataManager";
import { CLICKLOCK } from "../../Framework/Decorator";
import BaseWindow from "../../Framework/UI/BaseWindow";
import ToastHelper from "../../Helper/ToastHelper";
import Global from "../../Utils/Global";
import Loader from "../../Utils/Loader";
import RaceDefendSelect from "../Components/RaceDefendSelect";
import RacePreviewIcon from "../Components/RacePreviewIcon";
import RaceData from "../Data/RaceData";
import RaceWindowHelper from "./RaceWindowHelper";
import RaceWindowName from "./RaceWindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
export default class RaceCaveDefendWindow extends BaseWindow {
	@property(cc.Label)
	playerName: cc.Label = null;

	@property(cc.Label)
	staffCount: cc.Label = null;

	@property(cc.Sprite)
	iconSp: cc.Sprite = null;

	@property(cc.Node)
	container: cc.Node = null;

	@property(cc.Prefab)
	iconPrefab: cc.Prefab = null;

	@property(RaceDefendSelect)
	DefendSelect: RaceDefendSelect = null;

	private caveId: number;
	private PreviewIconMaps: Map<number, cc.Node> = new Map();
	private currentGuard: number[] = [];

	onShown(args?: any[]) {
		this.caveId = args[0];
		this.playerName.string =
			Global.s_instance.avatar.playerName;
		const EmployeeTbl = GameDataManager.s_instance
			.getConfigPool()
			.getEmployeeTblById(Global.s_instance.avatar.playerIcon);
		Loader.loadEmployeeIconImg(EmployeeTbl.Img, (img) => {
			this.iconSp.spriteFrame = img;
		});
		this.currentGuard = RaceData.s_instance
			.getManager("Cave")
			.getGuardEmployeeList(this.caveId)
			.map((e) => e);
		this.refPreviewIcon();
		this.DefendSelect.init(this.caveId, (uId) => {
			const index = this.currentGuard.indexOf(uId);
			if (index > -1) {
				this.currentGuard.splice(index, 1);
				this.refPreviewIcon();
				this.DefendSelect.refState(this.currentGuard);
			} else {
				const otherInGuard = RaceData.s_instance
					.getManager("Cave")
					.getAllOtherCaveEmployeeInGuard(this.caveId);
				if (otherInGuard.has(uId)) {
					ToastHelper.showTip(MultilingualAllCode.Global.toasttip.payload);
				} else {
					// 人数判断
					const maxLimit = RaceData.s_instance
						.getManager("Facility")
						.getDormitoryCapacity();
					if (this.currentGuard.length >= maxLimit) {
						ToastHelper.showTip(
							MultilingualAllCode.Global.toasttip.racecounttip
						);
					} else {
						this.currentGuard.push(uId);
						this.refPreviewIcon();
						this.DefendSelect.refState(this.currentGuard);
					}
				}
			}
		});
		this.staffCount.string = this.currentGuard.length.toString();
		this.DefendSelect.refState(this.currentGuard);
	}

	refPreviewIcon() {
		// 增加缺少的
		this.currentGuard.forEach((uId) => {
			if (!this.PreviewIconMaps.has(uId)) {
				const icon = cc.instantiate(this.iconPrefab);
				const expData = RaceData.s_instance
					.getManager("Employee")
					.getEmployeeExpDataById(uId);
				icon.getComponent(RacePreviewIcon).init(expData.getBattleObject());
				this.container.addChild(icon);
				this.PreviewIconMaps.set(uId, icon);
			}
		});
		// 减少已经去掉的
		const currentSet = new Set(this.currentGuard);
		this.PreviewIconMaps.forEach((v, k) => {
			if (!currentSet.has(k)) {
				v.destroy();
				this.PreviewIconMaps.delete(k);
			}
		});
		this.refDetail();
	}

	refDetail() {
		this.staffCount.string = this.currentGuard.length.toString();
	}

	onHide() { }

	onClose() {
		RaceWindowHelper.s_instance.closeWnd(RaceWindowName.RaceCaveDefend);
	}

	@CLICKLOCK(3)
	onChangeConfirmClick() {
		const check = RaceData.s_instance
			.getManager("Cave")
			.checkSetGuard(this.caveId, this.currentGuard);
		if (!check) return;
		RaceData.s_instance
			.getManager("Cave")
			.setGuard(this.caveId, this.currentGuard);
	}
}
