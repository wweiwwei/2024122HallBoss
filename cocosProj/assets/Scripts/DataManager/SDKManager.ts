import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import ToastHelper from "../Helper/ToastHelper";
import GameDataManager from "./GameDataManager";
import PlayerManager from "./PlayerManager";
import NetworkManager from "./NetworkManager";
import WindowHelper from "../Helper/WindowHelper";
import { CLICKLOCK } from "../Framework/Decorator";
import PropertyManager from "./PropertyManager";
import TodoList, { TodoKeys } from "../Helper/TodoList";
import ASCAd from "../AndroidSDK/ASCAd";
import AdCenter from "../AndroidSDK/ad/AdCenter";
import MiniGameManager from "./MiniGameManager";
import PlatformConfig from "../Config/PlatformConfig";
import { PlatformEnum, SystemEnum } from "../MiniGameSDK/HandsomeMiniGameSDK";
import { MiniGameOrder } from "../MiniGameSDK/YiMeiMiniGameSDK";
import { Item } from "../Entity/Item";
import ChargeManager from "./Pack/ChargeManager";
import GameActivityHelper from "./Pack/GameActivityHelper";
import ArrayTool from "../Utils/ArrayTool";
import { ChargeTbl } from "../tblDataManager/ChargeTbl";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import Global from "../Utils/Global";
import DateTool from "../Utils/DateTool";
import KnapsackManager from "./KnapsackManager";

export default class SDKManager {
	private static _instance: SDKManager;

	public static get s_instance(): SDKManager {
		if (!SDKManager._instance) {
			SDKManager._instance = new SDKManager();
		}
		return SDKManager._instance;
	}

	static AppClass: string = "org/cocos2dx/javascript/AppActivity";
	static successFunc: Function;
	static failFunc: Function;
	private videoBeginStamp: number = 0;
	public curVedio: string;

	private quickSdkClass = "org/cocos2dx/javascript/AppActivity";
	private topOnVideoClass = "org/cocos2dx/javascript/TopOnRewardVideo";

	public qkChannel = "";
	public qkUid = "";
	public qkuserName = "";

	public patPackagName: string = null;
	public channel: any = null;

	public stopProgress: boolean = false;

	public isLogin: boolean = false;

	_platform: PLATFORM = PLATFORM.NULL; // 平台
	// public PackagNameData: any = null;

	init() {
		if (GSDK) {
			return;
		}
		if (cc.sys.isNative) {
			if (this._platform == PLATFORM.HARD_Android) {
				ASCAd.getInstance().initAd();
			} else if (this._platform == PLATFORM.DEFAULT_Android) {
				// 初始化toponSDK
				setTimeout(() => {
					jsb.reflection.callStaticMethod(
						this.topOnVideoClass,
						"setVideo",
						"()V"
					);
				}, 1000);
			}
		}
	}

	// short-短震动 long-长震动
	vibrate(length: string) {
		if (GSDK) {
			GSDK.vibrate(length);
			return;
		}
		if (this._platform == PLATFORM.HARD_Android) {
			ASCAd.getInstance().phoneVibrate(length);
		} else if (this._platform == PLATFORM.DEFAULT_Android) {
			jsb.reflection.callStaticMethod(SDKManager.AppClass, "Vibrator", "()V");
		}
	}

