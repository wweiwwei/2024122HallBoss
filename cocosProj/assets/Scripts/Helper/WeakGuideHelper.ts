import GameDef from "../Config/GameDef";
import BattleManager from "../DataManager/BattleManager";
import FacilityManager from "../DataManager/FacilityManager";
import ForceGuideManager from "../DataManager/ForceGuideManager";
import FormulaManager from "../DataManager/FormulaManager";
import GameDataManager from "../DataManager/GameDataManager";
import IntegralChestManager from "../DataManager/IntegralChestManager";
import MissionManager, { LvMissionData } from "../DataManager/MissionManager";
import MissionManualManager from "../DataManager/MissionManualManager";
import NewBossOrderManager from "../DataManager/NewBossOrderManager";
import OrderManager from "../DataManager/OrderManager";
import PlayerManager from "../DataManager/PlayerManager";
import TreasureChestManager from "../DataManager/TreasureChestManager";
import ArrayTool from "../Utils/ArrayTool";

export default class WeakGuideHelper {
	private static _instance: WeakGuideHelper;

	public static get s_instance(): WeakGuideHelper {
		if (!WeakGuideHelper._instance) {
			WeakGuideHelper._instance = new WeakGuideHelper();
		}
		return WeakGuideHelper._instance;
	}

	private GuideFinish = {
		make: false,
		order: false,
		mission: false,
		achievement: false,
	};

	isMakeGuide() {
		if (this.GuideFinish.make) {
			return false;
		}
		const count = FormulaManager.s_instance.getAccMakeCount(31001);
		if (count <= 2) {
			return false;
		}
		if (count >= 10) {
			this.GuideFinish.make = true;
			return false;
		}
		return true;
	}

	isOrderGuide() {
		//只在第一次引导时显示光圈，避免在引导流程抢夺任务的注意
		if (this.GuideFinish.order) {
			return false;
		}
		const times = OrderManager.s_instance.getHamsterOrderTimes();
		if (times >= 1) {
			this.GuideFinish.order = true;
			return false;
		}
		return true;
	}

	isMissionGuide() {
		if (this.GuideFinish.mission) {
			return false;
		}
		const lv = PlayerManager.s_instance.getLevel();
		if (lv > 0) {
			this.GuideFinish.mission = true;
			return false;
		}
		const MissionData: LvMissionData[] = ArrayTool.ObjectToArray(
			MissionManager.s_instance.getMissionData()
		);
		let completeCount = 0;
		MissionData.forEach((data) => {
			if (data.isGet) {
				completeCount++;
			}
		});
		if (completeCount >= 4) {
			this.GuideFinish.mission = true;
			return false;
		}
		return true;
	}

	isAchievementGuide() {
		// if(this.GuideFinish.achievement){
		//     return false;
		// }
		// if(!MissionManualManager.s_instance.isShowAchievementMissionWeakGuide()){
		//     this.GuideFinish.achievement = true;
		//     return false;
		// }else{
		//     if(ForceGuideManager.s_instance.isGuiding()){
		//         if(ForceGuideManager.s_instance.isShowAchievementMissionWeakGuide()){
		//             return true;
		//         }
		//         return false;
		//     }else{
		//         return true;
		//     }
		// }
		return MissionManualManager.s_instance.IsDuringSpecialEvent(
			GameDef.AchievementMissionSpecialEvent.AchievementWeakGuide
		);
	}

	isShowEmployeeFacilityGuide() {
		return MissionManualManager.s_instance.IsDuringSpecialEvent(
			GameDef.AchievementMissionSpecialEvent.EmployeeFacilityWeakGuide
		);
	}

	isShowChestGuide() {
		const isExist = FacilityManager.s_instance.getFacilityLevel(140017) > 0;
		return (
			// TreasureChestManager.s_instance.isChestGuide() &&//宝箱
			IntegralChestManager.s_instance.isNeedWeakGuide() &&//食神宝盒
			GameDataManager.s_instance.checkSystemOpen(
				GameDef.SystemUnlockId.chestEntrance
			) &&
			isExist
		);
	}

	isShowBattleGuide() {
		const during = MissionManualManager.s_instance.IsDuringSpecialEvent(
			GameDef.AchievementMissionSpecialEvent.BattleGuide
		);
		const after = MissionManualManager.s_instance.checkSpecialEventUnlock(
			GameDef.AchievementMissionSpecialEvent.BattleGuide
		);
		return (during || after) && BattleManager.s_instance.isShowBattleGuide();
	}
	//计算老总订单蜗牛订单及地鼠订单哪个可以去做以获取奖杯
	TrophyGetHelp(): {
		name: string;
		tip: string;
		window: "NewBossOrder" | "TakeawayOrder" | "HamsterOrderSum";
	} {
		if (ForceGuideManager.s_instance.isGuiding()) {
			//新手指引阶段只会指引到地鼠订单
			return {
				name: "HamsterOrder",
				tip: MultilingualAllCode.Global.order.hamster,
				window: "HamsterOrderSum",
			};
		}
		const tabl = GameDataManager.s_instance
			.getConfigPool()
			.getSystemUnlockTblById(9008); //NewBossOrder的主线任务
		const isUnlock = MissionManager.s_instance.isMissionComplete(
			tabl.MissionId[0]
		);
		if (isUnlock && NewBossOrderManager.s_instance.checkRedDot()) {
			return {
				name: "NewBossOrder",
				tip: MultilingualAllCode.Global.order.boss,
				window: "NewBossOrder",
			};
		} else if (OrderManager.s_instance.checkTakeawayOrdersCondition()) {
			return {
				name: "TakeawayOrders",
				tip: MultilingualAllCode.Global.order.takeaway,
				window: "TakeawayOrder",
			};
		} else {
			return {
				name: "HamsterOrder",
				tip: MultilingualAllCode.Global.order.hamster,
				window: "HamsterOrderSum",
			};
		}
	}
}
