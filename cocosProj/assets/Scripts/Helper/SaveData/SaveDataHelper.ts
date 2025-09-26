import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import NetworkManager from "../../DataManager/NetworkManager";
import SDKManager from "../../DataManager/SDKManager";
import StatisticsManager from "../../DataManager/StatisticsManager";
import { SaveLocalDataConfigHelper } from "../../DataTool/SaveLocalDataConfigHelper";
import { Debounce } from "../../Framework/Decorator";
import { BaseMgr } from "../../Framework/Manager/BaseManager";
import Secure from "../../Framework/Secure/Secure";
import Global from "../../Utils/Global";
import Logger from "../../Utils/Logger";
import SaveDataVerifyHelper from "../SaveDataVerifyHelper";
import ToastHelper from "../ToastHelper";
import WindowHelper from "../WindowHelper";
import DmpUtil from "./DmpUtil";

export default class SaveDataHelper {
	private static _instance: SaveDataHelper;

	public static get s_instance(): SaveDataHelper {
		if (!SaveDataHelper._instance) {
			SaveDataHelper._instance = new SaveDataHelper();
		}
		return SaveDataHelper._instance;
	}

	private _currentNetWorkSaveData: string;
	private _currentNetWorkSaveVersion: number;

	private _serverData: any;
	private _session: string;
	private _userId: number;

	init(data: any) {
		this._currentNetWorkSaveData = JSON.parse(data.user.saveData).data;
		this._userId = data.user.id;
		this._session = data.session;
		this.loadSave(data.user.saveData);
	}

	getServerData(serverDataId: string) {
		if (this._serverData) {
			return this._serverData[serverDataId];
		} else {
			return null;
		}
	}

	private loadSave(str: string) {
		let localSave = SaveDataVerifyHelper.s_instance.getLocalSaveData();
		let networkSave = SaveDataVerifyHelper.s_instance.getNetWorkSaveData(
			JSON.parse(str)
		);
		if (
			localSave &&
			(!networkSave || localSave["TimeStamp"] > networkSave["TimeStamp"])
		) {
			console.log("读取了本地存档");
			this._serverData = localSave;
		} else {
			console.log("读取了网络存档");
			this._serverData = networkSave;
		}
		if (
			GameDef.isBrowserTest ||
			(networkSave && networkSave["ForceOverWrite"])
		) {
			console.log("网络存档强制覆盖");
			this._serverData = networkSave;
		}
		console.log("当前存档", this._serverData);
	}

	private times: number = 0;
	private hasLogin: boolean = false;
	private loginTime = 0;

	login() {
		return new Promise<any>((resolve, reject) => {
			NetworkManager.request("game/checkLogin_v2", {}, { autoTip: false }).then(
				(res) => {
					if (res.errCode == 0) {
						this._login().then((res) => resolve(res));
					} else if (res.errCode == 1101) {
						console.log('登陆检查异常信息:', res.errMessage)
						WindowHelper.s_instance.openWnd("CommonConfirm", null, [
							res.errMessage,
							() => {
								this._login().then((res) => resolve(res));
							},
							() => {
								cc.game.end();
							},
						]);
					} else {
						WindowHelper.s_instance.openWnd(
							"Message",
							() => {
								cc.game.end();
							},
							[res.errMessage]
						);
					}
				}
			);
		});
	}

	private async loadData(e): Promise<UserDataLoader[]> {
		let p = 0;
		let totalP = e.data.uuidList.length;
		const updateProgress = () => {
			p++;
			if (LoadingScene) LoadingScene.load_user_data(p / totalP);
		}
		const ds = (e.data.uuidList as string[]).map(uuid => new UserDataLoader(uuid, updateProgress));
		const slice = Math.ceil(ds.length / 5)
		for (let i = 0; i < slice; i++) {
			const start = i * 5
			const end = (i + 1) * 5
			await Promise.all(ds.slice(start, end).map(d => d.start()))
		}
		return ds
	}

