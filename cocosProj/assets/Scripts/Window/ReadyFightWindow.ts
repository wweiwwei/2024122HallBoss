import BattleSelect from "../../Scripts/Components/UI/BattleSelect";
import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EmployeeManager from "../../Scripts/DataManager/EmployeeManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import SoundTool from "../../Scripts/DataTool/SoundTool";
import { Dispatcher } from "../../Scripts/Framework/Events/Dispatcher";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import BattleHelper from "../../Scripts/Helper/BattleHelper";
import BattleInfoBuilder from "../../Scripts/Helper/BattleInfoBuilder";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Global from "../../Scripts/Utils/Global";
import Loader from "../../Scripts/Utils/Loader";
import WindowName from "./WindowName";

const { ccclass, property, menu } = cc._decorator;

@ccclass
@menu("Window/ReadyFightWindow")
export default class ReadyFightWindow extends BaseWindow {
	@property(sp.Skeleton)
	curtainSpine: sp.Skeleton = null;

	@property(cc.Sprite)
	caveSp: cc.Sprite = null;

	@property([cc.SpriteFrame])
	caveImgs: cc.SpriteFrame[] = [];

	@property(cc.Label)
	caveName: cc.Label = null;

	@property(BattleSelect)
	battleSelect: BattleSelect = null;

	private mapId: number;
	private hasbegin = false;

	private offset1 = 0; //开启窗口
	private offset2 = 0.1; //跳转到战斗合上窗帘
	private offset3 = 1.65; //跳转到战斗打开窗帘
	private offset4 = 0; //关闭窗口

	onShown(args?: any[]) {
		this.mapId = args[0];
		let Formation = EmployeeManager.s_instance.getEmployeeFormationInKey("Challenge");

		let defaults = Formation.length > 0 ? Formation : null;
		this.battleSelect.init(
			FacilityManager.s_instance.getDormitoryCapacity(),
			defaults
		);
		if (Global.s_instance.getSetting().battleCurtain) {
			// 窗帘动画开启的情况下才播放
			this.curtainSpine.animation = "Open_idle";
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset1);
		}
		const tbl = GameDataManager.s_instance
			.getConfigPool()
			.getBattleMapTblById(this.mapId);
		if (tbl.Facility > 0) {
			const facilityTbl = GameDataManager.s_instance
				.getConfigPool()
				.getFacilityTblById(tbl.Facility);
			this.caveName.string = facilityTbl.Name;
			Loader.loadFacilityTagImg(facilityTbl.Image, (img: cc.SpriteFrame) => {
				this.caveSp.spriteFrame = img;
			});
		} else {
			const id = FacilityManager.s_instance.getFacilityByPos(
				tbl.Floor[1],
				tbl.Floor[0]
			);
			this.caveName.string =
				id === 0
					? MultilingualAllCode.GameDef.caveName
					: MultilingualAllCode.GameDef.stairName;
			this.caveSp.spriteFrame = this.caveImgs[id === 0 ? 0 : 1];
		}
	}

	onHide() { }

	popUp(showFunc?: Function) {
		let node = this.node.getChildByName("Content");
		node.scale = 0;
		let scale1 = 1.1,
			scale = 1;
		if (cc.winSize.height / cc.winSize.width < 1.5) {
			(scale1 = 0.9), (scale = 0.8);
		}
		cc.tween(node)
			.to(0.12, { scale: scale1 }, { easing: "sineInOut" })
			.to(0.16, { scale }, { easing: "sineInOut" })
			.call(showFunc)
			.start();
	}

	popDown(closeFunc: Function) {
		if (closeFunc) {
			closeFunc();
		}
	}

	onBeginBattleClicked() {
		if (this.hasbegin) return;
		if (this.battleSelect.getSelectedList().length === 0) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.selectemployer);
			return;
		}
		this.node.getChildByName("BlackBg").active = false;
		this.node.getChildByName("Content").active = false;
		this.hasbegin = true;
		this.node.getComponent(cc.Button).enabled = false;
		this.node.zIndex = 1;
		if (Global.s_instance.getSetting().battleCurtain) {
			this.curtainSpine.animation = "Close_idle";
			this.curtainSpine.setCompleteListener(() => {
				WindowHelper.s_instance.closeWnd(WindowName.ReadyFight);
				Dispatcher.dispatchEvent(EventName.StartBattle);
			});
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundCloseCurtain);
				SoundTool.stopMusic();
			}, this.offset2);
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundOpenCurtain);
			}, this.offset3);
			this.scheduleOnce(() => {
				BattleInfoBuilder.buildFloorFightInfo(
					this.battleSelect.getSelectedList(),
					this.mapId
				).then((info) => {
					BattleHelper.s_instance.initWithInfo(info);
				});
			}, 1);
		} else {
			BattleInfoBuilder.buildFloorFightInfo(
				this.battleSelect.getSelectedList(),
				this.mapId
			).then((info) => {
				BattleHelper.s_instance.initWithInfo(info);
			});
			WindowHelper.s_instance.closeWnd(WindowName.ReadyFight);
			Dispatcher.dispatchEvent(EventName.StartBattle);
		}
	}

	normalClose() {
		let node = this.node.getChildByName("Content");
		cc.tween(node)
			.to(0.16, { scale: 1.075 }, { easing: "sineInOut" })
			.to(0.12, { scale: 0 }, { easing: "sineInOut" })
			.call(() => {
				this.onHide();
			})
			.start();
		if (Global.s_instance.getSetting().battleCurtain) {
			this.scheduleOnce(() => {
				SoundTool.playEffect(GameDef.SoundCloseCurtain);
			}, this.offset4);
			this.curtainSpine.animation = "Close_Window";
			this.curtainSpine.setCompleteListener(() => {
				WindowHelper.s_instance.closeWnd(WindowName.ReadyFight);
			});
		} else {
			WindowHelper.s_instance.closeWnd(WindowName.ReadyFight);
		}
	}
}
