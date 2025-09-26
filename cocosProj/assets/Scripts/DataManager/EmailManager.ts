import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ToastHelper from "../Helper/ToastHelper";
import TodoList, { TodoKeys } from "../Helper/TodoList";
import WindowHelper from "../Helper/WindowHelper";
import GameDataManager from "./GameDataManager";
import NetworkManager, { RaceInvite } from "./NetworkManager";
import { ItemData } from "./NewBossOrderManager";
import ChargeManager from "./Pack/ChargeManager";
import PlayerManager from "./PlayerManager";
import PropertyManager from "./PropertyManager";

export default class EmailManager {
	protected id: string = "Email";
	protected localDataKey = GameDef.EmployeeData;
	private static _instance: EmailManager;

	public static get s_instance(): EmailManager {
		if (!EmailManager._instance) {
			EmailManager._instance = new EmailManager();
		}
		return EmailManager._instance;
	}

	// 如果有进行邮件持久化，该值也需要持久化
	private localEmailId: number = 0;
	private _emailList: EmailData[] = [];
	private _raceInviteInfo: RaceInvite = { invitations: [] } as any;
	constructor() {
		// 暂时还没有持久化需求
	}

	// getData() {

	// }

	// initData() {

	// }

	private async _refreshNetworkEmail() {
		const res = await NetworkManager.request("game/getEmailList", {});
		return res.list;
	}
	private _refreshRaceInviteInfo() {
		return NetworkManager.request("race/team/invitationList", {});
	}
	private getLocalEmail() {
		const monthCard1 = PropertyManager.s_instance.getMonthCard1Email();
		const monthCard2 = PropertyManager.s_instance.getMonthCard2Email();
		const newPlayerPackageCompensate =
			ChargeManager.s_instance.getNewPlayerPackageCompensateEmail();
		const sevenDayCompensate = ChargeManager.s_instance.getSevenDayCompensateEmail();
		const localEmail = monthCard1
			.concat(monthCard2)
			.concat(newPlayerPackageCompensate)
			.concat(sevenDayCompensate);
		return localEmail;
	}

	async refreshEmail() {
		// 获取网络邮件
		const networkEmail = await this._refreshNetworkEmail();
		// 获取本地邮件
		const localEmail = this.getLocalEmail();
		this._emailList = networkEmail.concat(localEmail);
		return this._emailList;
	}
	async refreshRaceInvite() {
		const raceInvite = await this._refreshRaceInviteInfo();
		this._raceInviteInfo = raceInvite;
		return this._raceInviteInfo;
	}
	getEmail() {
		const now = GameDataManager.s_instance.getDateNow();
		this._emailList = this._emailList.filter(
			(data) => data.validity_time > now
		);
		return this._emailList;
	}
	getRaceInvite() {
		return this._raceInviteInfo;
	}

	getRewardList(data: EmailData) {
		const rewardData: ItemData[] = [];
		if (data.coin > 0) {
			rewardData.push({ id: 0, count: data.coin });
		}
		if (data.diamond > 0) {
			rewardData.push({ id: 1, count: data.diamond });
		}
		if (data.other != null) {
			const List = data.other.split("|").map((str) => Number(str));
			if (List.length > 1) {
				for (let i = 0; i < List.length / 2; i++) {
					rewardData.push({ id: List[2 * i], count: List[2 * i + 1] });
				}
			}
		}
		return rewardData;
	}