	_login() {
		const loginExtraInfo: any = {}
		if (cc.sys.platform == cc.sys.WECHAT_GAME) {
			if (window["wx"]) {
				loginExtraInfo["click_id"] = window["wx"]["wx_click_id"]
			}
		} else if (cc.sys.platform == cc.sys.BYTEDANCE_GAME) {
			if (window["tt"]) {
				loginExtraInfo["click_id"] = window["tt"]["tt_click_id"]
			}
		}
		return new Promise<any>((resolve, reject) => {
			const tryLogin = () => {
				if (this.hasLogin) return;
				NetworkManager.post(
					"login_v3",
					loginExtraInfo,
					(e) => {
						switch (e.data.errCode) {
							case 0:
								this.hasLogin = true;
								console.log("login_v3");
								console.log(e);
								if (e.data.time < this.loginTime) return;
								this.loginTime = e.data.time;
								this.loadData(e).then(downloaderList => {
									const user = JSON.parse(downloaderList.map(d => d.data).join(""));
									e.data.user = user;
									GameDataManager.s_instance.setDateNow(e.data.time);
									GameDataManager.s_instance.setUserId(e.data.user.id);
									Global.s_instance.avatar = e.data.avatar;
									SaveLocalDataConfigHelper.s_instance.saveDataItem(
										"lastLoginId",
										e.data.user.id
									);
									this.init(e.data);
									if (e.data.user.playerGroup === 99) {
										GameDef.Debug.GM = true;
									} else if (GameDef.isBrowserTest) {
										// do nothing
									} else if (cc.sys.isNative) {
										if (GameDef.SystemInclude.serverCode == "loongcheer") {
											if (SDKManager.s_instance.getChannel().loadingData) {
												let _loadingData = JSON.parse(SDKManager.s_instance.getChannel().loadingData);
												if (!_loadingData["isLog"]) {
													console.log = console.warn = cc.log = () => { };
												}
											}
										} else {
											console.log = console.warn = cc.log = () => { };
										}
									}
									Global.s_instance.serverData = e.data;
									console.log(Global.s_instance.serverData);
									// if (e.data.newUser) {
									// 	SDKManager.s_instance.onEvent("Register", {
									// 		Register_Count: 1,
									// 	});
									// }
									resolve(e.data.user);
								}).catch(e => {
									WindowHelper.s_instance.openWnd(
										"Message",
										() => {
											cc.game.end();
										},
										["gkey_5888"]
									);
								})
								return;
							case 1021:
								WindowHelper.s_instance.openWnd(
									"Message",
									() => cc.game.end(),
									[
										MultilingualAllCode.GServer.text1 +
										SDKManager.s_instance.getChannel().qq,
									]
								);
								return;
							case 7777:
								// 账号状态异常7777
								{
									Global.s_instance.stopSave = true;
									const after = e.data.showQQ
										? SDKManager.s_instance.getChannel().qq
										: "";
									WindowHelper.s_instance.openWnd(
										"Message",
										() => {
											cc.game.end();
										},
										[e.data.tip.replace("【id】", e.data.id) + after]
									);
								}
								break;
							case 8888:
								// 停服维护或者版本更新状态码8888
								Global.s_instance.stopSave = true;
								const after = e.data.showQQ
									? SDKManager.s_instance.getChannel().qq
									: "";
								WindowHelper.s_instance.openWnd(
									"Message",
									() => cc.game.end(),
									[e.data.tip + after]
								);
								return;
							default:
								WindowHelper.s_instance.openWnd(
									"Message",
									() => cc.game.end(),
									[
										LanguageTool.paramAppend(MultilingualAllCode.GServer.text2_rep, [`${e.data.errCode}`]) + SDKManager.s_instance.getChannel().qq,
									]
								);
								break;
						}
					},
					() => {
						if (this.times++ < 3) {
							setTimeout(() => {
								tryLogin();
							}, 2000);
							console.log("登陆失败，重试");
						} else {
							console.log("三次重试失败，退出");
							WindowHelper.s_instance.openWnd(
								"Message",
								() => {
									cc.game.end();
								},
								[MultilingualAllCode.GameDef.ErrorTips_0]
							);
						}
					}
				);
			};
			tryLogin();
		});
	}

	save(forceComplete: boolean = false) {
		if (!GameDataManager.s_instance.dataInited) return;
		if (Global.s_instance.stopSave) {
			WindowHelper.s_instance.openWnd("Message", () => cc.game.end(), [
				MultilingualAllCode.GameDef.ErrorTips_11,
			]);
			return;
		}
		if (!this._currentNetWorkSaveVersion)
			this._currentNetWorkSaveVersion =
				StatisticsManager.s_instance.getSaveTime();
		Logger.inform("触发保存v2 ", "");
		StatisticsManager.s_instance.addSaveTime();
		let list = BaseMgr.Mgrs;

		let data = {};
		list.forEach((mgr) => {
			if (mgr.id != null) data[mgr.id] = mgr.getData();
		});
		data["TimeStamp"] = GameDataManager.s_instance.getPerformTime();
		data["PlayerId"] = GameDataManager.s_instance.getUserId();
		const dataStr = JSON.stringify(data, null, "\t");

		const dataEncode = Secure.Base64Encode(dataStr);
		const md5sign = Secure.MD5(dataEncode);
		SaveLocalDataConfigHelper.s_instance.saveDataItem(
			"HelloBoss_Game",
			dataEncode
		);
		SaveLocalDataConfigHelper.s_instance.saveDataItem(
			"HelloBoss_Game_md5",
			md5sign
		);

		// const patch = DmpUtil.getPatch(this._currentNetWorkSaveData, dataEncode);

		this._save(
			dataStr,
			dataEncode,
			StatisticsManager.s_instance.getSaveTime(),
			this._currentNetWorkSaveData,
			this._currentNetWorkSaveVersion,
			forceComplete
		);
	}