	setClipData(str: string) {
		if (GSDK) {
			GSDK.setClipData(str);
			return;
		}
		if (this._platform == PLATFORM.DEFAULT_Android) {
			jsb.reflection.callStaticMethod(
				SDKManager.AppClass,
				"setClipData",
				"(Ljava/lang/String;)V",
				str
			);
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.operatertip);
		} else if (this._platform == PLATFORM.HARD_Android) {
			jsb.reflection.callStaticMethod(
				"com/asc/sdk/ndk/AndroidNDKHelper",
				"Clipboard",
				"(Ljava/lang/String;)V",
				str
			);
		} else if (this._platform == PLATFORM.YOUYI_Android) {
			YouYiAndroidSDK.Clipboard(str);
		} else if (
			this._platform == PLATFORM.YOUYI_WECHAT ||
			this._platform == PLATFORM.WECHAT_GAME ||
			cc.sys.platform == cc.sys.BYTEDANCE_GAME
		) {
			HandsomeMiniGameSDK.Clipboard(str);
		} else if (
			this._platform == PLATFORM.YOUYI_IOS ||
			this._platform == PLATFORM.DEFAULT_IOS
		) {
			// IOSSDKMananger.Clipboard(str);
		}
	}

	showRewardVedio(success?: Function, fail?: Function, event: string = "") {
		if (PlayerManager.s_instance.isSkipAd() || GameDef.Debug.GM) {
			if (success) success();
			PlayerManager.s_instance.addVideoCount();
			console.log("跳过广告成功");
		} else {
			this._showRewardVedio(success, fail, event);
		}
	}

	@CLICKLOCK(3)
	_showRewardVedio(success?: Function, fail?: Function, event: string = "") {
		if (GSDK) {
			GSDK.showVideo(event).then(res => {
				PlayerManager.s_instance.addVideoCount();
				if (success) success();
			}).catch(err => {
				if (fail) fail();
			});
			return;
		}
		this.curVedio = event;
		SDKManager.successFunc = success;
		SDKManager.failFunc = fail;
		this.videoBeginStamp = Date.now();
		if (event != "") {
			this.onEvent(`showVedio`, { Type: this.curVedio });
		}
		if (this._platform == PLATFORM.HARD_Android) {
			ASCAd.getInstance().getVideoFlag() &&
				ASCAd.getInstance().showVideo((isEnd) => {
					// 播放完成
					if (isEnd) {
						console.log("视频广告播放完成,下发奖励");
						this.RewardVedioSuccessCallback();
					}
					// 未播放完成
					else {
						this.RewardVedioFailCallback();
						ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nettip3);
						console.log("视频广告未播放完成");
					}
				});
		} else if (this._platform == PLATFORM.DEFAULT_Android) {
			jsb.reflection.callStaticMethod(this.topOnVideoClass, "show", "()V");
		} else if (this._platform == PLATFORM.YOUYI_Android) {
			YouYiAndroidSDK.showRewardVideoAd(
				this.curVedio,
				MultilingualAllCode.Global.common_tip.ad
			);
		} else if (
			[
				PLATFORM.WECHAT_GAME,
				PLATFORM.BYTEDANCE_GAME,
				PLATFORM.YOUYI_WECHAT,
				PLATFORM.WANXIN_WECHAT,
				PLATFORM.SNK_WECHAT
			].includes(this._platform)
		) {
			console.log("我进来了");
			HandsomeMiniGameSDK.showRewardVedio(
				this.curVedio,
				MultilingualAllCode.Global.common_tip.ad,
				() => {
					console.log("已经观看完毕");
					this.RewardVedioSuccessCallback();
				},
				() => {
					console.log("未观看完不给奖励");
					this.RewardVedioFailCallback();
				}
			);
		}
		//  else if (this._platform == PLATFORM.DEFAULT_IOS) {
		// 	IOSSDKMananger.showVideo();
		// } else if (this._platform == PLATFORM.YOUYI_IOS) {
		// 	IOSSDKMananger.YouYiShowVideo(
		// 		this.curVedio,
		// 		MultilingualAllCode.Global.common_tip.ad
		// 	);
		// } else if (this._platform == PLATFORM.OVERSEA_Andorid) {
		// 	// 海外播放视频
		// 	LoongcherrSDK.openVideo();
		// }
	}

	RewardVedioSuccessCallback() {
		// const originCount = PropertyManager.s_instance.get("totalVideoCount") || 0;
		// const finalCount = originCount + 1;
		// PropertyManager.s_instance.set("totalVideoCount", finalCount);
		// if (finalCount === 1) {
		// 	this.onEvent("track_event_1", {});
		// } else if (finalCount === 3) {
		// 	this.onEvent("track_event_2", {});
		// }
		if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
			setTimeout(() => {
				if (SDKManager.successFunc) {
					// 如果广告时间低于5秒，可能使用了破解版的安装包，在这里拦截屏蔽掉
					if (Date.now() - this.videoBeginStamp < 5000) {
						WindowHelper.s_instance.openWnd("Message", null, [
							LanguageTool.paramAppend(MultilingualAllCode.SDKManager.text1_rep, [this.channel.qqNum.toString()]),
						]);
						return;
					}
					SDKManager.successFunc();
				}
				SDKManager.successFunc = null;
				SDKManager.failFunc = null;
			}, 0.01);
			PlayerManager.s_instance.addVideoCount();

			PropertyManager.s_instance.change("cumulativeVideo", 1);
			let count = PropertyManager.s_instance.get("cumulativeVideo"); // 视频累计次数
			if (count == 3) {
				// 上报热云埋点
				this.onEventTracking("event_1", 1);
			} else if (count == 5) {
				// 上报热云埋点
				this.onEventTracking("event_2", 1);
			}

			if (this.curVedio != "") {
				this.onEvent(`showVedioSuc`, { Type: this.curVedio });
				this.curVedio = "";
			}
		} else if (this._platform == PLATFORM.WECHAT_GAME || cc.sys.platform == cc.sys.BYTEDANCE_GAME || this._platform == PLATFORM.SNK_WECHAT || PLATFORM.WANXIN_WECHAT) {
			setTimeout(() => {
				if (SDKManager.successFunc) {
					SDKManager.successFunc();
				}
				SDKManager.successFunc = null;
				SDKManager.failFunc = null;
			}, 0.01);
			PlayerManager.s_instance.addVideoCount();

			PropertyManager.s_instance.change("cumulativeVideo", 1);
			let count = PropertyManager.s_instance.get("cumulativeVideo"); // 视频累计次数
			if (count == 3) {
				// 上报热云埋点
				this.onEventTracking("event_1", 1);
			} else if (count == 5) {
				// 上报热云埋点
				this.onEventTracking("event_2", 1);
			}

			if (this.curVedio != "") {
				this.onEvent(`showVedioSuc`, { Type: this.curVedio });
				this.curVedio = "";
			}
		} else if (cc.sys.os == cc.sys.OS_IOS) {
			setTimeout(() => {
				if (SDKManager.successFunc) {
					SDKManager.successFunc();
				}
				SDKManager.successFunc = null;
				SDKManager.failFunc = null;
			}, 0.01);
			PlayerManager.s_instance.addVideoCount();

			PropertyManager.s_instance.change("cumulativeVideo", 1);
			let count = PropertyManager.s_instance.get("cumulativeVideo"); // 视频累计次数
			if (count == 3) {
				// 上报热云埋点
				this.onEventTracking("event_1", 1);
			} else if (count == 5) {
				// 上报热云埋点
				this.onEventTracking("event_2", 1);
			}

			if (this.curVedio != "") {
				this.onEvent(`showVedioSuc`, { Type: this.curVedio });
				this.curVedio = "";
			}
		}
	}

	RewardVedioFailCallback(errcode?: string) {
		if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
			if (SDKManager.failFunc) {
				SDKManager.failFunc();
			}
			SDKManager.successFunc = null;
			SDKManager.failFunc = null;
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nettip2);
			this.onEvent(EventName.Event_ShowVedioFailed, { Type: this.curVedio });
			this.curVedio = "";
		} else if (
			this._platform == PLATFORM.WECHAT_GAME ||
			cc.sys.platform == cc.sys.BYTEDANCE_GAME
		) {
			if (SDKManager.failFunc) {
				SDKManager.failFunc();
			}
			SDKManager.successFunc = null;
			SDKManager.failFunc = null;
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nettip2);
			this.onEvent(EventName.Event_ShowVedioFailed, { Type: this.curVedio });
			this.curVedio = "";
		} else if (cc.sys.os == cc.sys.OS_IOS) {
			if (SDKManager.failFunc) {
				SDKManager.failFunc();
			}
			SDKManager.successFunc = null;
			SDKManager.failFunc = null;
			ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nettip2);
			this.onEvent(EventName.Event_ShowVedioFailed, { Type: this.curVedio });
			this.curVedio = "";
		}
	}

	// TalkingData 打点
	onEvent(name: string, params: any) {
		try {
			console.log("onEvent", name, params)
			if (GSDK) {
				GSDK.onEvent(name, params);
				return;
			}
		} catch (e) {
			console.log("event error", name, params)
			console.log(e)
			return;
		}
		if (!GameDef.SystemInclude.isRelease) return;
		// 微信友盟打点
		// @ts-ignore
		// if (cc.sys.platform == cc.sys.WECHAT_GAME) {
		// 	//@ts-ignore
		// 	wx.uma.trackEvent(name, params);
		// 	// 广点通打点
		// 	if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK) {
		// 		if (name === "signTestment") {
		// 			HandsomeMiniGameSDK.channelSDK.trackingQQ("REGISTER", {})
		// 			HandsomeMiniGameSDK.channelSDK.trackingQQ("CREATE_ROLE", {})
		// 		} else if (name === "Charge") {
		// 			if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK) {
		// 				const AllChargeTbl: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
		// 				const ChargeTbl = AllChargeTbl.filter(tbl => tbl.sku === params.sku)[0];
		// 				HandsomeMiniGameSDK.channelSDK.trackingQQ("PURCHASE", { value: ChargeTbl.Price * 100 });
		// 			}
		// 		}
		// 	}
		// 	return;
		// }
		// 巨量打点
		// @ts-ignore
		if (cc.sys.platform == cc.sys.BYTEDANCE_GAME) {
			if (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK.channelSDK) {
				if (name === "signTestment") {
					HandsomeMiniGameSDK.channelSDK.trackingOcean("active")
				} else if (name === "Charge") {
					const now = GameDataManager.s_instance.getDateNow();
					const registerTime = Global.s_instance.getPlayerRegisterTime();
					const registerZeroTime = DateTool.getTodayStartTime(registerTime);
					const day = Math.ceil((now - registerZeroTime) / 86400000);
					if (day <= 7) {
						const AllChargeTbl: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
						const ChargeTbl = AllChargeTbl.filter(tbl => tbl.sku === params.sku)[0];
						HandsomeMiniGameSDK.channelSDK.trackingOcean("active_pay", { pay_amount: ChargeTbl.Price * 100 })
					}
				}
			}
		}
		if (!cc.sys.isNative) return;
		if (cc.sys.os == cc.sys.OS_ANDROID) {
			if (this._platform == PLATFORM.HARD_Android) {
				AdCenter.getInstance().reportAnalytics(name, params);
			} else if (this._platform == PLATFORM.DEFAULT_Android) {
				jsb.reflection.callStaticMethod(
					SDKManager.AppClass,
					"onEvent",
					"(Ljava/lang/String;Ljava/lang/String;)V",
					name,
					JSON.stringify(params)
				);
				if (name === "Register") {
					this.QuickSdkSetNewRole();
					jsb.reflection.callStaticMethod(
						SDKManager.AppClass,
						"Register",
						"(Ljava/lang/String;)V",
						"testUserId"
					);
				}
			} else if (this._platform == PLATFORM.OVERSEA_Andorid) {
				// 海外
				LoongcherrSDK.UmengOnEvent(name, JSON.stringify(params));
			}
		} else if (cc.sys.os == cc.sys.OS_IOS) {
			IOSSDKMananger.onEvent(name, params);
		}
	}

	// 热云打点
	onEventTracking(name: string, params: any) {
		if (!GameDef.SystemInclude.isRelease) return;
		if (this._platform == PLATFORM.DEFAULT_Android || this._platform == PLATFORM.HARD_Android) {
			jsb.reflection.callStaticMethod(
				SDKManager.AppClass,
				"onEventTracking",
				"(Ljava/lang/String;Ljava/lang/String;)V",
				name,
				JSON.stringify(params)
			);
		}
	}

	getDeviceId(): string {
		return Date.now().toString();
	}

	QuickSdkLogin() {
		if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
			if (this._platform == PLATFORM.HARD_Android) {
				// 按道理 马甲包不会走这个逻辑
				if (JSON.parse(cc.sys.localStorage.getItem("marsdkUid"))) {
					// 马甲包
					let data = JSON.parse(cc.sys.localStorage.getItem("marsdkUid"));
					SDKManager.s_instance.LoginInform(
						"m" + ASCAd.getInstance().getChannelId(),
						data.userId,
						"marSDK"
					);
					cc.sys.localStorage.removeItem("marsdkUid");
				} else {
					// 还没有登录
					ASCAd.getInstance().login((loginSucc, userId, token, extension) => {
						if (loginSucc) {
							// 马甲包
							let data = JSON.parse(cc.sys.localStorage.getItem("marsdkUid"));
							SDKManager.s_instance.LoginInform(
								"m" + ASCAd.getInstance().getChannelId(),
								data.userId,
								"marSDK"
							);
							cc.sys.localStorage.removeItem("marsdkUid");
							// 登录成功
						} else {
							console.log("登录失败");
						}
					});
				}
			} else if (this._platform == PLATFORM.DEFAULT_Android) {
				jsb.reflection.callStaticMethod(
					this.quickSdkClass,
					"QuickSdkLogin",
					"()V"
				);
			} else if (this._platform == PLATFORM.YOUYI_Android) {
				YouYiAndroidSDK.login();
			} else if (this._platform == PLATFORM.OVERSEA_Andorid) {
				LoongcherrSDK.Login(cc.sys.localStorage.getItem("LoongcherrSDK") || "guestLogin");
			}
		}
	}

	charge(sku: string) {
		const cTbl = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => tbl.sku === sku)[0];

		if (cTbl.Type !== 120) {
			if (Item.getStorage(30079) < cTbl.Price * 10) {
				WindowHelper.s_instance.openWnd("CommonConfirm", null, [
					"粉钻不足，请先购买粉钻，粉钻可用于购买游戏内付费内容",
					() => {
						if (!cc.find("Canvas/Combine3Window"))
							WindowHelper.s_instance.openWnd("Combine3Window", null, [{ defaultSelected: "ChargeWindow3" }])
						else {
							// WindowHelper.s_instance.closeWnd("CommonConfirm")
							// WindowHelper.s_instance.closeWnd("Combine3Window", () => {
							// 	WindowHelper.s_instance.openWnd("Combine3Window", null, [{ defaultSelected: "ChargeWindow3" }])
							// })
							WindowHelper.s_instance.openWnd("ChargeOrigin", null, [{ shopType: "normal", defaultPage: 2 }])
						}
					}, () => {

					}])
				return
			}
		}


		if (cTbl.Type !== 120 && Item.getStorage(30079) >= cTbl.Price * 10) {
			// todo 替换多语言文本
			WindowHelper.s_instance.openWnd("CommonConfirm", null, [
				// "是否消耗xxx_1粉钻购买".replace("xxx_1", (cTbl.Price * 10).toString()),
				"是否消耗(" + KnapsackManager.s_instance.getGoodsById(30079) + "/" + cTbl.Price * 10 + ")粉钻购买",
				() => {
					if (Item.subItem([{ id: 30079, count: cTbl.Price * 10 }])) {
						ChargeManager.s_instance["data"].pinkDiamondBuy.push(cTbl.id);
						ChargeManager.s_instance["data"].pinkDiamondBuyStamp.push(GameDataManager.s_instance.getDateNow());
						// 注意，不同的success
						PlayerManager.s_instance.getChargeRewardBySku(sku, true);
					}
				}
				, () => {
					Dispatcher.dispatchEvent(EventName.payTagerCallback2);//临时处理拼图活动购买后对应不到id
				}])
			return
		} else {
			const success = () => {
				PlayerManager.s_instance.getChargeRewardBySku(sku);
			}
			const fail = null;
			if (GameDef.Debug.GM) {
				if (success) success();
				return;
			}
			if (GSDK) {
				GSDK.charge(sku).then(() => {
					if (success) success();
				}).catch(() => {
					if (fail) fail();
				});
				return;
			}
			if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
				if (this._platform == PLATFORM.HARD_Android) {
					var tbl = PlayerManager.s_instance
						.getDiamondChargeTbl()
						.filter((tbl) => tbl.sku === sku)[0];
					var userId = GameDataManager.s_instance.getUserId().toString();
					var itemName = LanguageTool.setLabelString(tbl.name, "zh_CN");
					var orderId = Date.now().toString() + userId;
					var ItemCount = tbl.Type !== 2 ? 1 : tbl.Diamond;
					var amount = tbl.Price;
					var price = tbl.Price;
					var itemDesc = tbl.desc;
					var extrasParams = tbl.sku;
					ASCAd.getInstance().buyProps(
						price,
						extrasParams,
						itemName,
						(paySucc, orderId, propId) => {
							let count = 0;
							let id = setInterval(() => {
								count++;
								SDKManager.s_instance.TopUpState().then((isTrue) => {
									if (isTrue) {
										console.log("1");
										clearInterval(id);
									} else {
										console.log("0");
									}
								});
								if (count == 300) {
									clearInterval(id);
									return;
								}
							}, 1000);
						}
					);
				} else if (this._platform == PLATFORM.DEFAULT_Android) {
					var tbl = PlayerManager.s_instance
						.getDiamondChargeTbl()
						.filter((tbl) => tbl.sku === sku)[0];
					var userId = GameDataManager.s_instance.getUserId().toString();
					var itemName = LanguageTool.setLabelString(tbl.name, "zh_CN");
					var orderId = Date.now().toString() + userId;
					var ItemCount = tbl.Type !== 2 ? 1 : tbl.Diamond;
					var amount = tbl.Price;
					var price = tbl.Price;
					var itemDesc = tbl.desc;
					var extrasParams = tbl.sku;
					jsb.reflection.callStaticMethod(
						this.quickSdkClass,
						"QuickSdkPay",
						"(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;IIFLjava/lang/String;Ljava/lang/String;)V",
						userId,
						sku,
						itemName,
						orderId,
						ItemCount,
						amount,
						price,
						itemDesc,
						extrasParams
					);
				} else if (this._platform == PLATFORM.YOUYI_Android) {
					var tbl = PlayerManager.s_instance
						.getDiamondChargeTbl()
						.filter((tbl) => tbl.sku === sku)[0];
					YouYiAndroidSDK.Pay(tbl.Price.toString(), tbl.sku, LanguageTool.setLabelString(tbl.name, "zh_CN"));
				} else if (this._platform == PLATFORM.OVERSEA_Andorid) {
					var tbl = PlayerManager.s_instance
						.getDiamondChargeTbl()
						.filter((tbl) => tbl.sku === sku)[0];
					LoongcherrSDK.purchase(tbl.sku, Date.now().toString() + userId);
				} else {
					if (success) success();
				}
			} else if (
				[
					PLATFORM.WECHAT_GAME,
					PLATFORM.BYTEDANCE_GAME,
					PLATFORM.YOUYI_WECHAT,
					PLATFORM.WANXIN_WECHAT,
					PLATFORM.SNK_WECHAT
				].includes(this._platform)
			) {
				HandsomeMiniGameSDK.charge(sku);
			} else if (
				[PLATFORM.DEFAULT_IOS, PLATFORM.YOUYI_IOS].includes(this._platform)
			) {
				IOSSDKMananger.Charge(sku);
			} else {
				if (success) success();
			}

		}

	}

	VideoLoadingTip() {
		ToastHelper.showTip("广告加载中，3秒后再试下！");
	}

	VideoLoadWaitingTip() {
		ToastHelper.showTip("老板，广告加载中，请稍等！");
	}

	VideoLoadFailTip() {
		ToastHelper.showTip("广告加载失败，请稍后再试！");
	}

	// quick登录回调
	// 如果是硬核贼只需要传入服务器为硬核和uid
	LoginInform(Channel: string = "", Uid: string = "", userName: string = "") {
		if (
			cc.sys.isNative &&
			(cc.sys.os == cc.sys.OS_ANDROID || cc.sys.os == cc.sys.OS_IOS)
		) {
			console.log("登录成功回调");
			if (Channel == "" || Uid == "") {
				this.qkChannel = "";
				this.qkUid = "";
				this.qkuserName = "";
				if (this._platform == PLATFORM.OVERSEA_Andorid) {
					LoongcherrSDK.Login(cc.sys.localStorage.getItem("LoongcherrSDK") || "guestLogin");
				}
			} else {
				this.qkChannel = Channel;
				this.qkUid = Uid;
				this.qkuserName = userName;
			}

			if (this.getPackagName() == "com.aninal.party.explore") {
				this.qkuserName = "topTop";
			}

			if (this._platform == PLATFORM.DEFAULT_Android) {
				jsb.reflection.callStaticMethod(
					this.quickSdkClass,
					"QuickSdkSetGameRoleInfo",
					"(Ljava/lang/String;Z)V",
					this.qkUid,
					false
				);
				// 事件
				jsb.reflection.callStaticMethod(this.quickSdkClass, "Login", "()V");
			}
			// 成功回调
			if (LoadingScene) LoadingScene.login();
		} else if (
			cc.sys.platform == cc.sys.WECHAT_GAME ||
			cc.sys.platform == cc.sys.BYTEDANCE_GAME
		) {
			console.log("微信登录成功1");
			// 微信小游戏
			HandsomeMiniGameSDK.login(
				() => {
					console.log("微信登录成功且结束");
					// 登录成功
					this.qkChannel = HandsomeMiniGameSDK.qkChannel;
					this.qkUid = HandsomeMiniGameSDK.qkUid;
					this.qkuserName = HandsomeMiniGameSDK.qkuserName;
					console.log("qkChannel", this.qkChannel);
					console.log("qkUid", this.qkUid);
					console.log("qkuserName", this.qkuserName);
					// 成功回调
					if (LoadingScene) LoadingScene.login();
				},
				() => {
					// 登录失败 (退出游戏)
					WindowHelper.s_instance.openWnd(
						"Message",
						() => {
							cc.game.end();
						},
						[MultilingualAllCode.GameDef.ErrorTips_1]
					);
				}
			);
		}
	}

	// quick切换账号回调
	SwitchAccount(Channel?: string, Uid?: string, userName?: string) {
		if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
			WindowHelper.s_instance.openWnd(
				"Message",
				() => {
					cc.game.end();
				},
				[MultilingualAllCode.GameDef.ErrorTips_8]
			);
		}
	}

	QuickSdkSetNewRole() {
		if (this._platform == PLATFORM.DEFAULT_Android) {
			jsb.reflection.callStaticMethod(
				this.quickSdkClass,
				"QuickSdkSetGameRoleInfo",
				"(Ljava/lang/String;Z)V",
				GameDataManager.s_instance.getUserId().toString(),
				true
			);
		}
	}

	TopUpState(): Promise<Boolean> {
		return new Promise((res, rej) => {
			if (this._platform == PLATFORM.HARD_Android || this._platform == PLATFORM.DEFAULT_IOS || (PlatformConfig.minichannel == "YiMei" && HandsomeMiniGameSDK._system > 0 && HandsomeMiniGameSDK._platform > 0)) {
				NetworkManager.post(
					"/MarGetChargeReward",
					{
						userId: GameDataManager.s_instance.getUserId(),
					},
					(e) => {
						if (e.data) {
							e.data.forEach((data) => {
								let tbls = PlayerManager.s_instance
									.getDiamondChargeTbl()
									.filter((tbl) => tbl.sku === data.extension);
								if (tbls.length === 0) {
									tbls = PlayerManager.s_instance
										.getDiamondChargeTbl()
										.filter((tbl) => tbl.sku === data.productId);
								}
								const tbl = tbls[0];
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
			} else if (this._platform == PLATFORM.DEFAULT_Android) {
				NetworkManager.post(
					"/getChargeReward",
					{
						userId: GameDataManager.s_instance.getUserId(),
					},
					(e) => {
						if (e.data) res(true);
						res(false);
					},
					() => {
						rej(false);
					}
				);
			} else if (PlatformConfig.minichannel == "WanXin" && this._platform == PLATFORM.WANXIN_WECHAT) {
				NetworkManager.post(
					"WanXinGetChargeReward",
					{
						userId: GameDataManager.s_instance.getUserId(),
					},
					(e) => {
						if (e.data) {
							e.data.forEach((data) => {
								console.log("data:", data);
								let tbl = PlayerManager.s_instance
									.getDiamondChargeTbl()
									.filter((tbl) => tbl.sku === data.product_id)[0];
								console.log("tbl:", tbl);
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
			} else if (PlatformConfig.minichannel == "Snk" && this._platform == PLATFORM.SNK_WECHAT) {
				NetworkManager.post(
					"CpSnkGetChargeReward",
					{
						userId: GameDataManager.s_instance.getUserId(),
					},
					(e) => {
						if (e.data) {
							e.data.forEach((data) => {
								console.log("data:", data);
								let tbl = PlayerManager.s_instance
									.getDiamondChargeTbl()
									.filter((tbl) => tbl.sku === data.ext)[0];
								console.log("tbl:", tbl);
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
			} else if (this._platform == PLATFORM.OVERSEA_Andorid) {
				NetworkManager.post(
					"/googleGetChargeReward",
					{
						userId: GameDataManager.s_instance.getUserId(),
					},
					(e) => {
						if (e.data) {
							e.data.forEach((data) => {
								console.log("data:", data);
								let tbl = PlayerManager.s_instance
									.getDiamondChargeTbl()
									.filter((tbl) => tbl.sku === data.sku)[0];
								console.log("tbl:", tbl);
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
			}
		});
	}

	// 回调
	chargeConfirm(Tip = true, isShowToast = true) {
		if (GSDK) {
			GSDK.chargeConfirm(isShowToast);
			return;
		}
		if (GameDef.isBrowserTest || this._platform == PLATFORM.DEFAULT_Android) {
			NetworkManager.post(
				"/getChargeReward",
				{
					userId: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					if (e.data) {
						e.data.forEach((data) => {
							console.log("data:", data);
							if (!PropertyManager.s_instance.get("isFirstPay")) {
								PropertyManager.s_instance.set("isFirstPay", true);
							}
							const sku = data.extras_params;
							TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
								PlayerManager.s_instance.getChargeRewardBySku(sku);
							});
						});
						TodoList.s_instance.Next(TodoKeys.CHARGE);
					} else {
						if (Tip) {
							WindowHelper.s_instance.openWnd("ChargeFailMessage");
						} else {
							ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unfind);
						}
					}
				},
				() => { }
			);
		} else if (
			this._platform == PLATFORM.YOUYI_IOS ||
			this._platform == PLATFORM.YOUYI_Android
		) {
			YouYiAndroidSDK.PayCallBack();
		} else if (
			this._platform == PLATFORM.HARD_Android ||
			this._platform == PLATFORM.DEFAULT_IOS ||
			(PlatformConfig.minichannel == "YiMei" &&
				HandsomeMiniGameSDK._system > 0 &&
				HandsomeMiniGameSDK._platform > 0)
		) {
			NetworkManager.post(
				"/MarGetChargeReward",
				{
					userId: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					if (e.data) {
						e.data.forEach((data) => {
							let tbls = PlayerManager.s_instance
								.getDiamondChargeTbl()
								.filter((tbl) => tbl.sku === data.extension);
							if (tbls.length === 0) {
								tbls = PlayerManager.s_instance
									.getDiamondChargeTbl()
									.filter((tbl) => tbl.sku === data.productId);
							}
							const tbl = tbls[0];
							TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
								if (
									HandsomeMiniGameSDK._platform == PlatformEnum.weChat &&
									HandsomeMiniGameSDK._system == SystemEnum.IOS
								) {
									let orderArr: MiniGameOrder[] =
										MiniGameManager.s_instance.get("getOrder");
									let newOrder = null;
									for (let i = 0; i < orderArr.length; i++) {
										let _order: MiniGameOrder = orderArr[i];
										if (_order.sku != tbl.sku) {
											newOrder.push(_order);
										}
									}
									MiniGameManager.s_instance.set("getOrder", newOrder);
								}

								PlayerManager.s_instance.getChargeRewardBySku(tbl.sku);
							});
						});
						TodoList.s_instance.Next(TodoKeys.CHARGE);
					} else {
						if (Tip) {
							WindowHelper.s_instance.openWnd("ChargeFailMessage");
						} else {
							if (isShowToast)
								ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unfind);
						}
					}
				},
				() => { }
			);
		} else if (this._platform == PLATFORM.WANXIN_WECHAT) {
			NetworkManager.post(
				"/WanXinGetChargeReward",
				{
					userId: GameDataManager.s_instance.getUserId(),
				},
				(e) => {
					if (e.data) {
						e.data.forEach((data) => {
							let tbls = PlayerManager.s_instance
								.getDiamondChargeTbl()
								.filter((tbl) => tbl.sku === data.extension);
							if (tbls.length === 0) {
								tbls = PlayerManager.s_instance
									.getDiamondChargeTbl()
									.filter((tbl) => tbl.sku === data.productId);
							}
							const tbl = tbls[0];
							TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
								PlayerManager.s_instance.getChargeRewardBySku(tbl.sku);
							});
						});
						TodoList.s_instance.Next(TodoKeys.CHARGE);
					} else {
						if (Tip) {
							WindowHelper.s_instance.openWnd("ChargeFailMessage");
						} else {
							if (isShowToast)
								ToastHelper.showTip(MultilingualAllCode.Global.toasttip.unfind);
						}
					}
				},
				() => { }
			);
		}
	}

	// 注销成功
	LogoutNotifier() {
		if (!cc.sys.isNative) return;
		console.log("注销成功");
		SDKManager.s_instance.stopProgress = true;
		WindowHelper.s_instance.openWnd(
			"Message",
			() => {
				cc.game.end();
			},
			[MultilingualAllCode.GameDef.ErrorTips_9]
		);
	}

	getPackagName() {
		if (GSDK) {
			return GSDK.getPackageName()
		}
		if (
			GameDef.isBrowserTest ||
			GameDef.SystemInclude.isIntelligent ||
			!GameDef.SystemInclude.isRelease
		) {
			this.patPackagName = `com.handsomegames.helloboss4`;
			if (GameDef.SystemInclude.serverCode == "loongcheer") {
				this.patPackagName = "com.loongcheer.handsomegames.animalinc";
			}
			console.log(`packageName is ${this.patPackagName}`);
			return this.patPackagName;
		}
		if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {

			if (!this.patPackagName) {
				if (GameDef.SystemInclude.serverCode == "loongcheer") {
					this.patPackagName = LoongcherrSDK.getPackagName();
					if (this.patPackagName == null) "com.loongcheer.handsomegames.animalinc";
				} else {
					let data = jsb.reflection.callStaticMethod(
						SDKManager.AppClass,
						"getPackagName",
						"()Ljava/lang/String;"
					);
					if (data != null) {
						data = JSON.parse(data);
						this.patPackagName = data.PackageName;
					}
				}
			}
		}
		// else if (cc.sys.isNative && cc.sys.os == cc.sys.OS_IOS) {
		// 	// 询问原生层 如果是游逸贼返回
		// 	let isYouYi = jsb.reflection.callStaticMethod(
		// 		"CocosFunc",
		// 		"isYouYi:andContent:",
		// 		"cocos2d-js",
		// 		"Yes! you call a Native UI from Reflection"
		// 	);
		// 	IOSSDKMananger.isYouYiIos = isYouYi;
		// 	console.log("IOSSDKMananger.isYouYiIos:", IOSSDKMananger.isYouYiIos);
		// 	console.log("isYouYi:", isYouYi);
		// 	if (isYouYi) {
		// 		// 游逸IOS
		// 		this.patPackagName = "com.anim.game";
		// 	} else {
		// 		// 动物联盟IOS
		// 		this.patPackagName = "com.martian.dwlmdx";
		// 	}
		// } 
		else if (cc.sys.platform === cc.sys.WECHAT_GAME) {
			switch (PlatformConfig.minichannel) {
				case "YiMei":
					this.patPackagName = "wechat";
					break;
				case "YouYi":
					if (cc.sys.os == cc.sys.OS_ANDROID) {
						this.patPackagName = "youYi_wechat_Android";
					} else {
						this.patPackagName = "youYi_wechat_ios";
					}
					break;
				case "WanXin":
					if (cc.sys.os == cc.sys.OS_ANDROID) {
						this.patPackagName = "wanXin_wechat_Android";
					} else {
						this.patPackagName = "wanXin_wechat_ios";
					}
					break;
				case "Snk":
					this.patPackagName = "snk_wechat_" + (cc.sys.os == cc.sys.OS_ANDROID ? "Android" : "ios");
					break;
			}
		} else if (cc.sys.platform === cc.sys.BYTEDANCE_GAME) {
			this.patPackagName = "byteDance";
		}
		console.log("getPackagName:", this.patPackagName);
		return this.patPackagName;
	}

	setChannel(cb: Function = null) {
		const pgName = this.getPackagName();
		this.getPackageGroup(pgName).then((groupInfo) => {
			this.channel = groupInfo;
			const pgGroup = groupInfo.package_group;
			console.log("test已经拿到数据了", groupInfo);
			if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
				if (
					[
						"softCore",
						"Animals_Bug",
						"hardCore",
						"topTop",
						"bossBaize",
						"newAnimal",
					].includes(pgGroup)
				) {
					// 硬核 接入Marsdk 无法通过包名做处理
					this._platform = PLATFORM.HARD_Android;
				} else if (["bossPackgeName", "city"].includes(pgGroup)) {
					this._platform = PLATFORM.DEFAULT_Android;
				} else if (pgGroup == "YouYi") {
					this._platform = PLATFORM.YOUYI_Android;
				} else if (pgGroup == "loongcheer") {
					this._platform = PLATFORM.OVERSEA_Andorid;
				} else {
					this._platform = PLATFORM.DEFAULT_Android;
				}
				if (cb) cb();
			} else if (cc.sys.isNative && cc.sys.os == cc.sys.OS_IOS) {
				if (this.patPackagName == "com.anim.game") {
					this._platform = PLATFORM.YOUYI_IOS;
				} else {
					this._platform = PLATFORM.DEFAULT_IOS;
				}
				if (cb) cb();
			} else if (
				[cc.sys.BYTEDANCE_GAME, cc.sys.WECHAT_GAME].includes(cc.sys.platform)
			) {
				if (cc.sys.BYTEDANCE_GAME == cc.sys.platform) {
					this._platform = PLATFORM.BYTEDANCE_GAME;
				} else {
					switch (PlatformConfig.minichannel) {
						case "YiMei":
							this._platform = PLATFORM.WECHAT_GAME;
							break;
						case "YouYi":
							this._platform = PLATFORM.YOUYI_WECHAT;
							break;
						case "WanXin":
							this._platform = PLATFORM.WANXIN_WECHAT;
							break;
						case "Snk":
							this._platform = PLATFORM.SNK_WECHAT;
							break;
					}
				}
				if (!GSDK) HandsomeMiniGameSDK.init();
				if (cb) cb();
			} else if (GameDef.isBrowserTest || GameDef.SystemInclude.isIntelligent) {
				console.log("设置channel,电脑浏览器测试");
				if (cb) cb();
			}
		});
	}

	getPackageGroup(pgName: string): Promise<any> {
		return new Promise<any>((resolve, reject) => {
			NetworkManager.postWithoutDefaultParam(
				"PackageInfo_v2",
				{ package_name: pgName },
				(e) => {
					console.log("/PackageInfo", pgName, JSON.stringify(e));
					resolve(e.data.packageGroup);
				},
				() => {
					WindowHelper.s_instance.openWnd(
						"Message",
						() => {
							cc.game.end();
						},
						[MultilingualAllCode.GameDef.ErrorTips_0]
					);
					reject();
				}
			);
		});
	}

	/**
	 * 获取channel
	 */
	getChannel() {
		return this.channel;
	}

	// 同意拿到了权限
	startGame() {
		cc.sys.localStorage.setItem("PrivacyWindow", true);
		HotUpdate.checkUpdate();
	}

	InitPermission() {
		if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
			jsb.reflection.callStaticMethod(
				SDKManager.AppClass,
				"InitPermission",
				"()V"
			);
		}
	}
	isPlatform(pf: PLATFORM) {
		if (pf === PLATFORM.OVERSEA_Andorid) {//不需要真机也能测试海外有关的配置
			return this._platform === pf || this.isLoongcheer()
		} else {
			return this._platform === pf
		}
	}
	isLoongcheer() {
		return GameDef.SystemInclude.serverCode === "loongcheer"
	}
}

/**
 * SDK和安卓层有所不同
 */
export enum PLATFORM {
	NULL = -1,
	// 默认安卓
	DEFAULT_Android = 0,
	// 默认IOS
	DEFAULT_IOS = 1,
	// 硬核
	HARD_Android = 2,
	// 微信
	WECHAT_GAME = 4,
	// 字节
	BYTEDANCE_GAME = 5,
	// 游逸
	YOUYI_Android = 6,
	// 游逸IOS
	YOUYI_IOS = 7,
	// 游逸微信
	YOUYI_WECHAT = 8,
	// 啪啪动物城微信
	WANXIN_WECHAT = 9,
	// 海外-龙锐
	OVERSEA_Andorid = 10,
	// Snk微信
	SNK_WECHAT = 11,
}
