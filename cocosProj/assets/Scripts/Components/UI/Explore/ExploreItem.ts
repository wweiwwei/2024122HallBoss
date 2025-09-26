import EventName from "../../../Config/EventName";
import GameDef from "../../../Config/GameDef";
import EmployeeManager from "../../../DataManager/EmployeeManager";
import ExploreManager, { EventMap } from "../../../DataManager/ExploreManager";
import GameDataManager from "../../../DataManager/GameDataManager";
import PlayerManager from "../../../DataManager/PlayerManager";
import PropertyManager from "../../../DataManager/PropertyManager";
import SDKManager from "../../../DataManager/SDKManager";
import { CLICKLOCK, message } from "../../../Framework/Decorator";
import { Dispatcher } from "../../../Framework/Events/Dispatcher";
import BaseComp from "../../../Framework/UI/BaseComp";
import BuffHelper from "../../../Helper/BuffHelper";
import ToastHelper from "../../../Helper/ToastHelper";
import WindowHelper from "../../../Helper/WindowHelper";
import { EventMapTbl } from "../../../tblDataManager/EventMapTbl";
import DateTool from "../../../Utils/DateTool";
import Loader from "../../../Utils/Loader";
import numToString from "../../../Utils/numToString";
import UIHelper from "../../../Utils/UIHelper";
import Employee from "../../Games/Roles/Employee";
import SelectEmployee from "../../Games/SelectEmployee";

const { ccclass, property, menu } = cc._decorator;
@ccclass
@menu("Comps/UI/Explore/ExploreItem")
export default class ExploreItem extends BaseComp {
	@property(cc.Label) nameLbl: cc.Label = null;
	@property(cc.Label) timeLbl: cc.Label = null;
	@property(cc.Node) rewardList: cc.Node = null;
	@property(cc.Node) rewardItemNode: cc.Node = null;
	@property(cc.Node) employeeNode: cc.Node = null;
	@property(cc.Prefab) employeePrefab: cc.Prefab = null;
	@property([cc.Node]) btns: cc.Node[] = [];
	@property(cc.Node) BuffLabelContent: cc.Node = null;
	@property(cc.ScrollView) scrowView: cc.ScrollView = null;
	@property(cc.Integer) BuffLabelX: number = -170;
	@property(cc.Sprite) bgSp: cc.Sprite = null;
	@property(cc.Label) remainLabel: cc.Label = null;
	@property(cc.Label) powerRequire: cc.Label = null;
	@property(cc.Prefab) SelecteEmployeePrefab: cc.Prefab = null;
	@property(cc.Label) LvLimit: cc.Label = null;
	@property(cc.Prefab) BuffLabelPrefab: cc.Prefab = null;
	@property(cc.Sprite) frameSp: cc.Sprite = null;
	@property([cc.SpriteFrame]) retTagSpriteFrameList: cc.SpriteFrame[] = [];

	private employeeList: Employee[] = [];
	private index: number = -1;
	private tbl: EventMapTbl = null;

	private employeeUniqueIdList: number[] = [];

