import EventName from "../../Scripts/Config/EventName";
import GameDef from "../../Scripts/Config/GameDef";
import EnemyManager from "../../Scripts/DataManager/EnemyManager";
import FacilityManager from "../../Scripts/DataManager/FacilityManager";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import MissionManager, { LvMissionDataHelper } from "../../Scripts/DataManager/MissionManager";
import NetworkManager from "../../Scripts/DataManager/NetworkManager";
import PropertyManager from "../../Scripts/DataManager/PropertyManager";
import RadarManager from "../../Scripts/DataManager/Radar/RadarManager";
import YearBeastManager from "../../Scripts/DataManager/YearBeastManager";
import { message, CLICKLOCK } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ArenaNetWorkHelper from "../../Scripts/Helper/ArenaNetWorkHelper";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import DateTool from "../../Scripts/Utils/DateTool";
import PlayerManager from "../DataManager/PlayerManager";
import WindowName from "./WindowName";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/SpringFestivalWindow")
export default class SpringFestivalWindow extends BaseWindow {
	@property(cc.Label) time1: cc.Label = null;
	@property(cc.Label) time2: cc.Label = null;
	@property(cc.Label) time3: cc.Label = null;
	@property(cc.Label) arenaTimes: cc.Label = null;
	@property(cc.Prefab) miniGame: cc.Prefab = null;
	@property(cc.Label) radarTimeLabel: cc.Label = null;
	@property(cc.Node) peakArean: cc.Node = null;
	@property(cc.Node) Banquet: cc.Node = null;
	@property(cc.Label) peakTimeLabel: cc.Label = null;
	@property(cc.Node) enemyNode: cc.Node = null;
	@property(cc.Node) yearBeastNode: cc.Node = null;
	@property(cc.Node) radarNode: cc.Node = null;

	private peakAreaState: "stop" | "wait" | "register" | "trial" | "finals" =
		"stop"; //-1表示不在等待时间内
	private peakAreaTime: number = -1; //-1表示不在等待时间内
	onShown(args?: any[]) {
		this.init();
		EnemyManager.s_instance.checkNextDay();
		this.updateEnemy();
		this.updateYearBeast();
		YearBeastManager.s_instance.checkNextDay();
		this.updateArenaTimes();
		this.refreshRadarTime();
		this.peakArean.active = false;
		this.refreshPeakState();
	}

