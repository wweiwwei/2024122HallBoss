import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager, { PLATFORM } from "../DataManager/SDKManager";
import TodoList, { TodoKeys } from "../Helper/TodoList";
import Global from "../Utils/Global";

// 游逸SDK
export default class YouYiAndroidSDK {
	AppClass: string = "com/youyi/games/CocosFun";

	private videoSetInterval = null;
	// 登录
	login() {
		jsb.reflection.callStaticMethod(this.AppClass, "login", "()V");
	}

	// 登录回调
	LoginCallBack(s: string, gameId: string) {
		console.log("s", s);
		console.log("gameId：", gameId);
		NetworkManager.post(
			"YouYiLogin",
			{ oauth_token: s, game_id: gameId },
			(res) => {
				console.log(res);
				if (res.code == 0) {
					let cp_uid = res.data.cp_uid;
					console.log(res.data.cp_uid);
					let channel = "yAndroid";
					SDKManager.s_instance.LoginInform(channel, cp_uid, "YouYiSDK");
				}
			}
		);
	}

	// 支付
	Pay(amount: string, goodsId: string, goodsName: string) {
		let data = {
			cpOrderId:
				GameDataManager.s_instance.getUserId() +
				"_" +
				GameDataManager.s_instance.getDateNow(), // 订单号
			amount: amount, // 金额
			goodsId: goodsId, // 商品 ID
			goodsName: goodsName, // 商品名称
			roleId: GameDataManager.s_instance.getUserId(), // 角色 ID
			roleName: Global.s_instance.avatar.playerName, // 角色名
			serverId: 1, // 区服 ID
			serverName: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 角色等级
			extendParams: "", // 透传字段（可填空字符串
		};
		let str = JSON.stringify(data);
		jsb.reflection.callStaticMethod(
			this.AppClass,
			"Pay",
			"(Ljava/lang/String;)V",
			str
		);
		this.PayCallBack();
	}

	private payCb: any = null;
	// 支付回调
	PayCallBack() {
		// 疯狂的服务器
		console.log("支付回调");
		let count = 0;
		clearInterval(this.payCb);
		this.payCb = setInterval(() => {
			count++;
			this.TopUpState().then((isTrue) => {
				if (isTrue) {
					console.log("1");
					clearInterval(this.payCb);
				} else {
					console.log("0");
				}
			});
			if (count == 300) {
				clearInterval(this.payCb);
				return;
			}
		}, 1000);
	}

	// 开启5分钟订单计时器
	TopUpState(): Promise<Boolean> {
		return new Promise((res, rej) => {
			NetworkManager.post(
				"YouYiGetChargeReward",
				{
					userId: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					if (e.data) {
						e.data.forEach((data) => {
							let tbl = PlayerManager.s_instance
								.getDiamondChargeTbl()
								.filter((tbl) => tbl.sku === data.goods_id)[0];
							if (SDKManager.s_instance._platform == PLATFORM.YOUYI_IOS) {
								// 如果是IOS 则sku判断 extend_params=tbl.sku;
								tbl = PlayerManager.s_instance
									.getDiamondChargeTbl()
									.filter((tbl) => tbl.sku === data.extend_params)[0];
							}

							TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
								PlayerManager.s_instance.getChargeRewardBySku(tbl.sku);
							});
						});
						TodoList.s_instance.Next(TodoKeys.CHARGE);
						res(true);
					}
					res(false);
				},
				() => {
					rej(false);
				}
			);
		});
	}

	// 视频播放
	showRewardVideoAd(goodsId: string, goodsName: string) {
		let data = {
			cpOrderId:
				GameDataManager.s_instance.getUserId() +
				"_" +
				GameDataManager.s_instance.getDateNow(), // 订单号
			goodsId: goodsId, // 商品 ID
			goodsName: goodsName, // 商品名称
			roleId: GameDataManager.s_instance.getUserId(), // 角色 ID
			roleName: Global.s_instance.avatar.playerName, // 角色名
			serverId: "1", // 区服 ID
			serverName: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 等级
			extendParams: "", // 透传字段（可填空字符串
		};
		let str = JSON.stringify(data);
		jsb.reflection.callStaticMethod(
			this.AppClass,
			"showRewardVideoAd",
			"(Ljava/lang/String;)V",
			str
		);
		this.showRewardVideoAdCallBack();
	}

	// 视频回调
	showRewardVideoAdCallBack() {
		console.log("视频回调");
		clearInterval(this.videoSetInterval);
		this.videoSetInterval = null;
		let count = 0;
		this.videoSetInterval = setInterval(() => {
			count++;
			this.VideoState().then((isTrue) => {
				if (isTrue) {
					console.log("1");
					clearInterval(this.videoSetInterval);
				} else {
					console.log("0");
				}
			});
			if (count == 300) {
				clearInterval(this.videoSetInterval);
				return;
			}
		}, 1000);
	}

	VideoState(): Promise<Boolean> {
		return new Promise((res, rej) => {
			NetworkManager.post(
				"YouYiGetVideoReward",
				null,
				(e) => {
					if (e.data) {
						e.data.forEach((data) => {
							if (data.goods_id == SDKManager.s_instance.curVedio) {
								TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
									if (SDKManager.successFunc) SDKManager.successFunc();
								});
							}
						});
						TodoList.s_instance.Next(TodoKeys.CHARGE);
						res(true);
					}
					res(false);
				},
				() => {
					rej(false);
				}
			);
		});
	}

	/**
	 * 创建角色 进入角色 升级
	 */
	creating_enter_Level_Role(type: "creatingRole" | "LoginRole" | "LevelLog") {
		if (SDKManager.s_instance._platform == PLATFORM.YOUYI_Android) {
			let data = {
				roleId: GameDataManager.s_instance.getUserId(), // 角色 ID
				roleName: Global.s_instance.avatar.playerName, // 角色名
				serverId: 1, // 区服 ID
				serverName: MultilingualAllCode.Global.area_servername.name1, // 区服名
				level: PlayerManager.s_instance.getLevel(), // 角色等级
				extendParams: "", // 透传字段（可填空字符串
			};
			let str = JSON.stringify(data);
			jsb.reflection.callStaticMethod(
				this.AppClass,
				type,
				"(Ljava/lang/String;)V",
				str
			);
			if (type == "creatingRole") {
				jsb.reflection.callStaticMethod(
					this.AppClass,
					"LoginRole",
					"(Ljava/lang/String;)V",
					str
				);
			}
		} else if (SDKManager.s_instance._platform == PLATFORM.YOUYI_IOS) {
			IOSSDKMananger.YouYiCreating_enter_Level_Role(type);
		} else if (
			SDKManager.s_instance._platform == PLATFORM.YOUYI_WECHAT &&
			HandsomeMiniGameSDK.channelSDK
		) {
			if (type == "LoginRole") {
				HandsomeMiniGameSDK.channelSDK.LoginRoleLog();
			} else if (type == "LevelLog") {
				HandsomeMiniGameSDK.channelSDK.LevelLog();
			}
		}
	}

	/**
	 * 复制
	 * @param str
	 */
	Clipboard(str: string) {
		if (SDKManager.s_instance._platform == PLATFORM.YOUYI_Android) {
			jsb.reflection.callStaticMethod(
				this.AppClass,
				"Clipboard",
				"(Ljava/lang/String;)V",
				str
			);
		}
	}
}

/**暴露全局提示 */
declare global {
	/**http通信模块 */
	const YouYiAndroidSDK: YouYiAndroidSDK;
}
window["YouYiAndroidSDK"] = new YouYiAndroidSDK();