	init(event: EventMap, index: number) {
		// this.btns[BtnType.Note].active = false
		this.index = index;
		this.BuffLabelContent.removeAllChildren();
		this.tbl = GameDataManager.s_instance
			.getConfigPool()
			.getEventMapTblById(event.id);
		const powerRequire = Math.round(
			(this.tbl.Time * DateTool.OneMinute) /
			GameDef.EmployeeConst.ExplorePowerCostInterval
		);
		this.powerRequire.string = MultilingualAllCode.ExploreItem.text3 + powerRequire.toString();
		Loader.loadExploreMapImg(this.tbl.Pic, (img: cc.SpriteFrame) => {
			this.bgSp.spriteFrame = img;
		});
		Loader.loadExploreMapImg(
			"quality" + this.tbl.Quality,
			(img: cc.SpriteFrame) => {
				this.frameSp.spriteFrame = img;
			}
		);
		this.employeeUniqueIdList =
			ExploreManager.s_instance.getEmployeeByIndex(index);
		this.LvLimit.string = MultilingualAllCode.ExploreItem.text4 + this.tbl.LvRequire.toString();
		this.nameLbl.string = this.tbl.Name;
		this.timeLbl.string = MultilingualAllCode.ExploreItem.text2 + numToString.s_instance.getTimeStringInMinute(
			this.tbl.Time * GameDef.OneMinute
		);
		this.employeeList = [];
		this.employeeNode.removeAllChildren();

		let maxNum = this.mapLevelToMaxStaffNums(this.tbl.mapLevel);
		for (let i = 0; i < maxNum; i++) {
			if (!this.employeeList[i]) {
				let nd = new cc.Node();
				let addBtn = cc.instantiate(this.btns[BtnType.Select]);
				let employee = cc.instantiate(this.employeePrefab);
				addBtn.active = true;
				addBtn.y = 65;
				cc.tween(addBtn)
					.repeatForever(
						cc
							.tween(addBtn)
							.to(
								GameDef.buffStringBreath.DurationToMin,
								{ opacity: GameDef.buffStringBreath.MinOpacity },
								{ easing: GameDef.buffStringBreath.easingType }
							)
							.to(
								GameDef.buffStringBreath.DurationToMax,
								{ opacity: GameDef.buffStringBreath.MaxOpacity },
								{ easing: GameDef.buffStringBreath.easingType }
							)
					)
					.start();

				employee.active = false;
				nd.setContentSize(cc.size(employee.width, employee.height));
				nd.addChild(addBtn);
				nd.addChild(employee);

				this.employeeNode.addChild(nd);
				this.employeeList[i] = employee.getComponent(Employee);
				this.employeeList[i].setClickFunc(() => {
					this.onSelectBtnClicked();
				});
			}
		}
		if (this.employeeUniqueIdList.length > 0) {
			this.employeeUniqueIdList.forEach((uniqueId, idx) => {
				let expData =
					EmployeeManager.s_instance.getEmployeeExpDataById(uniqueId);
				let info = ExploreManager.s_instance.getEventMapByIndex(this.index);
				if (info.stamp > 0) {
					this.employeeList[idx].init(expData.getId(), false, true);
				} else {
					this.employeeList[idx].init(expData.getId());
				}
				this.employeeList[idx].node.active = true;
				this.employeeList[idx].node.parent.children[0].active = false;
			});
		}
		this.rewardList.removeAllChildren();
		let arr = [this.tbl.Reward[0], ...this.tbl.RandomReward];
		for (let i = 0; i < arr.length; i += 2) {
			let node = cc.instantiate(this.rewardItemNode);
			let mat = GameDataManager.s_instance
				.getConfigPool()
				.getMaterialTblById(arr[i]);
			this.rewardList.addChild(node);
			Loader.loadCommonById(arr[i], (sp: cc.SpriteFrame) => {
				node.children[0].getComponent(cc.Sprite).spriteFrame = sp;
				node.children[0].scale = 45 / sp.getRect().height;
			});
			node.on(cc.Node.EventType.TOUCH_END, () => {
				WindowHelper.s_instance.openWnd("MaterialDetail", null, [arr[i]]);
			});
		}
		this.refreshBtn();
		this.setBuffStr();
		let info = ExploreManager.s_instance.getEventMapByIndex(this.index);
		if (info.stamp > 0) {
			this.employeeList.forEach((item) => {
				item.node.parent.children[0].active = false;
			});
			this.stopBuffStrBreath();
		} else {
			this.setBuffStrBreath();
		}
	}

	@message(EventName.refExplore)
	refExplore(event: EventMap, index: number) {
		if (index == this.index) {
			this.init(event, index);
		}
	}

	@message(EventName.refAllExplore)
	refAll() {
		const data = ExploreManager.s_instance.getExploreEvent();
		this.init(data[this.index], this.index);
	}

	@message(EventName.employeeSelect)
	selectEmployee(idList: number[]) {
		this.employeeUniqueIdList = idList;
		this.employeeList.forEach((item) => {
			item.node.active = false;
			item.node.parent.children[0].active = true;
		});
		if (this.employeeUniqueIdList.length > 0) {
			this.employeeUniqueIdList.forEach((uniqueId, idx) => {
				let expData =
					EmployeeManager.s_instance.getEmployeeExpDataById(uniqueId);
				this.employeeList[idx].init(expData.getId());
				this.employeeList[idx].node.active = true;
				this.employeeList[idx].node.parent.children[0].active = false;
			});
		}
		ExploreManager.s_instance.setEmployee(
			this.index,
			this.employeeUniqueIdList
		);
		this.refreshBtn();
		this.setBuffStr();
	}