	@message(EventName.SpringFestivalWindowInit)
	init() {
		let data = PropertyManager.s_instance.get("miniGameUser_info");
		let _power = data.power > 0 ? data.power : 0;
		this.time3.string = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.Global.toDaytext, [`${_power}`, `${GameDef.miniGameConfig.PowerInit}`]));
	}

	@message([EventName.updateEnemy, EventName.updateEnemyTwo])
	updateEnemy() {
		this.enemyNode.active = PlayerManager.s_instance.getLevel() >= GConfig.systemUnlock.enemy;
		//外敌入侵
		let chalengeLimit = EnemyManager.s_instance.getChallengeLimit();
		this.time1.string = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.Global.toDaytext, [`${chalengeLimit}`, '10']));
	}

	@message([EventName.updateYearBeast])
	updateYearBeast() {
		this.yearBeastNode.active = PlayerManager.s_instance.getLevel() >= GConfig.systemUnlock.yearBeast;
		//咸鱼大王
		const data = YearBeastManager.s_instance.getData();
		this.time2.string = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.Global.toDaytext, [`${data.count}`, '3']));
	}

	updateArenaTimes() {
		//竞技场
		if (ArenaNetWorkHelper.checkIsUnLock()) {
			ArenaNetWorkHelper.ArenaInfo().then((info) => {
				this.arenaTimes.string = LanguageTool.setLabelString(LanguageTool.paramAppend(MultilingualAllCode.ArenaTips_ch.text3, [`${info.challengeTimes}`]));
			});
		} else {
			this.arenaTimes.string = LanguageTool.setLabelString(MultilingualAllCode.ArenaTips_ch.text2);
		}
	}

	@message(EventName.refRadarMission)
	refreshRadarTime() {
		this.radarNode.active = false//FacilityManager.s_instance.getFacilityLevel(GameDef.FacilityId.Radar) > 0;
		// 雷达
		const todayComplete = RadarManager.s_instance.getTodayMissionComplete();
		const max = GConfig.radar.dailyMaxMission;
		this.radarTimeLabel.string = LanguageTool.paramAppend(MultilingualAllCode.Global.toDaytext, [`${max - todayComplete}`, `${max}`]);
	}
	@CLICKLOCK(5)
	refreshPeakState() {
		if (GameDef.SystemInclude.peakArean) {
			if (PlayerManager.s_instance.getLevel() < GConfig.systemUnlock.peakArena) {
				this.peakArean.active = false;
				return;
			}
			NetworkManager.request("peakarena/state", {}).then((data) => {
				this.peakAreaState = data.state;
				if (data.state !== "stop") {
					this.peakArean.active = true;
					this.peakAreaTime = data.endTime;
				} else {
					this.peakAreaTime = 0;
				}
				this.schedule(
					this.refreshPeakTime.bind(this),
					1,
					cc.macro.REPEAT_FOREVER
				);
				this.refreshPeakTime();
				if (data.state === "register") {
					this.peakArean.getChildByName("redTip").active = !data.hasRegistered;
				} else if (data.state === "trial") {
					this.peakArean.getChildByName("redTip").active = data.inRace;
				} else if (data.state === 'finals') {
					this.peakArean.getChildByName("redTip").active = true;
				} else {
					this.peakArean.getChildByName("redTip").active = false;
				}
			});
		}
	}
	refreshPeakTime() {
		if (this.peakAreaState !== "stop") {
			this.peakTimeLabel.node.active = true;
			const now = GameDataManager.s_instance.getPerformTime();
			let map = {
				wait: MultilingualAllCode.SpringFestivalWindow.text2,
				register: MultilingualAllCode.SpringFestivalWindow.text3,
				trial: MultilingualAllCode.SpringFestivalWindow.text4,
				finals: MultilingualAllCode.SpringFestivalWindow.text5,
			};
			let str = "";
			if (now < this.peakAreaTime) {
				let time = DateTool.formatToDDHHMMSS(this.peakAreaTime - now);
				this.peakTimeLabel.string = `${map[this.peakAreaState]}${time}`;
			} else {
				this.peakTimeLabel.string = `${map[this.peakAreaState]}${0}`;
				this.refreshPeakState();
			}
		} else {
			this.peakTimeLabel.node.active = false;
		}
	}
	onHide() { }

	onCloseBtnClicked(event: any, data: any): void {
		WindowHelper.s_instance.closeWnd(WindowName.SpringFestival);
	}

	//外敌入侵
	onEnterEnemyBattleClicked() {
		const tabl = GameDataManager.s_instance
			.getConfigPool()
			.getSystemUnlockTblById(9032);
		const isUnlock = MissionManager.s_instance.isMissionComplete(
			tabl.MissionId[0]
		);
		if (!isUnlock) {
			LvMissionDataHelper.showUnlockTip(tabl.MissionId[0]);
			return;
		}
		WindowHelper.s_instance.openWnd("EnemyWindow");
	}

	//咸鱼大王
	onYearBeastClicked() {
		const tabl = GameDataManager.s_instance
			.getConfigPool()
			.getSystemUnlockTblById(9031);
		const isUnlock = MissionManager.s_instance.isMissionComplete(
			tabl.MissionId[0]
		);
		if (!isUnlock) {
			LvMissionDataHelper.showUnlockTip(tabl.MissionId[0]);
			return;
		}
		WindowHelper.s_instance.openWnd("YearBeast");
	}

	//魔性小游戏
	onSmallGameClicked() {
		let mini = cc.instantiate(this.miniGame);
		cc.find("Canvas").addChild(mini);
	}

	//竞技场
	onArenaClicked() {
		if (ArenaNetWorkHelper.checkIsUnLock()) {
			WindowHelper.s_instance.openWnd("ArenaWindow");
		} else {
			ToastHelper.showTip(MultilingualAllCode.ArenaTips_ch.text1);
		}
	}

	onBanquetClicked() { }
	//巅峰竞技场
	onPeakArenaClicked() {
		if (GameDef.SystemInclude.peakArean) {
			NetworkManager.request("peakarena/state", {}).then((data) => {
				if (data.state === "stop") {
					this.peakArean.active = false;
				} else if (data.state === "wait" || data.state === "register") {
					WindowHelper.s_instance.openWnd("PeakArenaPrepareWindow", null, [
						data,
					]);
				} else if (data.state === "trial") {
					if (!data.inRace) {
						ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unregister);
					} else {
						WindowHelper.s_instance.openWnd(
							"PeakArenaPreliminaryWindow",
							null,
							[data]
						);
					}
				} else if (data.state === "finals") {
					WindowHelper.s_instance.openWnd("PeakArenaWindow", null, [data]);
				}
			});
		}
	}

	// 雷达
	onRadarClicked() {
		const hasBuild =
			FacilityManager.s_instance.getFacilityLevel(GameDef.FacilityId.Radar) > 0;
		if (hasBuild) {
			// WindowHelper.s_instance.openWnd("Radar");
			return;
		}
		const hasStock =
			FacilityManager.s_instance
				.getFacilityStock()
				.indexOf(GameDef.FacilityId.Radar) > -1;
		if (hasStock) {
			WindowHelper.s_instance.closeWnd(WindowName.SpringFestival, () => {
				WindowHelper.s_instance.openWnd("Facility", null, [
					GameDef.FacilityId.Radar,
				]);
			});
			return;
		}
		ToastHelper.showTip(MultilingualAllCode.RadarTips_ch.text14);
	}
}
