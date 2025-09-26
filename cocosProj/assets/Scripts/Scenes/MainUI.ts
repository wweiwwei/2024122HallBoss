import WindowName from "../Window/WindowName";
import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import PlatformConfig from "../Config/PlatformConfig";
import { BattleMapConfigHelper } from "../DataManager/BattleManager";
import EmailManager from "../DataManager/EmailManager";
import ExploreManager from "../DataManager/ExploreManager";
import FacilityManager from "../DataManager/FacilityManager";
import ForceGuideManager from "../DataManager/ForceGuideManager";
import FormulaManager from "../DataManager/FormulaManager";
import GameDataManager from "../DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../DataManager/GameSimpleDataCacheManager";
import GodManager from "../DataManager/GodManager";
import GuidanceManager from "../DataManager/GuidanceManager";
import IntegralChestManager from "../DataManager/IntegralChestManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import MiniGameManager from "../DataManager/MiniGameManager";
import MissionManager, { LvMissionDataHelper, MissionState } from "../DataManager/MissionManager";
import MissionManualManager from "../DataManager/MissionManualManager";
import NetworkManager from "../DataManager/NetworkManager";
import NewBossOrderManager from "../DataManager/NewBossOrderManager";
import NewYearManager from "../DataManager/NewYearManager";
import OrderManager from "../DataManager/OrderManager";
import GameActivityHelper from "../DataManager/Pack/GameActivityHelper";
import PackManager from "../DataManager/Pack/PackManager";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager from "../DataManager/PropertyManager";
import RadarManager, { RadarEventType, RadarOrderEvent } from "../DataManager/Radar/RadarManager";
import SDKManager from "../DataManager/SDKManager";
import SoundTool from "../DataTool/SoundTool";
import { message, CLICKLOCK } from "../Framework/Decorator";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ActivityHelper, { ActivityType } from "../Helper/Activitys/ActivityHelper";
import BuffHelper from "../Helper/BuffHelper";
import RedNodeHelper from "../Helper/RedNodeHelper";
import ToastHelper from "../Helper/ToastHelper";
import TodoList, { TodoKeys } from "../Helper/TodoList";
import WeakGuideHelper from "../Helper/WeakGuideHelper";
import WindowHelper from "../Helper/WindowHelper";
import WindowsStateCheckHelper from "../Helper/WindowsStateCheckHelper";
import { PlatformEnum, SystemEnum } from "../MiniGameSDK/HandsomeMiniGameSDK";
import RaceEventName from "../Race/Event/RaceEventName";
import RaceController from "../Race/RaceController";
import RaceStateHelper, { RaceState } from "../Race/RaceStateHelper";
import { EmployeeTbl } from "../tblDataManager/EmployeeTbl";
import { FacilityTbl } from "../tblDataManager/FacilityTbl";
import DateTool from "../Utils/DateTool";
import Global from "../Utils/Global";
import Loader from "../Utils/Loader";
import numToString from "../Utils/numToString";
import BaseMainUI from "./BaseMainUI";
import ManufactureControl from "./MainUI/ManufactureControl";
import TimePackBtn from "./MainUI/TimePackBtn";
import SalesStationManager from "../DataManager/SalesStationManager";
import TreasureChestManager from "../DataManager/TreasureChestManager";
import SkinManager from "../DataManager/SkinManager";
import { MaterialTbl } from "../tblDataManager/MaterialTbl";
import ArrayTool from "../Utils/ArrayTool";
import RadarTaskHelper from "../DataManager/Radar/RadarTaskHelper";
import MakeTaskHelper from "../DataManager/Radar/MakeTaskHelper";
import AthleticsTaskHelper from "../DataManager/Radar/AthleticsTaskHelper";
import HeroCollectionManager from "../DataManager/HeroCollectionManager";
import { EmployeeCollectionLevelRewardTbl } from "../tblDataManager/EmployeeCollectionLevelRewardTbl";
import ChargeManager from "../DataManager/Pack/ChargeManager";
import { NewPackageTbl } from "../tblDataManager/NewPackageTbl";
import NewRadarManager from "../DataManager/Radar/NewRadarManager";

const { ccclass, menu } = cc._decorator;

enum GuideBtn {
	Mission = 0,
	Facility = 1,
	Make = 2,
	Reward = 3,
	Personal = 4,
}

@ccclass
@menu("Scene/MainUI")
export default class MainUI extends BaseMainUI {
	private focusNode: cc.Node = null;

	initOnLoad() {
		window["LoadingScene"] = null;
		PermanentNode.setSchedule();
		Global.s_instance.loadingLog = []
		if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK) HandsomeMiniGameSDK.channelSDK.weChatGetLaunchOptionsSync();