	setBuffStr() {
		let BuffStrs: string[][] = [];
		this.employeeUniqueIdList.forEach((id) => {
			const Strs = BuffHelper.getExploreBuffText(id);
			BuffStrs = [...BuffStrs, ...Strs];
		});
		if (BuffStrs.length > 4) {
			this.BuffLabelContent.anchorY = 1;
			this.scrowView.enabled = true;
		} else {
			this.BuffLabelContent.anchorY = 0.5;
			this.scrowView.enabled = false;
		}
		this.BuffLabelContent.removeAllChildren();
		BuffStrs.forEach((strs) => {
			const node = cc.instantiate(this.BuffLabelPrefab);
			this.BuffLabelContent.addChild(node);
			UIHelper.setMultiPartLabel(node, strs);
			node.x = this.BuffLabelX;
		});
	}

	setBuffStrBreath() {
		cc.tween(this.BuffLabelContent)
			.repeatForever(
				cc
					.tween(this.BuffLabelContent)
					.to(
						GameDef.buffStringBreath.DurationToMin,
						{ opacity: GameDef.buffStringBreath.MinOpacity },
						{ easing: GameDef.buffStringBreath.easingType }
					)
					.to(
						GameDef.buffStringBreath.DurationToMax,
						{ opacity: GameDef.buffStringBreath.MaxOpacity },
						{ easing: GameDef.buffStringBreath.easingType }
					)
			)
			.start();
	}

	stopBuffStrBreath() {
		this.BuffLabelContent.stopAllActions();
		this.BuffLabelContent.opacity = 255;
	}