	private _obtainReward(datas: EmailData[]) {
		datas.forEach((email) => {
			if (email.isLocal) {
				switch (email.localEmailType) {
					case "monthCard1":
						PropertyManager.s_instance.obtainMonthEmail1();
						break;
					case "monthCard2":
						PropertyManager.s_instance.obtainMonthEmail2();
						break;
					case "newPlayerPackageCompensate":
						ChargeManager.s_instance.obtainNewPlayerPackageCompensate();
						break;
					case "sevenDayCompensate":
						ChargeManager.s_instance.obtainSevenDayCompensateEmail();
						break;
				}
			}
		});

		const rewardList = datas
			.map((d) => this.getRewardList(d))
			.reduce((total, cur) => total.concat(cur), []);
		const chargeItems = rewardList.filter((data) =>
			GameDataManager.s_instance.getConfigPool().getChargeTblById(data.id)
		);
		const normalItems = rewardList.filter(
			(data) =>
				!GameDataManager.s_instance.getConfigPool().getChargeTblById(data.id)
		);
		WindowHelper.s_instance.openWnd(
			"Congratulation",
			() => {
				if (chargeItems.length > 0) {
					chargeItems.forEach((data) => {
						const tbl = GameDataManager.s_instance
							.getConfigPool()
							.getChargeTblById(data.id);
						TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
							PlayerManager.s_instance.getChargeRewardBySku(tbl.sku);
						});
					});
					TodoList.s_instance.Next(TodoKeys.CHARGE);
				}
			},
			[{ reward: normalItems }]
		);
	}

	obtainEmailReward(EmailId: number | string) {
		return new Promise<void>((resolve, reject) => {
			const email = this._emailList.filter((data) => data.id === EmailId)[0];
			if (email) {
				this._emailList = this._emailList.filter((data) => data.id !== EmailId);
				if (email.isLocal) {
					this._obtainReward([email]);
					Dispatcher.dispatchEvent(EventName.refreshEmail);
					resolve();
				} else {
					NetworkManager.request("game/obtainEmailReward", {
						emailId: email.id,
					}).then((res) => {
						this._obtainReward([res.reward]);
						Dispatcher.dispatchEvent(EventName.refreshEmail);
						resolve();
					});
				}
			} else {
				ToastHelper.showTip(MultilingualAllCode.Global.toasttip.noemail);
				reject();
			}
		});
	}

	obtainAllEmailReward() {
		return new Promise<void>((resolve, reject) => {
			const networkEmail = this._emailList.filter((data) => !data.isLocal);
			if (networkEmail.length > 0) {
				NetworkManager.request("game/obtainAllEmailReward", {}).then((res) => {
					this._emailList = [];
					const localEmail = this.getLocalEmail();
					this._obtainReward(res.reward.concat(localEmail));
					Dispatcher.dispatchEvent(EventName.refreshEmail);
					resolve();
				});
			} else {
				this._emailList = [];
				this._obtainReward(this.getLocalEmail());
				Dispatcher.dispatchEvent(EventName.refreshEmail);
				resolve();
			}
		});
	}

	// 生成一个本地邮件的唯一标识
	generateLocalEmailId() {
		this.localEmailId++;
		return "local_" + this.localEmailId;
	}

	async checkRedDot() {
		const loaclEmail = this.getLocalEmail();
		if (loaclEmail.length > 0) return true;
		const networkEmail = await this._refreshNetworkEmail();
		if (networkEmail.length > 0) return true;
		const raceInvite = await this._refreshRaceInviteInfo();
		if (raceInvite.invitations.length > 0) return true;
		return false;
	}
}

export type EmailData = LocalEmail | NetworkEmail;

export type LocalEmail = {
	coin: number; // 金币
	desc: string; // 邮件内容
	diamond: number; // 钻石
	id: number | string; // 邮件ID，必须是全局唯一的标识，考虑到本地邮件可能有持久化需求，不使用symbol
	isGet: boolean; // 是否领取
	other: string; // 其他
	title: string; // 标题
	userid: number; // 用户ID
	validity_time: number; // 有效领取时间
	isLocal: true; // 是否本地邮件
	localEmailType: "monthCard1" | "monthCard2" | "newPlayerPackageCompensate" | "sevenDayCompensate"; // 本地邮件类型
};

export type NetworkEmail = {
	coin: number; // 金币
	desc: string; // 邮件内容
	diamond: number; // 钻石
	id: number | string; // 邮件ID，必须是全局唯一的标识，考虑到本地邮件可能有持久化需求，不使用symbol
	isGet: boolean; // 是否领取
	other: string; // 其他
	title: string; // 标题
	userid: number; // 用户ID
	validity_time: number; // 有效领取时间
	isLocal: false; // 是否本地邮件，实际网络邮件该字段为undefined
};