		if (GameDef.SystemInclude.serverSettlement) {
		} else {
			const checkEmailRedDot = () => {
				EmailManager.s_instance.checkRedDot().then((isShow) => {
					this.getActivityBtnNodeByName("Email").getChildByName("redTip").active = isShow;
				});
			};
			const checkFriendRedDot = () => {
				if (PlayerManager.s_instance.getLevel() >= 1) {
					NetworkManager.request("friends/friendApplicationList", {}).then(
						(res) => {
							this.getActivityBtnNodeByName("FriendsWindow").getChildByName("redTip").active = res.application.length > 0;
						}
					);
				}
			};
			// 防止从其他场景切换回来重复触发
			this.getActivityBtnNodeByName("Email").getChildByName("redTip").active = false;
			this.getActivityBtnNodeByName("FriendsWindow").getChildByName("redTip").active = false;
			if (Global.s_instance.firstEnterMainUI) {
				Global.s_instance.firstEnterMainUI = false;
				checkEmailRedDot();
				checkFriendRedDot();
			}
			this.schedule(checkEmailRedDot, 1800);
			this.schedule(checkFriendRedDot, 300);

			WindowHelper.s_instance.setContainer();
			this.topNode.y = cc.sys.getSafeAreaRect().height / 2 - 78;
			this.leftNode.y = cc.sys.getSafeAreaRect().height / 2 - 300;
			this.rightNode.y = cc.sys.getSafeAreaRect().height / 2 - 300;
			SoundTool.playMusic(GameDef.SoundBgm, true);

			let guidanceList = GuidanceManager.s_instance.getGuidance();
			this.guideNodes.forEach((node) => (node.active = false));
			if (guidanceList.length > 0 && guidanceList[0] != 4) {
				this.guideNodes[guidanceList[0]].active = true;
			}
			this.scheduleOnce(() => {
				this.CheckRaceTip();
			}, 10);
			this.scheduleOnce(() => {
				this.updateRightBtns();
				this.updateLeftBtns();
			}, 0.1);
			this.leftNode.active = false
			this.rightNode.active = false
			this.schedule(
				() => {
					this.checkUIUnlock();
					PropertyManager.s_instance.checkIsNextDay();
					this.refreshDailyLogin();
					this.updateRightBtns();
					this.updateLeftBtns();
				},
				20,
				cc.macro.REPEAT_FOREVER
			);

			this.schedule(() => {
				this.checkBossOrderRedDot();
			}, 2);

			this.newGuide.active = false;
			this.newGuide.on(
				cc.Node.EventType.TOUCH_START,
				() => {
					this.newGuide.active = false;
				},
				this
			);

			//@ts-ignore
			this.newGuide._touchListener.swallowTouches = false;

			this.buyNode.active = GameDef.SystemInclude.Charge;
			this.buyBtn.enabled = GameDef.SystemInclude.Charge;

			if (
				HandsomeMiniGameSDK._system &&
				HandsomeMiniGameSDK._platform == PlatformEnum.bytedance
			) {
				this.buyNode.active = false;
			}

			this.cionbuyNode.active = GameDef.SystemInclude.Charge;
			this.cionBuyBtn.enabled = GameDef.SystemInclude.Charge;

			const day = PlayerManager.s_instance.getSignInDay();
			if (day > 0 && day < 7) {
				const canSign = PlayerManager.s_instance.checkSignIn();
				if (canSign) {
					WindowHelper.s_instance.openWnd("SignIn");
				}
			}

			if (SDKManager.s_instance.getChannel().loadingData) {
				let _loadingData = JSON.parse(SDKManager.s_instance.getChannel().loadingData);
				this.TestSuiteNode.active = _loadingData["showTestSuite"] || false;
			}
		}
		this.showRecruitRedTips()
	}

	//显示招聘红点
	@message(EventName.HeroCollection)
	showRecruitRedTips() {
		let isShow = PlayerManager.s_instance.getLevel() >= 1 && HeroCollectionManager.s_instance.showRedTips()
		this.recruitRedTips.active = isShow
	}


	start() {

		if (GameDef.SystemInclude.serverSettlement) {
			this.refreshMoney();
			this.refreshDiamond();
			this.refreshLevel();
			this.refreshTrophy();
		} else {
			this.refreshMoney();
			this.refreshDiamond();
			this.refreshLevel();
			this.refreshTrophy();
			this.checkIntegralBtnState();
			this.refLevelUpGuide();
			this.checkMakeRedPoint();
			this.refAchievementGuide();
			this.updatePersonal(); // 更新头像

			this.checkBuildingRedPoint();

			this.checkNewFormulaRedDot();
			this.checkMissionRedDot();
			this.checkBossOrderRedDot();
			this.refMissionTip();
			this.refFacilityTips();
			this.refScienceTips();
			this.hideNewEmployeeTip();
			this.showNewEmployeeTip();
			this.checkKnapsackRedDot();
			// 自动补单
			// SDKManager.s_instance.chargeConfirm(false, false);
			if (
				PlayerManager.s_instance.getLevel() >= 1 &&
				Global.s_instance.needShowNotice
			) {
				Global.s_instance.needShowNotice = false;
				WindowHelper.s_instance.openWnd("GameNoticeWindow");
			}

			this.showContactBtn(); // 字节客服按钮是否展示
			this.recordShareShow(); // 字节录屏按钮是否展示
			this.scheduleOnce(() => {
				GodManager.s_instance.ExpendCion();
			}, 0.5);

			// 获取玩家充值信息
			GameActivityHelper.s_instance.refreshInfo(() => {
				this.checkPlayerCommunityAndService();
			});

			// 刷新每日登录
			this.scheduleOnce(() => {
				this.refreshDailyLogin();
			}, 3);

			// 执行之前注册的函数
			TodoList.s_instance.Next(TodoKeys.MAIN_UI_START);

			this.checkUIUnlock();
		}
		this.rightScrollViewBtn.node.zIndex = 10; //让按钮始终在最后展示
		Dispatcher.dispatchEvent(EventName.ChangeScene)

		SalesStationManager.s_instance.isHaveSynHangupConsumeData();
		console.log("test- 前 加速币 =", KnapsackManager.s_instance.getGoodsById(30016))
		SkinManager.s_instance.getSpeedUpSkinRace()
		console.log("test- 后 加速币 =", KnapsackManager.s_instance.getGoodsById(30016))

		PlayerManager.s_instance.newPackCompatible()


		NetworkManager.request("radar/info", {}).then(res => {
			if (res.errCode != 0)
				return
			NewRadarManager.s_instance.power = res.power
		})
		NetworkManager.request("radar/getResourceReward", {}).then(res => {
			if (res.errCode != 0)
				return
			if (res.reward.length > 0)
				NewRadarManager.s_instance.isGetRes = true
		})
	}

	getActivityBtnNodeByName(name: string) {
		return this.LeftActivityBtnContainer.getChildByName(name) || this.RightActivityBtnContainer.getChildByName(name)
	}

	@message(EventName.hideEmailRedDot)
	hideEmailRedDot() {
		this.getActivityBtnNodeByName("Email").getChildByName("redTip").active = false;
	}

	private refreshDailyLogin() {
		const dailyLogin = PropertyManager.s_instance.get("dailyLogin");
		const now = GameDataManager.s_instance.getPerformTime();
		if (DateTool.IsNextDay(dailyLogin.stamp, now)) {
			dailyLogin.stamp = now;
			dailyLogin.day += 1;
			PropertyManager.s_instance.set("dailyLogin", dailyLogin);
			Dispatcher.dispatchEvent(EventName.DailyLogin);
			// @ts-ignore
			if (cc.sys.platform == cc.sys.BYTEDANCE_GAME) {
				if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK) {
					const now = GameDataManager.s_instance.getDateNow();
					const registerTime = Global.s_instance.getPlayerRegisterTime();
					const registerZeroTime = DateTool.getTodayStartTime(registerTime);
					const day = Math.ceil((now - registerZeroTime) / 86400000);
					if (day >= 2 && day <= 7) {
						let event = "next_day_open"
						if (day >= 3) {
							event = `retention_${day}d`
						}
						HandsomeMiniGameSDK.channelSDK.trackingOcean(event)
					}
				}
			}
		}
	}

	protected onDisable(): void {
		if (
			Global.s_instance.ContactBtn &&
			HandsomeMiniGameSDK._platform == PlatformEnum.bytedance
		) {
			console.log("进来了");

			Global.s_instance.ContactBtn.offError(this.handleError); //取消监听错误
			Global.s_instance.ContactBtn.offTap(this.handleClick); // 取消监听点击事件
			Global.s_instance.ContactBtn.destroy();
			Global.s_instance.ContactBtn = null;
		}
	}

	update() {
		if (GameDef.SystemInclude.serverSettlement) {
		} else {
			if (this.newGuide.active && this.focusNode) {
				this.newGuide.setPosition(
					this.node.convertToNodeSpaceAR(
						this.focusNode.convertToWorldSpaceAR(cc.Vec2.ZERO)
					)
				);
			}
		}
	}

	releaseOnDestroy() {
		super.releaseOnDestroy();
		this.unscheduleAllCallbacks();
	}

	openWndBtnClicked(event, data) {
		if (data == null) return;
		if (GameDef.SystemInclude.serverSettlement) {
			console.log("test- openWndBtnClicked 1")
			WindowHelper.s_instance.openWnd(data);
		} else {
			console.log("test- openWndBtnClicked 2")
			const system = {
				Employee: 9003,
				Recruit: 9003,
				NewBossOrder: 9008,
				// 'News': 9009,
				MaterialShop: 9010,
				ChallengePassWindow: 9030,
				YearBeast: 9031,
				EnemyWindow: 9032,
			};

			if (data == "Employee") {
				this.hideNewEmployeeTip();
			}
			if (system[data]) {
				const tabl = GTable.getSystemUnlockTblById(system[data]);
				const isUnlock = MissionManager.s_instance.isMissionComplete(
					tabl.MissionId[0]
				);
				// let unlockMission = GTable.getSystemUnlockTblById(system[data]).MissionId[0];
				if (!isUnlock) {
					LvMissionDataHelper.showUnlockTip(tabl.MissionId[0]);
					return;
				}
			}

			let params = [];
			let guide = GuidanceManager.s_instance.getGuidance();
			if (data == "Facility") {
				this.guideNodes[GuideBtn.Facility].active = false;
				if (guide && guide[0] == 1) params.push(guide[1]);
			} else if (data == "Mission") {
				this.guideNodes[GuideBtn.Mission].active = false;
				if (guide && guide[0] == 0) params.push(guide[1]);
			}
			if (!HandsomeMiniGameSDK.isShowPay && data == "Charge") return;
			if (data == "Charge") {
				this.isFisrtOpen = false;
			}

			// //活动判断
			// if (data == "NewYear" && NewYearManager.s_instance.isNeedClose()) {
			// 	ToastHelper.showTip("端午活动于6月2号至6月9号期间开启！");
			// 	return;
			// }

			//消费者节活动判断
			// if (data == "NewYDailyActivityWindowear") {
			//     let actId = DailyActivityManager.s_instance.getActivityId().ConsumerDay;
			//     if (!DailyActivityManager.s_instance.checkActIsCanOpen(actId)) {
			//         ToastHelper.showTip(DailyActivityTips.GetLang().text4);
			//         return;
			//     }
			// }

			WindowHelper.s_instance.openWnd(data, null, params);
			let windowList = {
				FirstPackage: this.getActivityBtnNodeByName("FirstPackage"),
			};
			if (Object.keys(windowList).includes(data)) {
				GameSimpleDataCacheManager.s_instance.setLoginCacheValue(data, true);
			}

			if (data == "IntegralChestWindow") {
				this.getActivityBtnNodeByName("IntegralChestWindow").getChildByName("guide").active = false;
			}
		}
	}

	@message(EventName.Presonal)
	updatePersonal() {
		this.playName.string = Global.s_instance.avatar.playerName;
		const tbl2: EmployeeTbl = GTable.getEmployeeTblById(
			Global.s_instance.avatar.playerIcon
		);
		Loader.loadEmployeeIconImg(tbl2.Img, (img: cc.SpriteFrame) => {
			this.PlayHeadSp.spriteFrame = img;
		});
		//头像框
		const _tbl = GTable.getMaterialTblById(Global.s_instance.avatar.headFrame);
		if (_tbl) {
			Loader.loadCommonById(_tbl.id, (img: cc.SpriteFrame) => {
				this.PlayHeadFrameSp.spriteFrame = img;
			});
		}
	}

	@message(EventName.refAchevementMission)
	refAchievementGuide() {
		this.guideNodes[GuideBtn.Reward].active =
			WeakGuideHelper.s_instance.isAchievementGuide();
	}

	@message([
		EventName.refBossOrder,
		EventName.showDeliverMan,
		EventName.addHamsterOrder,
		EventName.addOrder,
	])
	checkMakeRedPoint() {
		this.makeAnim.play("PotIdle");
		this.makeAnim.play();
		this.makeRedPoint.active = false;
		let ids = OrderManager.s_instance.getAllOrderFormulaId();
		for (let i = 0; i < ids.length; ++i) {
			if (OrderManager.s_instance.getCountByFormulaId(ids[i]) > 0) {
				this.makeRedPoint.active = true;
				this.makeAnim.play("PotSmall_Ani");
				this.makeAnim.play();
				return;
			}
		}
	}

	private facilityTbls: Array<FacilityTbl> = [];
	@message(EventName.refFacilityEmployee)
	checkBuildingRedPoint() {
		this.buildingRedPoint.active = false;

		if (this.facilityTbls.length == 0) {
			let tbls = GTable.getAllFacilityTbl();
			Object.keys(tbls).forEach((str) => {
				this.facilityTbls.push(tbls[str]);
			});
		}

		let stock = FacilityManager.s_instance.getFacilityStock();
		let workplace = FacilityManager.s_instance.getAllBuildingFacilityId();
		this.facilityTbls.sort((a, b) => stock.indexOf(b.id) - stock.indexOf(a.id));
		const builded = this.facilityTbls.filter(
			(tbl) => workplace.indexOf(tbl.id) > -1
		);
		const canBuild = this.facilityTbls.filter(
			(tbl) => stock.indexOf(tbl.id) > -1
		);
		const lock = this.facilityTbls.filter((tbl) => {
			const build = builded.map((tbl) => tbl.id).indexOf(tbl.id) > -1;
			const stock = canBuild.map((tbl) => tbl.id).indexOf(tbl.id) > -1;
			return !build && !stock;
		});
		const renderTbls = canBuild.concat(lock).concat(builded);

		let bol: boolean = false;
		for (let i = 0; i < renderTbls.length; ++i) {
			let tbl = renderTbls[i];
			if (tbl.Type == 6) continue;
			if (tbl.Type <= 2) {
				let uniqueId = FacilityManager.s_instance.getEmployeeSlot(tbl.id);
				if (uniqueId <= -1) {
					bol = true;
					break;
				}
			}
		}

		this.buildingRedPoint.active = bol;
	}

	@message([
		EventName.refMission,
		EventName.refLevel,
		EventName.refMoney,
		EventName.refTrophy,
	])
	refLevelUpGuide() {
		this.guideNodes[GuideBtn.Personal].active =
			MissionManager.s_instance.canUpgrade();
	}

	@message(EventName.checkNewFormulaRedDot)
	checkNewFormulaRedDot() {
		this.NewFormulaRedDot.active = false;
	}

	public isFisrtOpen: boolean = true;
	// @message([EventName.refLevel, EventName.refMission, EventName.refAchevementMission, EventName.checkUnlockUI, EventName.monthCardcharge])
	checkUIUnlock() {
		// 小护士
		const lv = PlayerManager.s_instance.getLevel();
		if (lv >= 1 && !PropertyManager.s_instance.get("timeNorseData").isShow) {
			let _data = PropertyManager.s_instance.get("timeNorseData");
			_data.time = GameDataManager.s_instance.getDateNow();
			_data.isShow = true;
			_data.isGet = false;
			PropertyManager.s_instance.set("timeNorseData", _data);
			Dispatcher.dispatchEvent(EventName.timeEmployee); // 发送事件
		}

		// 一键做菜和收取按钮
		// if (PropertyManager.s_instance.isMonthCard1) {
		if (PlayerManager.s_instance.isClearAd()) {
			this.aKeyGetBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, this.btnMaterial[0]);
		} else {
			this.aKeyGetBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, this.btnMaterial[1]);
		}
		// if (PropertyManager.s_instance.isMonthCard2) {
		if (PlayerManager.s_instance.isClearAd()) {
			this.aKeyMakeBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, this.btnMaterial[0]);
		} else {
			this.aKeyMakeBtn
				.getComponent(cc.Sprite)
				.setMaterial(0, this.btnMaterial[1]);
		}

		this.aKeyGetBtn.active = GameDataManager.s_instance.checkSystemOpen(
			GameDef.SystemUnlockId.monthCard
		);

		this.aKeyMakeBtn.active = GameDataManager.s_instance.checkSystemOpen(
			GameDef.SystemUnlockId.monthCard
		);

		this.checkIntegralBtnState();
		if (!HandsomeMiniGameSDK.isShowPay) {
			this.aKeyGetBtn.active = false;
			this.aKeyMakeBtn.active = false;
			this.cionbuyNode.active = false;
			this.buyNode.active = false;
		}

		// 字节除了安卓可以检测外 ios没有检测
		this.addDesktopNode.active =
			HandsomeMiniGameSDK._system == SystemEnum.Android &&
			HandsomeMiniGameSDK._platform == PlatformEnum.bytedance &&
			!MiniGameManager.s_instance.get("collectAwardIsGet_by");
		// 微信
		this.CollectAwardBtn.active =
			PlatformConfig.minichannel == "YiMei" &&
			HandsomeMiniGameSDK._system != null &&
			HandsomeMiniGameSDK._platform == PlatformEnum.weChat &&
			!MiniGameManager.s_instance.get("collectAwardIsGet");
	}

	@message([
		EventName.refLevel,
		EventName.refMission,
		EventName.refAchevementMission,
		EventName.checkUnlockUI,
		EventName.monthCardcharge,
	])
	newcheckUnLock() {
		let data = PropertyManager.s_instance.get("rightBtnOne");
		let openRight = false;
		if (
			GameDataManager.s_instance.checkSystemOpen(
				GameDef.SystemUnlockId.monthCard
			) &&
			data[0] == 0
		) {
			openRight = true;
			data[0] = 1;
		}
		if (
			GameDataManager.s_instance.checkSystemOpen(GameDef.SystemUnlockId.Fund) &&
			data[1] == 0
		) {
			openRight = true;
			data[1] = 1;
		}
		if (
			GameDataManager.s_instance.checkSystemOpen(
				GameDef.SystemUnlockId.charge
			) &&
			data[2] == 0
		) {
			openRight = true;
			data[2] = 1;
		}
		if (
			GameDataManager.s_instance.checkSystemOpen(
				GameDef.SystemUnlockId.clearAd
			) &&
			!PlayerManager.s_instance.isClearAd() &&
			data[3] == 0
		) {
			openRight = true;
			data[3] = 1;
		}

		this.checkUIUnlock();
	}

	@message(EventName.refFacilityStock)
	refFacilityTips() {
		this.facilityTips.active =
			FacilityManager.s_instance
				.getFacilityStock()
				.filter(
					(id) => BattleMapConfigHelper.s_instance.getFacilityMap(id) == null
				).length > 0;
	}

	@message([
		EventName.refMission,
		EventName.refLevel,
		EventName.refMoney,
		EventName.refTrophy,
	])
	refScienceTips() {
		this.scienceTips.active = MissionManager.s_instance.checkMissionRedDot();
	}

	@message(EventName.refLevel)
	refreshLevel() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.LvNameLabel.string = GModel.mission.levelTbl.LevelName;
		} else {
			const lv = PlayerManager.s_instance.getLevel();
			const Tbl = MissionManager.s_instance.getMissionLvTbl(lv);
			this.LvNameLabel.string = Tbl.LevelName;
			// Loader.loadLvIconImg(Tbl.Icon, (img: cc.SpriteFrame) => {
			//     this.LvRankSp.spriteFrame = img;
			// })
		}
	}

	@message(EventName.refTrophy)
	refreshTrophy() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.ThrophyLabel.string = numToString.s_instance.getNumStringOn10000(
				GModel.knapsack.getStorageById(2)
			);
		} else {
			this.ThrophyLabel.string = numToString.s_instance.getNumStringOn10000(
				PlayerManager.s_instance.getTrophy()
			);
		}
	}

	@message(EventName.openMakeWnd)
	openMakeWnd(id: number) {
		this.guideNodes[GuideBtn.Make].active = false;
		this.getComponent(ManufactureControl).openMakeWnd(id);
	}

	@message([EventName.refDailyMission, EventName.refAchevementMission])
	checkMissionRedDot() {
		this.MissionRedDot.active = MissionManualManager.s_instance.isShowRedDot();
	}

	// @message(EventName.checkFreeDiamondRedDot)
	// checkDimaondGiftRedDot() {
	//     let cfg: ConfigTbl = GTable.getConfigTblById(ConfigId.FreeDimaondCfgId);
	//     let count = PlayerManager.s_instance.getFreeDiamondData().videoCount;
	//     let idx = PlayerManager.s_instance.getTodayDiamondGetIdx();
	//     let length = cfg.Cfg.length / 2;
	//     let diamond = 0;
	//     for (let i = 0; i < length; i++) {
	//         if (idx.indexOf(i) === -1 && count >= cfg.Cfg[2 * i]) {
	//             diamond += cfg.Cfg[2 * i + 1];
	//         }
	//     }
	//     this.dimaondGiftRedDot.active = diamond > 0;
	// }

	@message(EventName.refAchevementMission)
	refMissionTip() {
		const data =
			MissionManualManager.s_instance.getMissionManualData().achievementMission;
		if (data) {
			this.MissionTip.node.parent.active = true;
			const state = LvMissionDataHelper.getState(data);
			if (state === MissionState.FINISH) {
				this.MissionTip.node.active = false;
				this.missionProgressNode.active = false;
				this.MissionTip.node.parent.getChildByName("reward").active = true;
				if (
					!this.missionTipsAnim.getAnimationState(
						this.missionTipsAnim.getClips()[0].name
					).isPlaying
				) {
					this.missionTipsAnim.play();
				}
			} else {
				const tbl =
					GTable.getAchievementMissionTblById(data.id) ||
					GTable.getSubAchievementMissionTblById(data.id);
				if (tbl == null) return;
				const description = LvMissionDataHelper.getMissionDescription(tbl);
				const des = LanguageTool.paramAppend(tbl.Description, [
					description.name.toString(),
					description.count.toString(),
					description.extra.toString()
				]);
				this.MissionTip.string = LanguageTool.setLabelString(des);

				this.MissionTip.node.active = true;
				this.missionProgressNode.active = true;
				this.MissionTip.node.parent.getChildByName("reward").active = false;
				this.missionProgressNode.children[0].getComponent(cc.Label).string =
					data.progress.toString();
				this.missionProgressNode.children[1].getComponent(cc.Label).string =
					"/" + data.demand;
				this.missionTipsAnim.setCurrentTime(0);
				this.missionTipsAnim.stop();
				this.missionProgressNode.y = 0;
			}
		} else {
			this.MissionTip.node.parent.active = false;
		}
	}

	@message(EventName.refBossOrder)
	checkBossOrderRedDot() {
		if (
			GameDataManager.s_instance.checkSystemOpen(
				GameDef.SystemUnlockId.bossOrder
			)
		) {
			this.BossOrderRedDot.active =
				NewBossOrderManager.s_instance.checkRedDot();
		} else {
			this.BossOrderRedDot.active = false;
		}
	}

	openPromotionRechargeWindows() {
		WindowHelper.s_instance.openWnd("PromotionRechargeWindow", null, []);
		GameSimpleDataCacheManager.s_instance.setLoginCacheValue(
			"PromotionRecharge",
			true
		);
	}
	onMissionDialogClick() {
		const data =
			MissionManualManager.s_instance.getMissionManualData().achievementMission;
		if (data) {
			const state = LvMissionDataHelper.getState(data);
			this.guideNodes[GuideBtn.Reward].active = false;
			if (state === MissionState.FINISH) {
				MissionManualManager.s_instance.obtainAchievementMissionReward();
			} else {
				const tbl =
					GTable.getAchievementMissionTblById(data.id) ||
					GTable.getSubAchievementMissionTblById(data.id);
				LvMissionDataHelper.goToMission(
					tbl.DemandType,
					tbl.TargetId,
					WindowName.Mission,
					true
				);
			}
		}
	}

	@message(EventName.hideMainUI)
	hideMainUI() {
		cc.tween(this.topNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { y: cc.winSize.height / 2 + 400 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.topLeftNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { x: -cc.winSize.width / 2 - 700 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.bottomNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { y: -cc.winSize.height / 2 - 700 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.leftNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { x: -cc.winSize.width / 2 - 400 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.rightNode)
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.to(0.15, { x: cc.winSize.width / 2 + 400 }, { easing: "sineInOut" })
			.start();
	}

	@message(EventName.showMainUI)
	showMainUI() {
		cc.tween(this.topNode)
			.to(
				0.15,
				{ y: cc.sys.getSafeAreaRect().height / 2 - 78 },
				{ easing: "sineInOut" }
			)
			.start();

		cc.tween(this.bottomNode)
			.call(() => {
				this.bottomNode.scaleY = 1;
			})
			.to(0.15, { y: -cc.winSize.height / 2 + 104 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1.1 }, { easing: "sineInOut" })
			.to(0.075, { scaleY: 1 }, { easing: "sineInOut" })
			.call(() => {
				Dispatcher.dispatchEvent(EventName.MainUIShowed);
			})
			.start();

		cc.tween(this.leftNode)
			.to(0.15, { x: -cc.winSize.width / 2 + 70 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.rightNode)
			.to(0.15, { x: cc.winSize.width / 2 - 70 }, { easing: "sineInOut" })
			.start();

		cc.tween(this.topLeftNode)
			.to(0.15, { x: -cc.winSize.width / 2 + 10 }, { easing: "sineInOut" })
			.start();
	}

	@message(EventName.showGuide)
	showGuide(type: number) {
		if (type == 4) return;

		let guide = GuidanceManager.s_instance.getGuidance();
		// if(type == GuideBtn.Mission){
		//     if(MissionManager.s_instance.isMissionComplete(guide[0])) {
		//         GuidanceManager.s_instance.finishGuidance(guide[0]);
		//         return;
		//     }
		// } else
		if (type == GuideBtn.Facility) {
			let workplace = FacilityManager.s_instance.getWorkingProcessFacility();
			if (workplace.indexOf(guide[0]) > -1) {
				GuidanceManager.s_instance.finishGuidance(guide[0]);
				return;
			}
		}
		this.guideNodes[type].active = true;
	}

	@message(EventName.showNewFunctionGuide)
	showNewGuide(path: string) {
		this.focusNode = cc.find(path);
		if (this.focusNode) {
			this.newGuide.setPosition(
				this.node.convertToNodeSpaceAR(
					this.focusNode.convertToWorldSpaceAR(cc.Vec2.ZERO)
				)
			);
			this.newGuide.active = true;
		}
	}

	onTest(editbox: cc.EditBox) {
		let key = editbox.string;
		NetworkManager.post(
			"getCdKey",
			{
				userId: GameDataManager.s_instance.getUserId(),
				key,
			},
			(data) => {
				console.log(data);
			}
		);
	}

	openMonthCardWindows() {
		// WindowHelper.s_instance.openWnd("MonthCardOriginWindow", null, []);
		WindowHelper.s_instance.openWnd("ClearAdsOriWindow")
	}
	/**
	 * 一键领取
	 */
	@CLICKLOCK(1)
	aKeyGetFunc() {
		// if (!PropertyManager.s_instance.isMonthCard1)
		if (!PlayerManager.s_instance.isClearAd())
			return this.openMonthCardWindows();
		Dispatcher.dispatchEvent(EventName.AkeyGet);
	}

	/**
	 * 一键做菜
	 */
	@CLICKLOCK(1)
	aKeyCookFunc(e?) {
		/* 
			1、一键做菜功能 （一次填满）
			2、优先级 老板大订单 雷达任务 蜗牛订单 到地鼠订单
			3、判断是否当前开启了老板大订单 再判断是否开启蜗牛大订单 最后判断当前是否还有地鼠订单 如果全无则一键做菜功能失效 提示暂无订单可做
			4、获取当前可以做菜格子（如果被占位了就不需要）
		*/
		// if (!PropertyManager.s_instance.isMonthCard2)
		if (!PlayerManager.s_instance.isClearAd())
			return this.openMonthCardWindows();
		OrderManager.s_instance.completeAllOrder();
		let _slotLevel = PlayerManager.s_instance.getSlotLevel();
		let startNum = 0;

		let foodArr: number[][] = []; // 要做的食物
		/*  
			做菜逻辑
			1、获取商品需要的id和数量
			2、获取仓库的库存数量
			3、对比数量，如果不够贼需要记录下来 继续遍历
			4、如果库存够、加入数组
		*/

		// 获取探险笔记的需求
		let demand = ExploreManager.s_instance.exploreNoteDemand();
		demand.forEach((item) => {
			if (!this.Find(foodArr, item[0])) {
				foodArr.push([
					item[0],
					OrderManager.s_instance.getCountByFormulaId(item[0]),
				]);
			}
		});

		if (
			GameDataManager.s_instance.checkSystemOpen(
				GameDef.SystemUnlockId.bossOrder
			)
		) {
			// 老板大订单数据
			let _newBossOrderData =
				NewBossOrderManager.s_instance.getBossOrderData().orders;
			for (let i = 0; i < _newBossOrderData.length; i++) {
				if (_newBossOrderData[i]) {
					for (let k = 0; k < _newBossOrderData[i].require.length; k++) {
						if (!this.Find(foodArr, _newBossOrderData[i].require[k].id)) {
							foodArr.push([
								_newBossOrderData[i].require[k].id,
								OrderManager.s_instance.getCountByFormulaId(
									_newBossOrderData[i].require[k].id
								),
							]);
						}
					}
				}
			}
		}

		// 雷达任务
		const radarMission = RadarManager.s_instance.getCurrentEnteredMission();
		if (radarMission) {
			radarMission.events.forEach((e, i) => {
				if (i >= radarMission.progress) {
					if (e.type === RadarEventType.Order) {
						const event = e as RadarOrderEvent;
						event.require.forEach((item) => {
							if (!this.Find(foodArr, item.id)) {
								foodArr.push([
									item.id,
									OrderManager.s_instance.getCountByFormulaId(item.id),
								]);
							}
						});
					}
				}
			});
		}

		// 蜗牛数据
		if (Global.s_instance.isDeliveryOpen) {
			let _delivery = OrderManager.s_instance.getTakeawayOrders();
			for (let i = 0; i < _delivery.length; i++) {
				if (!this.Find(foodArr, _delivery[i].formulaId)) {
					foodArr.push([
						_delivery[i].formulaId,
						OrderManager.s_instance.getCountByFormulaId(_delivery[i].formulaId),
					]);
				}
			}
		}

		// 获取老鼠的订单
		if (OrderManager.s_instance.getHamsterCount() > 0) {
			let _hamsterOrders = OrderManager.s_instance.getHamsterOrders();
			for (let i = 0; i < _hamsterOrders.length; i++) {
				if (!this.Find(foodArr, _hamsterOrders[i].formulaId)) {
					foodArr.push([
						_hamsterOrders[i].formulaId,
						OrderManager.s_instance.getCountByFormulaId(
							_hamsterOrders[i].formulaId
						),
					]);
				}
			}
		}

		console.log("foodArr:", foodArr);
		// 已经找到所需食物 和 所需做的订单
		let isTrue: boolean = false;
		for (let i = 0; i < foodArr.length; i++) {
			if (foodArr[i][1] > 0) {
				let formulaArr = this.getIsFormula(foodArr[i]);
				for (let k = 0; k < formulaArr.length; k++) {
					for (let j = 0; j < formulaArr[k][1]; j++) {
						if (startNum > _slotLevel) return;
						if (
							OrderManager.s_instance.addOrder(
								formulaArr[k][0],
								e.target,
								true
							)
						) {
							isTrue = true;
							startNum++;
						} else {
							console.log("formulaArr[k][0] =", formulaArr[k][0])
							console.log("制作出现材料不足")
							break;
						}
					}
				}
			}
		}
		if (!isTrue) {
			ToastHelper.showTip(MultilingualAllCode.MainUI.text2);
		}
	}
	openTestTransfer() {
		WindowHelper.s_instance.openWnd("MaterialTransformWindow");
	}
	// 判断当前的二级菜单是否需要额外的一级菜单 如果有返回id 无则为0
	getIsFormula(formulaArr: number[]) {
		let rFormualId: number[][] = []; // 返回出去需要做
		let orderID = formulaArr[0]; // 订单ID
		let orderCount = formulaArr[1]; // 订单数量
		console.log("formulaArr:", formulaArr);
		let data = FormulaManager.s_instance.getFormulaTblById(orderID); // 食谱
		for (let i = 0; i < data.InputMaterial.length; i++) {
			let m = data.InputMaterial[i]; // 食材ID
			let iq = Math.floor(
				data.InputQuantity[i] * BuffHelper.getFormulaMaterialsReduceBuff(m)
			); // 单个订单消耗
			let _malTb1 = GTable.getMaterialTblById(m); // 是否2级食材
			if (_malTb1.Type == 1) {
				let _kna = KnapsackManager.s_instance.getGoodsById(m); // 库存
				let canAdd = 0; // 可以做的数量
				if (_kna >= iq) {
					canAdd = Math.floor(_kna / iq);
				}
				let difAdd = orderCount - canAdd; // 食材差值

				// 可以做的数量
				if (canAdd > 0) {
					rFormualId.push([orderID, canAdd]);
				}
				else if (difAdd < 0) {//防止buff计算后不能为负数
					console.log("处理buff计算后为负数逻辑")
					rFormualId.push([m, difAdd * iq]);
				}
				if (difAdd > 0) {
					rFormualId.push([m, difAdd * iq]);
				}
			}
		}
		// 如果都足够 说明可以生产
		if (rFormualId.length == 0) {
			rFormualId.push(formulaArr);
		}

		return rFormualId;
	}

	public Find(array, target) {
		for (let i = 0; i < array.length; i++) {
			const element = array[i];
			if (element[0] == target) {
				return true;
			}
		}
		return false;
	}

	@message(EventName.leaveRaceScene)
	Visiable() {
		this.node.opacity = 255;
	}

	@message(EventName.enterRaceScene)
	Invisible() {
		this.node.opacity = 0;
	}

	// 字节 客服按钮、录制 代码---------------------------------------------------------------------------------------------------------
	@message(EventName.recordShare)
	recordShareShow() {
		this.recordShareNode.active = true;
		if (HandsomeMiniGameSDK._platform != PlatformEnum.bytedance)
			return (this.recordShareNode.active = false);
		this.recordShareNode.getChildByName("label").getComponent(cc.Label).string =
			"开始录制";
		this.recordShareNode.getChildByName("dia").active =
			!PropertyManager.s_instance.get("recordAward");
	}

	@CLICKLOCK(1)
	recordShareHandle() {
		if (
			PlatformConfig.minichannel == "YiMei" &&
			HandsomeMiniGameSDK.channelSDK
		) {
			if (!HandsomeMiniGameSDK.channelSDK.getIsStart()) {
				HandsomeMiniGameSDK.channelSDK.recorderStart();
				this.recordShareNode
					.getChildByName("label")
					.getComponent(cc.Label).string = "停止录制";
			} else {
				HandsomeMiniGameSDK.channelSDK.recorderStop();
				this.recordShareNode
					.getChildByName("label")
					.getComponent(cc.Label).string = "开始录制";
			}
		}
	}

	private handleClick: Function = null;
	private handleError: Function = null;
	async showContactBtn() {
		let _data = null;
		if (SDKManager.s_instance.getChannel().loadingData) {
			_data = JSON.parse(SDKManager.s_instance.getChannel().loadingData);
		}
		if (
			HandsomeMiniGameSDK._system &&
			HandsomeMiniGameSDK._platform == PlatformEnum.bytedance &&
			HandsomeMiniGameSDK.channelSDK
		) {
			try {
				this.ContactNode.active = true;
				let self = this;
				//@ts-ignore
				var res = tt.getSystemInfoSync();
				if (
					res.appName == "novel_fm" ||
					res.appName == "novelapp" ||
					res.appName == "reading"
				)
					return;
				console.log("res:", res);

				let design = cc.view.getDesignResolutionSize();
				let sfbl = design.width / res.screenWidth; // 缩放比例

				let imgCache = await HandsomeMiniGameSDK.channelSDK.downImage();
				console.log("imgCache:", imgCache);

				const cnode = this.ContactNode
				const worldPos = cnode.parent.convertToWorldSpaceAR(cnode.getPosition())
				const width = cnode.width / sfbl * cnode.scaleX
				const height = cnode.height / sfbl * cnode.scaleY
				const top = (cc.winSize.height - worldPos.y - cnode.height * 0.5 * cnode.scaleY) / sfbl
				const left = (worldPos.x - cnode.width * 0.5 * cnode.scaleX) / sfbl
				cnode.opacity = 0
				console.log({ left, top, width, height, sfbl })
				let style = {
					left,
					top,
					width,
					height,
					backgroundColor: "#ffffff",
					borderRadius: 4,
					borderColor: "#000000",
					borderWidth: 0,
					fontSize: 0,
					lineHeight: 0,
					textAlign: "center",
					textColor: "#000000",
				}

				if (Global.s_instance.ContactBtn == null) {
					//@ts-ignore
					Global.s_instance.ContactBtn = tt.createContactButton({
						type: "image", // image | text
						image: imgCache,
						style,
						success(res) {
							console.log("bytedance contact btn create success", res);
						},
						fail(res) {
							console.log("bytedance contact btn create fail", res);
						},
						complete(res) {
							console.log("bytedance contact btn create complete", res);
						},
					});
					// 点击事件
					self.handleClick = () => {
						console.log("点击客服按钮");
					};

					Global.s_instance.ContactBtn.onTap(self.handleClick); // 监听点击事件
					self.handleError = (res) => {
						console.log(res.errMsg);
					};

					Global.s_instance.ContactBtn.onError(self.handleError); // 监听错误

					Global.s_instance.ContactBtn.show(); // 显示按钮
				}
			} catch (error) {
				console.log(error)
				console.log(`字节客服按钮，获取系统信息失败`);
			}
		} else if (PlatformConfig.minichannel == "WanXin" && _data["showContactHandle"] && HandsomeMiniGameSDK.channelSDK) {
			this.ContactNode.active = true;
		}
		else {
			this.ContactNode.active = false;
		}
	}

	// 客服按钮监听 只对番茄平台有效
	openContactHandle() {
		try {
			if (PlatformConfig.minichannel == "WanXin") {
				HandsomeMiniGameSDK.channelSDK.redirectCustomer();
				return;
			}

			//@ts-ignore
			var res = tt.getSystemInfoSync();
			if (
				res.appName == "novel_fm" ||
				res.appName == "novelapp" ||
				res.appName == "reading"
			) {
				WindowHelper.s_instance.openWnd("Message", () => { }, [
					MultilingualAllCode.MainUI.text1,
				]);
			}
		} catch (error) {
			console.log(`获取系统信息失败`);
		}
	}
	//--------------------------------------------------------------------------------------------

	// 点击添加桌面按钮
	openAddDesktopHandle() {
		if (!MiniGameManager.s_instance.get("collectAwardIsGet_by")) {
			WindowHelper.s_instance.openWnd("AddPhoneWindow", () => { }, ["111"]);
		}
	}

	@message(EventName.refDimaond)
	refreshDiamond() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.moneyLbl.string = GModel.knapsack.getStorageById(1).toString();
		} else {
			this.diamondLbl.string = PlayerManager.s_instance.getDiamond().toString();
		}
	}
	@message(EventName.refMoney)
	refreshMoney() {
		if (GameDef.SystemInclude.serverSettlement) {
			this.moneyLbl.string = numToString.s_instance.getNumStringOn10000(
				GModel.knapsack.getStorageById(0)
			);
		} else {
			this.moneyLbl.string = numToString.s_instance.getNumStringOn10000(
				PlayerManager.s_instance.getMoney()
			);
		}
	}

	// 去商场
	onGotoChargeClick(event, data) {
		if (!HandsomeMiniGameSDK.isShowPay) return;
		this.isFisrtOpen = false;
		WindowHelper.s_instance.openWnd("ChargeOrigin", null, [
			{ shopType: "normal", defaultPage: 0 },
		]);
	}

	//神像点击
	onGodClick() {
		if (PlayerManager.s_instance.getLevel() >= 1) {
			WindowHelper.s_instance.openWnd("GodWindow");
		} else {
			ToastHelper.showToast(MultilingualAllCode.MainUI.text4);
		}
	}

	onNewbieTaskClick() {
		WindowHelper.s_instance.openWnd("NewbieTaskWindow", null, [0]);
	}
	// 微信收藏有礼弹窗
	onCollectAwardWindowClick() {
		WindowHelper.s_instance.openWnd("CollectAwardWindow", null, [0]);
	}

	private youyiServiceData: any = null;
	public issuerData: any = null;
	// 检测玩家社区还是专属客服
	checkPlayerCommunityAndService() {
		this.ServiceNode.active = false;
		this.PlayerCommunityNode.active = false;
		// 如果小游戏不开始支付 则不展示
		if (!HandsomeMiniGameSDK.isShowPay) return;
		let data = SDKManager.s_instance.getChannel();
		if (data.displayFun) {
			console.log("允许展示按钮：", data.tiredCharge);
			console.log("累充金额", GameActivityHelper.s_instance.getPlayerMoney());
			console.log(
				"累充金额",
				data.tiredCharge >= GameActivityHelper.s_instance.getPlayerMoney()
			);
			this.issuerData = data.issuer;
			if (this.issuerData == "易美") {
				// 1、判断当前玩家充值情况
				// 2、如果当前累充够 则开启开启按钮
				if (
					data.tiredCharge <= GameActivityHelper.s_instance.getPlayerMoney()
				) {
					console.log("开启玩家社区Fun");
					this.youyiServiceData = true;
					this.PlayerCommunityNode.active = true;
				}
			} else if (this.issuerData == "游逸") {
				// 1、判断当前累充金额
				if (
					data.tiredCharge <= GameActivityHelper.s_instance.getPlayerMoney()
				) {
					// 2、是否与后台data配置的时间相同
					// 3、是否在当前时间段内
					if (data.youYiData == null) return;
					let _youYiData = JSON.parse(data.youYiData);
					let regtime = new Date(
						Global.s_instance.serverData.user.create_time
					).getTime();
					console.log(regtime);
					console.log("data:", data);
					for (let i = 0; i < _youYiData.length; i++) {
						let _y = _youYiData[i];
						console.log("_youYiData:", _y);
						if (regtime >= _y.startTime && regtime <= _y.endTime) {
							this.youyiServiceData = _y;
							this.ServiceNode.active = true;
							// 开启
							break;
						}
					}
				}
			}
		}
	}

	// 易美弹出玩家社区
	openPlayerCommunityWindow() {
		if (this.youyiServiceData != null) {
			WindowHelper.s_instance.openWnd("PlayerCommunityWindow");
		}
	}

	// 游逸弹窗 客服
	openServiceWindow() {
		console.log("this.youyiServiceData:", this.youyiServiceData);
		if (this.youyiServiceData != null) {
			WindowHelper.s_instance.openWnd("ServiceWindow", null, [
				this.youyiServiceData,
			]);
		}
	}
	private rightBtnsExpansion: boolean = false;
	private leftBtnsExpansion: boolean = false;
	// 跳过处理
	private readonly skipTipProcess: string[] = [
		"RaceOpen",
		"FriendsWindow",
		"Email",
		"Employee",
	];
	// 跳过处理
	private readonly skipProcess: string[] = [
		"ContactBtnImage",
		"ServiceWindow",
		"PlayerCommunityWindow",
		"AddPhoneWindow",
		"CollectAwardWindow",
		"recordShare",
	];
	private DynamicTimePackBtnMap: Map<number, cc.Node> = new Map();
	scrollViewBtnClick(_: any, data: string) {
		if (data === "left") {
			this.leftBtnsExpansion = !this.leftBtnsExpansion;
			this.updateLeftBtns();
		} else if (data === "right") {
			this.rightBtnsExpansion = !this.rightBtnsExpansion;
			this.updateRightBtns();
		}
	}
	//注意不处理[]

	@message([EventName.LevelUp, EventName.BuyTimePack])
	updateLeftBtns() {
		this.leftNode.active = true
		let curShowCount = 0;
		this.LeftActivityBtnContainer.children.filter(n => n.name !== "ScrollBtn").forEach(node => {
			const winName = node.name
			if (!WindowsStateCheckHelper.s_instance.WindowsList.includes(winName)) return
			if (this.skipProcess.indexOf(winName) > -1) {
				curShowCount = curShowCount + (node?.active ? 1 : 0);
				return;
			}
			if (!HandsomeMiniGameSDK.isShowPay) {
				node.active = false;
				return;
			}
			let state = WindowsStateCheckHelper.s_instance.getWindowsState(winName);
			node.active = state.bshow && (this.leftBtnsExpansion || curShowCount < GameDef.SystemInclude.LeftBtnsShrinkShowCount);
			curShowCount = curShowCount + (state.bshow ? 1 : 0);
			if (!(this.skipTipProcess.indexOf(winName) > -1)) {
				node.getChildByName("redTip").active = state.btip;
			}
		});
		this.leftScrollViewBtn.node.angle = this.leftBtnsExpansion ? 0 : 180;
		this.leftScrollViewBtn.node.active = curShowCount !== 0;
	}
	//注意不处理['ContactBtnImage', 'ServiceWindow', 'PlayerCommunityWindow']三个按钮(耦合，不好改)，让它保持原逻辑就好
	@message([EventName.LevelUp, EventName.BuyTimePack])
	updateRightBtns() {
		if (ForceGuideManager.s_instance.isGuiding()) {
			this.rightNode.active = false;
			return;
		}
		this.rightNode.active = true;
		let curShowCount = 0;
		this.rightScrollViewBtn.node.angle = this.rightBtnsExpansion ? 0 : 180;
		this.RightActivityBtnContainer.children.filter(n => n.name !== "ScrollBtn").forEach(node => {
			const winName = node.name
			if (!WindowsStateCheckHelper.s_instance.WindowsList.includes(winName)) return
			if (this.skipProcess.indexOf(winName) > -1) {
				curShowCount = curShowCount + (node?.active ? 1 : 0);
				return;
			}
			if (!HandsomeMiniGameSDK.isShowPay) {
				node.active = false;
				return;
			}
			let state = WindowsStateCheckHelper.s_instance.getWindowsState(winName);
			node.active = state.bshow && (this.rightBtnsExpansion || curShowCount < GameDef.SystemInclude.rightBtnsShrinkShowCount);
			curShowCount = curShowCount + (state.bshow ? 1 : 0);
			node.getChildByName("redTip").active = state.btip;
		});
		//有一些入口按钮是动态生成的，这些按钮不要插入倒一，(倒数第一永远是箭头收纳)
		//动态生成的限时礼包按钮入口
		const list = PackManager.s_instance.getTimePackList();
		list.forEach((info) => {
			if (!this.DynamicTimePackBtnMap.has(info.ruleCode)) {
				const btn = cc.instantiate(this.DynamicTimePackBtnPrefab);
				btn.getComponent(TimePackBtn).init(info);
				this.rightLayoutContent.node.addChild(
					btn,
					undefined,
					`TimePack${info.ruleCode}`
				);
				this.DynamicTimePackBtnMap.set(info.ruleCode, btn);
			}
		});
		this.DynamicTimePackBtnMap.forEach((btn, id) => {
			if (!HandsomeMiniGameSDK.isShowPay) {
				btn.active = false;
				return;
			}
			let state = {
				bshow: list.some((item) => item.ruleCode === id),
				btip: false,
			};
			btn.active =
				state.bshow &&
				(this.rightBtnsExpansion ||
					curShowCount < GameDef.SystemInclude.rightBtnsShrinkShowCount);

			curShowCount = curShowCount + (state.bshow ? 1 : 0);
			btn.getChildByName("redTip").active = state.btip;
		});
		this.updateGatherBtnSp();
	}
	updateGatherBtnSp() {
		//收集活动的图标在表配置项里，所以更新一下
		// let lists = ["NewActivityWindow", "ArborDayWindow", "ArborDayFreeWindow"];
		let lists = ["NewActivityWindow"];
		lists.forEach((winName) => {
			let type: ActivityType;
			if (winName === "NewActivityWindow") {
				type = ActivityType.New;
			}
			// else if (winName === "ArborDayWindow") {
			// 	type = ActivityType.Normal;
			// } else if (winName === "ArborDayFreeWindow") {
			// 	type = ActivityType.Free;
			// }
			const isShow = ActivityHelper.s_instance.isShowActivity(type);
			if (isShow) {
				const tbl = ActivityHelper.s_instance.getActivityTblByType(type);
				Loader.loadMainEntranceImgWithPromise(tbl.EntranceImg, (err, sf) => {
					if (err) console.log(err);
					if (sf) {
						this.getActivityBtnNodeByName(winName).getComponent(cc.Sprite).spriteFrame = sf;
					}
				});
			}
		});

		const isShow = RadarTaskHelper.s_instance.isOpenActivity();
		if (isShow) {
			const tbl = RadarTaskHelper.s_instance.getActivityTblByType();
			Loader.loadMainEntranceImgWithPromise(tbl.EntranceImg, (err, sf) => {
				if (err) console.log(err);
				if (sf) {
					this.getActivityBtnNodeByName("ArborDayWindow").getComponent(cc.Sprite).spriteFrame = sf;
				}
			});
		}

		const isShow2 = MakeTaskHelper.s_instance.isOpenActivity();
		const isShow3 = AthleticsTaskHelper.s_instance.isOpenActivity();
		if (isShow2) {
			const tbl = MakeTaskHelper.s_instance.getActivityTblByType();
			Loader.loadMainEntranceImgWithPromise(tbl.EntranceImg, (err, sf) => {
				if (err) console.log(err);
				if (sf) {
					this.getActivityBtnNodeByName("ArborDayWindow").getComponent(cc.Sprite).spriteFrame = sf;
				}
			});
		}
		else if (isShow3) {
			const tbl = AthleticsTaskHelper.s_instance.getActivityTblByType();
			Loader.loadMainEntranceImgWithPromise(tbl.EntranceImg, (err, sf) => {
				if (err) console.log(err);
				if (sf) {
					this.getActivityBtnNodeByName("ArborDayWindow").getComponent(cc.Sprite).spriteFrame = sf;
				}
			});
		}
		// this.getActivityBtnNodeByName("ArborDayFreeWindow").getComponent(cc.Sprite).spriteFrame = sf;
	}
	handleGatherBtnClick(event: cc.Event, data: string) {
		const type = Number(data);
		if (type === ActivityType.New) {
			WindowHelper.s_instance.openWnd("NewActivityWindow", null, [0]);
			GameSimpleDataCacheManager.s_instance.setLoginCacheValue(
				"NewActivityWindow",
				true
			);
		}

		else if (type === ActivityType.Normal) {
			WindowHelper.s_instance.openWnd("ArborDayWindow", null, [0]);
			GameSimpleDataCacheManager.s_instance.setLoginCacheValue(
				"ArborDayWindow",
				true
			);
		}
		else if (type === ActivityType.Free) {
			WindowHelper.s_instance.openWnd("ArborDayFreeWindow", null, [0]);
			GameSimpleDataCacheManager.s_instance.setLoginCacheValue(
				"ArborDayFreeWindow",
				true
			);
		}
	}
	openRaceOpenWindow() {
		GameDataManager.s_instance.refreshTime();
		RaceStateHelper.s_instance.checkConfig(() => {
			if (RaceStateHelper.s_instance.getRaceState() === RaceState.InRace) {
				WindowHelper.s_instance.openWnd("SceneChangeWindow", null, [
					() => {
						RaceController.s_instance.showRaceScene();
					},
				]);
			} else {
				WindowHelper.s_instance.openWnd("RaceOpen");
			}
		});
	}
	@message([RaceEventName.RefRaceState])
	CheckRaceTip() {
		GameDataManager.s_instance.refreshTime();
		RaceStateHelper.s_instance.checkConfig(() => {
			if (
				GameDataManager.s_instance.checkSystemOpen(
					GameDef.SystemUnlockId.Race
				) &&
				RaceStateHelper.s_instance.getRaceState() === RaceState.CanRegister
			) {
				this.getActivityBtnNodeByName("RaceOpen").getChildByName("Tips").active = true;
			} else {
				this.getActivityBtnNodeByName("RaceOpen").getChildByName("Tips").active = false;
			}
		});
	}
	@message([
		EventName.refreshNewDay,
		EventName.refIntegralPoint,
		EventName.refIntegralTask,
		EventName.refAchevementMission,
	])
	checkIntegralBtnState() {
		let bshow = IntegralChestManager.s_instance.isOpenActivity();
		this.getActivityBtnNodeByName("IntegralChestWindow").active = bshow;
		if (bshow) {
			this.getActivityBtnNodeByName("IntegralChestWindow").getChildByName("redTip").active =
				IntegralChestManager.s_instance.checkRedtip();
			this.getActivityBtnNodeByName("IntegralChestWindow").getChildByName("guide").active =
				IntegralChestManager.s_instance.isNeedWeakGuide();
		}
	}
	@message(EventName.showNewEmployeeTip)
	showNewEmployeeTip() {
		this.getActivityBtnNodeByName("Employee").getChildByName("Tips").active =
			GameDataManager.s_instance.checkSystemOpen(
				GameDef.SystemUnlockId.employee
			) && RedNodeHelper.s_instance.IsNewEmployeeRedDot();
	}
	@message(EventName.hideNewEmployeeTip)
	hideNewEmployeeTip() {
		this.getActivityBtnNodeByName("Employee").getChildByName("Tips").active = false;
	}
	@message(EventName.videoMaterialObtain)
	checkKnapsackRedDot() {
		const list = [110001, 110002, 110003, 110004, 110005];
		this.getActivityBtnNodeByName("IntegralChestWindow").getChildByName("redTip").active = list.some((fId) => {
			const remain = PlayerManager.s_instance.getMaterialObtainTimes(fId);
			return remain > 0 && FacilityManager.s_instance.getFacilityLevel(fId) > 0;
		});
	}

	// 跳庄园
	jumpManor() {
		WindowHelper.s_instance.openWnd("LoadingWindow");
		const scenePath = (() => {
			if (PlatformConfig.miniGameType === "meituan" || HandsomeMiniGameSDK._platform > 0 || cc.sys.platform === cc.sys.WECHAT_GAME) {
				return "resources/Manor/Manor.fire"
			} else {
				return "Manor/Manor.fire"
			}
		})()
		GAssets.preloadScene(scenePath, (progress, total) => {
			console.log("当前加载进度！！！");
		}, () => {
			WindowHelper.s_instance.closeWnd("LoadingWindow");
			GAssets.loadScene(scenePath, (err, scene) => {
				if (!err) {
					// GAssets.releaseAssets("MainScene");
					WindowHelper.s_instance.reInit();
				}
			});
		})
	}

	@message(EventName.blockInputEnable)
	setBlockInput(bshow: boolean) {
		this.globalmask.active = bshow && ForceGuideManager.s_instance.isGuiding();
		if (this.globalmask.active) {
			this.globalmask.zIndex = 100; //遮罩始终在最上方
			console.log("当前遮罩", this.globalmask.active);
		}
	}

	// 海外SDK测试组件展示
	onShowTestSuite() {
		LoongcherrSDK.showTestSuite();
	}

}