	onSelectBtnClicked() {
		let info = ExploreManager.s_instance.getEventMapByIndex(this.index);
		if (info.stamp > 0) {
			//
			WindowHelper.s_instance.openWnd("EmployeeDetail", null, [
				0,
				this.employeeUniqueIdList[0],
			]);
		} else {
			//这里会清掉旧弹窗(如果有的话，旧弹窗有数据消除逻辑，不要放到下面新建弹窗逻辑下面)
			Dispatcher.dispatchEvent(EventName.clearExploreSelect);

			const powerRequire = Math.round(
				(this.tbl.Time * DateTool.OneMinute) /
				GameDef.EmployeeConst.ExplorePowerCostInterval
			);
			const SelectWindow = cc.instantiate(this.SelecteEmployeePrefab);
			SelectWindow.getComponent(cc.Button).enabled = false;
			SelectWindow.getComponent(SelectEmployee).ExploreInit(
				(idList) => {
					this.selectEmployee(idList);
				},
				powerRequire,
				this.tbl.LvRequire,
				this.mapLevelToMaxStaffNums(this.tbl.mapLevel),
				() => {
					let info = ExploreManager.s_instance.getEventMapByIndex(this.index);
					if (info.stamp > 0) {
					} else {
						this.selectEmployee([]);
					}
				},
				this.employeeUniqueIdList
			);

			Dispatcher.dispatchEvent(EventName.setExploreSelect, [SelectWindow]);
		}
	}
	mapLevelToMaxStaffNums(lv: number): number {
		if (lv >= 6) {
			return 3;
		} else if (lv >= 5) {
			return 2;
		}
		return 1;
	}
	onGoBtnClicked() {
		let call = () => {
			ExploreManager.s_instance.startExplore(this.index);
			this.refreshBtn();
			this.stopBuffStrBreath();
			this.employeeList.forEach((item) => {
				item.showExploreDialogue();
			});
			this.employeeList.forEach((item) => {
				item.node.parent.children[0].active = false;
			});
			Dispatcher.dispatchEvent(EventName.closeExploreSelect);
		};
		if (
			this.employeeUniqueIdList.length <
			this.mapLevelToMaxStaffNums(this.tbl.mapLevel)
		) {
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				MultilingualAllCode.ExploreItem.text1,
				() => {
					call();
				},
				null,
				MultilingualAllCode.Global.common_tip.confirm,
				MultilingualAllCode.Global.common_tip.again,
			]);
			return;
		} else {
			call();
		}
	}

	onFinishBtnClicked() {
		// SDKManager.s_instance.showRewardVedio(
		// 	() => {
		// 		ExploreManager.s_instance.accExplore(this.index);
		// 	},
		// 	null,
		// 	"ExploreAccelerate"
		// );

		let isClearAd = PlayerManager.s_instance.isClearAd()
		if (isClearAd) {
			ExploreManager.s_instance.accExplore(this.index);
			WindowHelper.s_instance.closeWnd("ExploreAccelerate")
		}
		else {
			ToastHelper.showTip("gkey_6444")
		}
	}

	@CLICKLOCK(0.5)
	onRewardBtnClicked() {
		ExploreManager.s_instance.finishExplore(this.index);
	}

	onNoteBtnClicked() {
		let ExploreWindow = cc.find("Canvas/ExploreWindow");
		if (ExploreWindow) {
			let node = ExploreWindow.children[0];
			if (node.name == "BlackBg") node = ExploreWindow.children[1];
			cc.tween(node)
				.to(0.16, { scale: 1.075 }, { easing: "sineInOut" })
				.to(0.12, { scale: 0 }, { easing: "sineInOut" })
				.call(() => {
					ExploreWindow.opacity = 0;
				})
				.start();
		}

		WindowHelper.s_instance.openWnd("ExploreNote", null, [this.index]);
	}
	onSelectedQualityBtnClicked() {
		Dispatcher.dispatchEvent(EventName.clearExploreSelect);
		let maxLv = ExploreManager.s_instance.getMapMaxLv(this.index + 1);
		WindowHelper.s_instance.openWnd("ExploreSelectedConfirmWindow", null, [
			{
				maxlv: maxLv,
				cb_succ: (lv: number) => {
					ExploreManager.s_instance.setListLevel(this.index, lv)
					ExploreManager.s_instance.resetExploreByindex(this.index, lv);
				},
			},
		]);
	}
	@message(EventName.refExploreItemBtn)
	refreshBtn() {
		let info = ExploreManager.s_instance.getEventMapByIndex(this.index);
		let now = GameDataManager.s_instance.getDateNow();
		this.btns[BtnType.Go].active =
			this.employeeUniqueIdList.length > 0 && info.stamp == 0;
		this.btns[BtnType.Finish].active =
			info.stamp != 0 && now - info.stamp < info.getRequireTime();
		this.btns[BtnType.Reward].active = info.isFinish
			? false
			: info.stamp != 0 && now - info.stamp >= info.getRequireTime();
		// this.btns[BtnType.Note].active = info.noteList.length > 0;
		let bClear = PlayerManager.s_instance.isClearAd();
		this.btns[BtnType.CaveQualitySelect].active =
			bClear &&
			!this.btns[BtnType.Reward].active &&
			!(info.noteList.length > 0) &&
			/*!this.btns[BtnType.Note].active &&*/
			info.employeeIdList.length === 0;
		// if (this.btns[BtnType.Note].active) {
		// 	if (ExploreManager.s_instance.checkRecvCondition(this.index)) {
		// 		this.btns[BtnType.Note]
		// 			.getChildByName("img_common_redtip")
		// 			.getComponent(cc.Sprite).spriteFrame = this.retTagSpriteFrameList[0];
		// 	} else {
		// 		this.btns[BtnType.Note]
		// 			.getChildByName("img_common_redtip")
		// 			.getComponent(cc.Sprite).spriteFrame = this.retTagSpriteFrameList[1];
		// 	}
		// }
		this.refVideoRemain();

		if (this.employeeUniqueIdList.length == 0) {
			this.timeLbl.string = MultilingualAllCode.ExploreItem.text2 + numToString.s_instance.getTimeStringInMinute(
				this.tbl.Time * GameDef.OneMinute
			);
		} else {
			let info = ExploreManager.s_instance.getEventMapByIndex(this.index);
			this.timeLbl.string = MultilingualAllCode.ExploreItem.text2 + numToString.s_instance.getTimeStringInMinute(
				info.getRequireTime()
			);
		}
	}

	update() {
		let info = ExploreManager.s_instance.getEventMapByIndex(this.index);
		if (info.stamp > 0) {
			let delta = info.getRequireTime() - Date.now() + info.stamp;
			if (delta < 0) {
				delta = 0;
			}
			this.timeLbl.string = MultilingualAllCode.ExploreItem.text2 + numToString.s_instance.getTimeStringInMinute(delta);
		}
	}

	refVideoRemain() {
		const remain =
			ExploreManager.s_instance.getVideoRemain() +
			PropertyManager.s_instance.get("FreeVideoConfig").ExploreSpeedUp;
		this.remainLabel.string = remain.toString();
		this.btns[BtnType.Finish].getComponent(cc.Button).interactable = remain > 0;
	}
}

enum BtnType {
	Go = 0,
	Finish = 1,
	Reward = 2,
	Note = 3,
	Select = 4,
	CaveQualitySelect = 5,
}
