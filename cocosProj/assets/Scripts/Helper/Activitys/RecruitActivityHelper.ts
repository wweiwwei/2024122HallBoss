import EventName from "../../Config/EventName";
import GameActivity from "../../Config/GameActivity";
import CardPoolManager from "../../DataManager/CardPoolManager";
import GameDataManager from "../../DataManager/GameDataManager";
import { ItemDataHelper } from "../../DataManager/NewBossOrderManager";
import PlayerManager from "../../DataManager/PlayerManager";
import { Dispatcher } from "../../Framework/Events/Dispatcher";
import { RecruitActivityConfigTbl } from "../../tblDataManager/RecruitActivityConfigTbl";
import { RecruitActivityRewardTbl } from "../../tblDataManager/RecruitActivityRewardTbl";
import ArrayTool from "../../Utils/ArrayTool";
import DateTool from "../../Utils/DateTool";
import ToastHelper from "../ToastHelper";
import WindowHelper from "../WindowHelper";

export default class RecruitActivityHelper {
	private static _instance: RecruitActivityHelper;
	public static get s_instance(): RecruitActivityHelper {
		if (!RecruitActivityHelper._instance) {
			RecruitActivityHelper._instance = new RecruitActivityHelper();
		}
		return RecruitActivityHelper._instance;
	}

	constructor() {

	}

	private getData() {
		return CardPoolManager.s_instance.getRecruitActivityData();
	}

	isShowActivity() {
		return PlayerManager.s_instance.getLevel() > 0
	}

	addRecruit() {
		const data = this.getData();
		data.count++
		Dispatcher.dispatchEvent(EventName.refreshRecruitReward);
	}

	obtainReward(id: number) {
		const state = this.getRewardState(id);
		if (state === RecruitActivityRewardState.CAN_GET) {
			const tbl = GameActivity.recruitActivityReward.find(d => d.id === id);
			const rewards = ItemDataHelper.formatItemsFromList(tbl.Reward);
			const data = this.getData();
			data.hasGet.push(id);
			WindowHelper.s_instance.openWnd("Congratulation", null, [
				{ reward: rewards },
			]);
			this.checkReset()
			Dispatcher.dispatchEvent(EventName.refreshRecruitReward);
		} else if (state === RecruitActivityRewardState.CAN_NOT_GET) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.recvtip);
		} else if (state === RecruitActivityRewardState.HAS_GET) {
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.recved);
		}
	}

	private checkReset() {
		const data = this.getData();
		if (data.count >= 400 && data.hasGet.length >= GameActivity.recruitActivityReward.length) {
			data.count -= 400
			data.hasGet = []
		}
	}

	getRewardState(id: number): RecruitActivityRewardState {
		const data = this.getData();
		if (data.hasGet.indexOf(id) > -1) return RecruitActivityRewardState.HAS_GET;
		const tbl = GameActivity.recruitActivityReward.find(d => d.id === id);
		const count = data.count;
		if (count >= tbl.Count) {
			return RecruitActivityRewardState.CAN_GET;
		}
		return RecruitActivityRewardState.CAN_NOT_GET;
	}

	getRecruitCount(): number {
		const data = this.getData();
		return data.count;
	}

	getRecruitRewardTbls() {
		return GameActivity.recruitActivityReward;
	}
}

export enum RecruitActivityRewardState {
	HAS_GET,
	CAN_GET,
	CAN_NOT_GET,
}