	@Debounce(300)
	private _save(
		newSaveData: string,
		dataEncode: string,
		saveVersion: number,
		networkSave: string,
		baseDataVersion: number,
		forceComplete: boolean
	) {
		const oldText = Secure.Base64Decode(networkSave);
		const patch = Secure.Base64Encode(DmpUtil.getPatch(oldText, newSaveData));
		console.log("当前存档长度", dataEncode.length);
		console.log("差异补丁长度", patch.length);
		let params: any;
		if (forceComplete || patch.length > dataEncode.length) {
			// this._currentNetWorkSaveData = dataEncode;
			// this._currentNetWorkSaveVersion = StatisticsManager.s_instance.getSaveTime();
			console.log("差异较大或者服务器要求重传，全量存档");
			params = {
				id: this._userId,
				mode: "complete",
				saveData: dataEncode,
				sign: Secure.MD5(dataEncode),
				size: dataEncode.length,
				saveVersion,
				baseDataVersion,
				session: this._session,
			};
		} else {
			console.log("差异较小，上传存档差异补丁");
			params = {
				id: this._userId,
				mode: "patch",
				patch: patch,
				sign: Secure.MD5(newSaveData),
				size: newSaveData.length,
				saveVersion,
				baseDataVersion,
				session: this._session,
			};
		}
		console.log("发起网络存档");
		console.log("存档版本", StatisticsManager.s_instance.getSaveTime());
		NetworkManager.post(
			"save_data_v2",
			params,
			(e) => {
				console.log("save_v2");
				console.log(e);
				switch (e.data.errCode) {
					case 0:
						Global.s_instance.LastNetworkSaveTime =
							GameDataManager.s_instance.getPerformTime();
						this._currentNetWorkSaveData = dataEncode;
						this._currentNetWorkSaveVersion = saveVersion;
						console.log(
							`网络保存成功，当前网络保存版本${this._currentNetWorkSaveVersion}`
						);
						if (this.netWorkSaveSuccessCb) this.netWorkSaveSuccessCb();
						this.netWorkSaveSuccessCb = null;
						return;
					case 7777:
						// 账号异常7777
						{
							Global.s_instance.stopSave = true;
							const after = e.data.showQQ
								? SDKManager.s_instance.getChannel().qq
								: "";
							WindowHelper.s_instance.openWnd(
								"Message",
								() => {
									cc.game.end();
								},
								[e.data.tip.replace("【id】", e.data.id) + after]
							);
						}
						return;
					case 8888:
						// 停服维护状态码8888
						Global.s_instance.stopSave = true;
						const after = e.data.showQQ
							? SDKManager.s_instance.getChannel().qq
							: "";
						WindowHelper.s_instance.openWnd(
							"Message",
							() => {
								cc.game.end();
							},
							[e.data.tip + after]
						);
						return;
					case 2021:
						// 连接已断开，可能是异地登录或者长时间挂后台
						Global.s_instance.stopSave = true;
						WindowHelper.s_instance.openWnd(
							"CommonConfirm",
							null,
							[e.data.errMessage, () => { cc.game.restart() }, () => { cc.game.end() }, "gkey_5804", "gkey_5805"]
						);
						return;
					case 2022:
						console.log("服务器要求重传存档");
						this.save(true);
						return;
					default:
						// 未知错误码
						Global.s_instance.stopSave = true;
						WindowHelper.s_instance.openWnd(
							"Message",
							() => {
								cc.game.end();
							},
							[
								MultilingualAllCode.GameDef.ErrorTips_3 +
								SDKManager.s_instance.getChannel().qq,
							]
						);
						return;
				}
			},
			() => {
				if (Global.s_instance.isNeedReLink()) {
					WindowHelper.s_instance.openWnd("ReLink");
				}
				if (Global.s_instance.NetWorkSaveCheck()) {
					WindowHelper.s_instance.openWnd("ReLink");
				}
			}
		);
	}

	private netWorkSaveSuccessCb: Function = null;

	waiteSave() {
		return new Promise<void>((resolve, reject) => {
			const timer = setTimeout(() => {
				ToastHelper.showTip("数据同步失败，请重试");
				reject();
			}, 3000);
			this.netWorkSaveSuccessCb = () => {
				clearTimeout(timer);
				resolve();
			};
			this.save();
		});
	}
}

class UserDataLoader {

	public retry = 0
	public state: "notBegin" | "notFinish" | "ok" | "fail" = "notBegin"
	public data: any

	constructor(public uuid: string, public onComplete: Function) { }

	async start() {
		this.state = "notFinish"
		const ok = await this.pipe()
		if (ok) {
			this.state = "ok"
		} else {
			this.state = "fail"
		}
	}

	private async pipe() {
		for (let i = 0; i < 5; i++) {
			try {
				this.data = (await NetworkManager.request("game/userData", { uuid: this.uuid })).data
				this.onComplete();
				return true
			} catch {
				this.retry++
			}
		}
		return false
	}

}