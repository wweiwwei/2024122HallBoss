import EventName from "../Config/EventName";
import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import KnapsackManager from "../DataManager/KnapsackManager";
import MiniGameManager from "../DataManager/MiniGameManager";
import NetworkManager from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import ToastHelper from "../Helper/ToastHelper";
import TodoList, { TodoKeys } from "../Helper/TodoList";
import WindowHelper from "../Helper/WindowHelper";
import ArrayTool from "../Utils/ArrayTool";
import DateTool, { GameDate } from "../Utils/DateTool";
import Global from "../Utils/Global";
import { PlatformEnum, SystemEnum } from "./HandsomeMiniGameSDK";
import MARSDKForCocos from "./marsdk/MARSDKForCocos";
import { sdkConfig } from "./marsdk/minigame/SdkConfig";
export default class YiMeiMiniGameSDK {
	private static _instance: YiMeiMiniGameSDK = null;
	public static get s_instance(): YiMeiMiniGameSDK {
		if (!YiMeiMiniGameSDK._instance) {
			YiMeiMiniGameSDK._instance = new YiMeiMiniGameSDK();
		}
		return YiMeiMiniGameSDK._instance;
	}

	private queryClue_token: any = null;
	private isLogin: boolean = false;
	private cpServerAddress: string = "https://cloud.martianyun.com";
	private _userData: any = null;

	// 视频组件
	private adRewardVideo: any;
	// 视频播放成功且观看完毕回调方法
	private adRewardVideoSuccessFunc: Function = null;
	// 视频播放失败或未观看完回调方法
	private adRewardVideoFailFunc: Function = null;

	private imgUrl: string = "";
	private shareString: string = "";

	private weChatData = {
		channelId: 70172036,
		gameId: 7017,
		extension: JSON.stringify({ code: "" }),
		gameVersion: "1.0.0",
		sdkVersionCode: 0,
		userId: null,
	};

	public mskPayCallback: any = null;

	/**录制的地址 */
	private _recoredPath: string;
	/**录屏实例 */
	private recorder: any;
	/**是否开始录屏 */
	private isStart = false;
	/**剪辑的视屏地址 */
	private _clipVideoPath: string;
	private startRecorderTime: number = 0;

	constructor() { }

	init() { }

	/**
	 * 微信监听
	 */
	weChatGetLaunchOptionsSync() {
		if (HandsomeMiniGameSDK._platform == PlatformEnum.weChat) {
			if (MiniGameManager.s_instance.get("miniGameQueryData") != null) {
				this.queryClue_token =
					MiniGameManager.s_instance.get("miniGameQueryData");
			}

			this.NextDayOpen(Global.s_instance.serverData.user.create_time);
			// 首次进入只有走一次
			let self = this;
			//@ts-ignore
			wx.onShow((res) => {
				console.log("wx.onShow：", res);
				//@ts-ignore
				var obj = wx.getLaunchOptionsSync();
				if (self.isLogin) {
					if (
						obj["scene"] == "1001" ||
						obj["scene"] == "1089" ||
						res["scene"] == "1001" ||
						res["scene"] == "1089"
					) {
						if (!MiniGameManager.s_instance.get("collectAwardIsGet")) {
							// 成功回调
							MiniGameManager.s_instance.set("collectAwardIsGet", true);
							KnapsackManager.s_instance.addGoods(30019, 10);
							// 发放奖励
							ToastHelper.showGoodsReward(30019, 10);
							Dispatcher.dispatchEvent(EventName.checkUnlockUI);
							// 如果有其他注册的函数，会顺序执行下去
							TodoList.s_instance.Next(TodoKeys.MAIN_UI_START);
						}
					}
				}
				if (
					MiniGameManager.s_instance.get("miniGameQueryData") == null &&
					res.query &&
					res.query["clue_token"]
				) {
					console.log(res.query);
					self.queryClue_token = res.query["clue_token"];
					// 发送消息到服务器 做校验 并激活用户
					self.AttributionReport("0");
				}
			});
			this.isLogin = true;

			//@ts-ignore
			var obj = wx.getLaunchOptionsSync();
			console.log("obj:", obj);

			if (
				MiniGameManager.s_instance.get("miniGameQueryData") == null &&
				obj.query &&
				obj.query["clue_token"]
			) {
				console.log(obj.query);
				this.queryClue_token = obj.query["clue_token"];
				// 发送消息到服务器 做校验 并激活用户
				this.AttributionReport("0");
			}
		}
	}

	/**
	 * 是否下一天
	 * @param time 时间戳
	 */
	NextDayOpen(time) {
		if (HandsomeMiniGameSDK._platform === PlatformEnum.weChat) {
			// 只有微信需要
			let _time = new Date(time).getTime(); // 注册时间 毫秒
			if (DateTool.IsNextDay(_time, GameDataManager.s_instance.getDateNow())) {
				// 是否下一天
				if (!MiniGameManager.s_instance.get("miniGameIsNextDay")) {
					MiniGameManager.s_instance.set("miniGameIsNextDay", true);
					this.AttributionReport("6");
				}
			}
		}
	}

	trackingQQ(action_type: string, action_param: any) {
		if (cc.sys.platform !== cc.sys.WECHAT_GAME) return;
		const serverData = Global.s_instance.serverData
		const record = serverData && serverData.user.extraInfo && JSON.parse(serverData.user.extraInfo).click_id
		//@ts-ignore
		const click_id = record || wx["wx_click_id"]
		const action = {
			"action_time": Math.round(Date.now() / 1000),
			"user_id": {
				"wechat_app_id": "wx5d7f3add34cd2c85", //微信小游戏上报必填 且必须通过授权
				"wechat_openid": HandsomeMiniGameSDK.qkuserName, //微信小游戏上报必填
			},
			action_type,
			"trace": {
				"click_id": click_id, //微信小游戏上报必填
			},
			"action_param": action_param
		}
		// if (action_type === "ACTIVATE_APP") {
		// 	action["outer_action_id"] = HandsomeMiniGameSDK.qkuserName
		// }
		GHttp.request("https://tracking.e.qq.com/conv", {
			"actions": [action]
		}, (res) => {
			console.warn("trackingQQ", res);
			NetworkManager.request("game/report", {
				tag: "trackingQQ_" + action_type, data: JSON.stringify({
					param: { "actions": [action] },
					res
				})
			})
		},
			{ requestType: "POST", contentType: "application/json" })

	}

	trackingOcean(event_type: string, properties?: any) {
		if (cc.sys.platform !== cc.sys.BYTEDANCE_GAME) return;
		const serverData = Global.s_instance.serverData
		const record = serverData && serverData.user.extraInfo && JSON.parse(serverData.user.extraInfo).click_id
		//@ts-ignore
		const click_id = record || tt["tt_click_id"]
		if (click_id && click_id.length > 0) {
			const info = {
				event_type,
				context: {
					ad: {
						callback: click_id
					}
				},
				properties,
				timestamp: GameDataManager.s_instance.getDateNow() || Date.now()
			}
			console.warn("trackingOcean", event_type, JSON.stringify(info));
			NetworkManager.request("track/ttocean", info)
		}
	}

	// 归因上报
	AttributionReport(event_type: string, data: any = null) {
		if (this.queryClue_token != null) {
			let _mData = {};
			if (data) _mData = data;
			GHttp.request(
				NetworkManager.addressServer + "attributionReports",
				{
					clue_token: this.queryClue_token,
					union_id: "",
					open_id: HandsomeMiniGameSDK.qkuserName,
					event_type: event_type,
					props: _mData,
				},
				(res) => {
					console.log("res", res);
					if (res.data.status == 200) {
						if (MiniGameManager.s_instance.get("miniGameQueryData") == null) {
							// 只会进入1次
							MiniGameManager.s_instance.set(
								"miniGameQueryData",
								this.queryClue_token
							);
						}
						switch (res.data.event_type) {
							case "0":
								// 注册
								this.umEvent("AttributionReport_register", 0);
								break;
							case "2":
								// 付费
								this.umEvent("AttributionReport_pay", _mData);
								break;
							case "6":
								// 次留
								this.umEvent("AttributionReport_nextDaty", 0);
								break;
							case "25":
								this.umEvent("KeyAction", 0);
								break;
						}
					}
				},
				{ requestType: "POST", contentType: "application/json" }
			);
		}
	}

	umEvent(name: string, params: any) {
		//@ts-ignore
		wx.uma.trackEvent(name, params);
	}

	login(succ: Function, fail: Function) {
		if (HandsomeMiniGameSDK._platform === PlatformEnum.weChat) {
			let self = this;
			//@ts-ignore
			wx.login({
				success(res) {
					if (res.code) {
						self.weChatData.extension = JSON.stringify({ code: res.code });
						console.log("res:", res.code);
						console.log("weChatData:", self.weChatData);
						if (
							cc.sys.platform === cc.sys.WECHAT_GAME &&
							cc.sys.os == cc.sys.OS_ANDROID
						) {
							self.weChatData.channelId = 70172043;
							self.weChatData.gameId = 7017;
						} else if (
							cc.sys.platform === cc.sys.WECHAT_GAME &&
							cc.sys.os == cc.sys.OS_IOS
						) {
							self.weChatData.channelId = 70172036;
							self.weChatData.gameId = 7017;
						} else if (cc.sys.platform === cc.sys.WECHAT_GAME) {
							self.weChatData.channelId = 70172043;
							self.weChatData.gameId = 7017;
						}

						GHttp.request(
							self.cpServerAddress +
							"/api/martian-marsdk-server/mobile/login/getMiniToken",
							self.weChatData,
							(res) => {
								if (res.status == 200) {
									console.log("GHttp:", res);
									// 返回id
									self._userData = res.data;
									console.log("uid", self._userData.extension);
									HandsomeMiniGameSDK.qkChannel = "WeChat";
									HandsomeMiniGameSDK.qkUid = self._userData.userId; // mSDK的唯一的uid
									HandsomeMiniGameSDK.qkuserName = self._userData.extension; // openId
									self.weChatData.extension = self._userData.extension;
									self.weChatData.userId = self._userData.userId;
									// 配置sdk里面参数
									sdkConfig.userId = self.weChatData.userId;
									sdkConfig.channelId = self.weChatData.channelId;
									sdkConfig.gameVersion = self.weChatData.gameVersion;
									sdkConfig.gameId = self.weChatData.gameId;
									sdkConfig.token = self._userData.token;
									// if (!cc.sys.localStorage.getItem("trackingQQActive")) {
									// 	cc.sys.localStorage.setItem("trackingQQActive", "1");
									// 	HandsomeMiniGameSDK.channelSDK.trackingQQ("ACTIVATE_APP", {})
									// }
									//@ts-ignore
									wx.uma.setOpenid(self.qkuserName);
									self.initRewardVideo();
									self.shareFunction();

									if (succ) succ();
								} else {
									if (fail) fail();
								}
							},
							{
								requestType: "POST",
								contentType: "application/x-www-form-urlencoded",
								transferJson: false,
							}
						);
					} else {
						if (fail) fail();
					}
				},
			});
		} else if (HandsomeMiniGameSDK._platform === PlatformEnum.bytedance) {
			console.log("字节登录");
			let self = this;
			//@ts-ignore
			tt.login({
				force: true,
				success(res) {
					console.log(`login 调用成功${res.code} ${res.anonymousCode}`);
					if (res.code) {
						// 发起网络请求
						// @ts-ignore
						tt.request({
							url: NetworkManager.addressServer + "ttLogin",
							data: {
								code: res.code,
							},
							success(res) {
								console.log("login", res.data);
								let body = JSON.parse(res.data.data);
								self._userData = body;
								console.log("uid", body.openid);
								HandsomeMiniGameSDK.qkChannel = "Bytedance";
								HandsomeMiniGameSDK.qkUid = body.openid;
								HandsomeMiniGameSDK.qkuserName = "BytedanceName";
								if (succ) succ();
								// 初始化广告组件
								self.initRewardVideo();
							},
							fail(res) {
								if (fail) fail();
							},
						});
					} else {
						if (fail) fail();
						// self.login(succ, fail);
					}
				},
				fail(res) {
					console.log(`login 调用失败`, res);
				},
			});
		}
	}

	/**
	 * 初始化视频广告
	 */
	initRewardVideo() {
		if (!this.adRewardVideo) {
			if (HandsomeMiniGameSDK._platform === PlatformEnum.weChat) {
				//@ts-ignore
				this.adRewardVideo = wx.createRewardedVideoAd({
					adUnitId: "adunit-b879b7ac87f9ff0c",
				});
			} else if (HandsomeMiniGameSDK._platform === PlatformEnum.bytedance) {
				console.log("抖音初始化");
				//@ts-ignore
				this.adRewardVideo = tt.createRewardedVideoAd({
					adUnitId: "219h0gi1ibd0de51fg",
				});
			}
			let self = this;
			this.adRewardVideo.onError((err) => {
				console.log("初始化报错", err);
			});

			this.adRewardVideo.onClose((res) => {
				console.log("视频播放完成");

				if (res && res.isEnded) {
					if (self.adRewardVideoSuccessFunc) self.adRewardVideoSuccessFunc();
				} else {
					if (self.adRewardVideoFailFunc) self.adRewardVideoFailFunc();
				}
				self.adRewardVideoSuccessFunc = null;
				self.adRewardVideoFailFunc = null;
				self.adRewardVideo.load();
				// SoundTool.playMusic(GameDef.SoundBgm, true);
			});

			//最佳实践
			self.adRewardVideo.onLoad(() => {
				console.log("广告加载完成");
			});
			self.adRewardVideo.load();

			// self.adRewardVideo
			//     .load()
			//     .then(() => {
			//         console.log("广告加载成功");
			//     })
			//     .catch((err) => {
			//         console.error("广告组件加载出现问题", err);
			//     });
		}
	}

	/**
	 * 播放视频
	 * @param success 成功回调
	 * @param fail 失败回调
	 * @returns
	 */
	showRewardVedio(
		goodsId: string = null,
		goodsName: string = null,
		success: Function = null,
		fail: Function = null
	) {
		console.log("视频播放开始");
		let port: any = null;
		if (HandsomeMiniGameSDK._platform === PlatformEnum.weChat) {
			//@ts-ignore
			port = wx;
		} else if (HandsomeMiniGameSDK._platform === PlatformEnum.bytedance) {
			//@ts-ignore
			port = tt;
		}
		if (!this.adRewardVideo) {
			this.initRewardVideo();
			port.showToast({
				title: "广告组件出现问题,请重新点击",
				duration: 2000,
				icon: "none",
			});
			return;
		}
		var self = this;
		self.adRewardVideoSuccessFunc = success;
		self.adRewardVideoFailFunc = fail;
		this.adRewardVideo
			.show()
			.then(() => {
				console.log("广告显示成功");
			})
			.catch((err) => {
				console.log("广告组件出现问题", err);
				// if (SDKManager.failFunc) SDKManager.failFunc();
				//@ts-ignore
				port.showToast({
					title: "广告组件出现问题,正在重新加载",
					duration: 2000,
					icon: "none",
				});
				// 可以手动加载一次
				self.adRewardVideo.load().then(() => {
					console.log("手动加载成功");
					// 加载成功后需要再显示广告
					return self.adRewardVideo.show();
				});
			});
	}

	/**
	 * 分享url和str
	 */
	shareDataFunction() {
		let number = ArrayTool.getRandomElement([1, 2]);
		if (number == 1) {
			this.imgUrl =
				"https://mmocgame.qpic.cn/wechatgame/6oQWdDaibTzMotxty7bmxloHsQw8uaTlpiaDu9ycu3Lf6FoibGDU9rSNhfIVXBhIxyX/0";
			this.shareString = "2022年我最爱的游戏！";
		} else {
			this.imgUrl =
				"https://mmocgame.qpic.cn/wechatgame/6oQWdDaibTzNd4AGjQgfYsia5Kr38l7pHDpvMoQ5rQDGxkOPfjz1UKJaa4N1rx0afn/0";
			this.shareString = "模拟经营就这味儿正！";
		}
	}

	/**
	 * 游戏分享
	 */
	shareFunction() {
		this.shareDataFunction();
		let self = this;
		//@ts-ignore
		wx.onShareAppMessage(() => {
			const _promise = new Promise((resolve) => {
				this.shareDataFunction();
				setTimeout(() => {
					resolve({
						title: self.shareString,
						imageUrl: self.imgUrl,
					});
				}, 2000);
			});
			let share = {
				title: self.shareString,
				imageUrl: self.imgUrl,
				_promise,
			};
			//@ts-ignore
			let data = wx.uma.trackShare(share);
			return data;
		});

		//@ts-ignore
		wx.onShareTimeline(() => {
			const promise = new Promise((resolve) => {
				self.shareDataFunction();
				setTimeout(() => {
					resolve({
						title: self.shareString,
					});
				}, 2000);
			});
			return {
				title: "2022年入坑的第一款模拟经营。",
				promise,
			};
		});
		//@ts-ignore
		wx.showShareMenu({
			withShareTicket: true,
			menus: ["shareAppMessage", "shareTimeline"],
		});
	}

	// 支付成功方法
	chargeCallBack(Price: number) {
		let count = 0;
		clearInterval(this.mskPayCallback);
		this.mskPayCallback = null;
		this.mskPayCallback = setInterval(() => {
			count++;
			// 询问SDK
			SDKManager.s_instance.TopUpState().then((isTrue) => {
				if (isTrue) {
					this.mskPayCallback = null;
					this.AttributionReport("2", { pay_amount: Price * 100 });
					console.log("领取成功");
					clearInterval(this.mskPayCallback);
				} else {
					console.log("0");
				}
			});
			if (count == 300) {
				this.mskPayCallback = null;
				clearInterval(this.mskPayCallback);
				return;
			}
		}, 1000);
	}

	/**
	 * 支付
	 * @param success
	 * @param fail
	 */
	requestMidasPayment(
		sku: string,
		success: Function = null,
		fail: Function = null
	) {
		var tbl = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => tbl.sku === sku)[0];
		if (HandsomeMiniGameSDK._system === SystemEnum.Android) {
			if (HandsomeMiniGameSDK._platform === PlatformEnum.weChat) {
				//@ts-ignore
				wx.requestMidasPayment({
					mode: "game",
					env: 0, // 沙盒为1 正式为0
					offerId: "1450032502",
					currencyType: "CNY",
					platform: "android",
					buyQuantity: tbl.Price * 10 * 0.01,
					zoneId: "1",
					success(res) {
						console.log("支付成功", res);
						if (success) success();
					},
					fail(res) {
						if (fail) fail();
						console.log("支付失败", res);
						console.log("错误码:", String(res.errCode));
						console.log("错误信息:", "系统繁忙，请稍后再试");
					},
				});
			} else if (HandsomeMiniGameSDK._platform == PlatformEnum.bytedance) {
				//@ts-ignore
				tt.checkSession({
					success() {
						console.log(`session未过期`);
						let data = {
							userId: sku, //用户自定义额外信息,支付结果回调信息包含此字段， 基础库版本低于1.55.0没有此字段
							version: GameDef.remoteVersion,
							price: tbl.Price * 0.01,
						};
						//@ts-ignore
						tt.requestGamePayment({
							mode: "game", // 支付类型
							env: 0, //支付环境
							currencyType: "CNY", // 币种：目前仅为 "CNY"
							platform: "android", // 申请接入时的平台：目前仅为"android"
							buyQuantity: tbl.Price * 10 * 0.01, // 购买数量，必须满足：金币数量*金币单价 = 限定价格等级（详见金币限定等级）
							zoneId: "1",
							customId: Date.now().toString(), //开发者自定义唯一订单号。如不填，支付结果回调将不包含此字段，将导致游戏开发者无法发放游戏道具, 基础库版本低于1.55.0没有此字段
							extraInfo: JSON.stringify(data),
							success(res) {
								console.log("调用函数成功");
								if (success) success();
							},
							fail(res) {
								console.log("调用函数失败");
								if (fail) fail();
							},
						});
					},
					fail() {
						console.log(`session已过期，需要重新登录`);
					},
				});
			}
		}
	}

	charge(sku: string) {
		if (HandsomeMiniGameSDK._system === SystemEnum.Android) {
			if (HandsomeMiniGameSDK._platform === PlatformEnum.weChat) {
				var tbl = PlayerManager.s_instance
					.getDiamondChargeTbl()
					.filter((tbl) => tbl.sku === sku)[0];
				let _loadingData = null;
				if (SDKManager.s_instance.getChannel().loadingData) {
					_loadingData = JSON.parse(
						SDKManager.s_instance.getChannel().loadingData
					);
				}
				if (_loadingData) {
					if (_loadingData["weChatPayState"] == 2) {
						// 走客服
						let data = {
							channelId: 70172043,
							extension: this.weChatData.extension,
							gameId: 7017,
							gameVersion: this.weChatData.gameVersion,
							orderMoney: tbl.Price * 100 * 0.01,
							productDesc: tbl.desc,
							productId: tbl.sku,
							productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
						};

						let orderArr: MiniGameOrder[] =
							MiniGameManager.s_instance.get("getOrder");

						let newOrderArr = [];
						let orderData = null;
						if (orderArr != null) {
							for (let i = 0; i < orderArr.length; i++) {
								// 遍历删除当前大于2小时的订单
								if (
									orderArr[i].createTime + 300000 >
									GameDataManager.s_instance.getDateNow()
								) {
									newOrderArr.push(orderArr[i]);
									if (orderArr[i].sku === sku) {
										orderData = orderArr[i].data;
									}
								}
							}
							MiniGameManager.s_instance.set("getOrder", newOrderArr);
							console.log("newOrderArr:", newOrderArr);
						}

						if (orderData == null) {
							GHttp.request(
								this.cpServerAddress +
								"/api/martian-marsdk-server/mobile/pay/getOrderId",
								data,
								(res) => {
									if (res.msg == "success" && res.status == 200) {
										// 创建订单成功
										// 订单内的信息
										let data = JSON.stringify(res.data);

										// 记录当前订单
										let order: MiniGameOrder[] =
											MiniGameManager.s_instance.get("getOrder");
										order.push(
											new MiniGameOrder(
												sku,
												data,
												GameDataManager.s_instance.getDateNow()
											)
										);
										MiniGameManager.s_instance.set("getOrder", order);

										// 可以询问用户 打开客服弹窗
										this.onClickSercvice(data, tbl.Price * 0.01);
									}
								},
								{
									requestType: "POST",
									contentType: "application/x-www-form-urlencoded",
									transferJson: false,
									head: this._userData.token,
								}
							);
						} else {
							this.onClickSercvice(orderData, tbl.Price * 0.01);
						}
					} else if (_loadingData["weChatPayState"] == 1) {
						let pay = new PayParams({
							productDesc: tbl.desc,
							productId: tbl.sku,
							productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
							price: tbl.Price * 0.01,
							extension: this.weChatData.extension,
						});
						this.chargeCallBack(tbl.Price * 0.01);
						MARSDKForCocos.getInstance().setPayListener(() => { });
						MARSDKForCocos.getInstance().pay(pay);
					} else {
						// 走官方API
						console.log("openId:", this._userData.extension);
						NetworkManager.post(
							"WeChatCharge",
							{
								openId: this._userData.extension,
								id: GameDataManager.s_instance.getUserId(),
								sku: sku,
							},
							(e) => {
								if (e.data.errCode === 0) {
									// 下发道具
									TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
										PlayerManager.s_instance.getChargeRewardBySku(sku);
									});
									TodoList.s_instance.Next(TodoKeys.CHARGE);
								} else if (e.data.errCode === 90013) {
									// 余额不足，调起支付，支付成功回调再次调函数
									this.requestMidasPayment(
										sku,
										() => {
											ToastHelper.showTip(
												MultilingualAllCode.Global.charge_tip.succ
											);
											this.charge(sku);
										},
										() => {
											ToastHelper.showTip(
												MultilingualAllCode.Global.charge_tip.fail
											);
										}
									);
								} else {
									ToastHelper.showTip(
										MultilingualAllCode.Global.charge_tip.fail
									);
								}
							},
							() => {
								ToastHelper.showTip(MultilingualAllCode.Global.charge_tip.fail);
							}
						);
					}
				}
			} else if (HandsomeMiniGameSDK._platform == PlatformEnum.bytedance) {
				NetworkManager.post(
					"ttCharge",
					{
						id: GameDataManager.s_instance.getUserId(),
						sku: sku,
					},
					(e) => {
						console.log("ttCharge");
						console.log(e);
						if (e.data.errCode === 0) {
							// 下发道具
							TodoList.s_instance.Register(TodoKeys.CHARGE, () => {
								PlayerManager.s_instance.getChargeRewardBySku(sku);
							});
							TodoList.s_instance.Next(TodoKeys.CHARGE);
						} else if (e.data.errCode === 90013) {
							// 余额不足，调起支付，支付成功回调再次调函数
							this.requestMidasPayment(
								sku,
								() => {
									ToastHelper.showTip(
										MultilingualAllCode.Global.charge_tip.succ
									);
									this.charge(sku);
								},
								() => {
									ToastHelper.showTip(
										MultilingualAllCode.Global.charge_tip.fail
									);
								}
							);
						} else {
							ToastHelper.showTip(MultilingualAllCode.Global.charge_tip.fail);
						}
					},
					() => {
						ToastHelper.showTip(MultilingualAllCode.Global.charge_tip.fail);
					}
				);
			}
		} else if (HandsomeMiniGameSDK._system === SystemEnum.IOS) {
			if (HandsomeMiniGameSDK._platform === PlatformEnum.weChat) {
				const tbl = PlayerManager.s_instance
					.getDiamondChargeTbl()
					.filter((tbl) => tbl.sku === sku)[0];
				let pay = new PayParams({
					productDesc: tbl.desc,
					productId: tbl.sku,
					productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
					price: tbl.Price * 0.01,
					extension: this.weChatData.extension,
				});
				this.chargeCallBack(tbl.Price * 0.01);
				MARSDKForCocos.getInstance().setPayListener(() => { });
				MARSDKForCocos.getInstance().pay(pay);
				// // 苹果 支付接入
				// /**
				//  * 1. 生成订单
				//  * 2. 提示跳转客服
				//  * 3. 等待玩家返回后 检测充值情况 发放奖励 （开启一个计时器300秒）
				//  */

				// console.log("当前传入：" + sku);
				// let data = {
				// 	channelId: this.weChatData.channelId,
				// 	extension: this.weChatData.extension,
				// 	gameId: this.weChatData.gameId,
				// 	gameVersion: this.weChatData.gameVersion,
				// 	orderMoney: tbl.Price * 100,
				// 	productDesc: tbl.desc,
				// 	productId: tbl.sku,
				// 	productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
				// };

				// let orderArr: MiniGameOrder[] =
				// 	MiniGameManager.s_instance.get("getOrder");
				// console.log("orderArr:", orderArr);

				// let newOrderArr = [];
				// let orderData = null;
				// if (orderArr != null) {
				// 	for (let i = 0; i < orderArr.length; i++) {
				// 		// 遍历删除当前大于2小时的订单
				// 		if (
				// 			orderArr[i].createTime + 300000 >
				// 			GameDataManager.s_instance.getDateNow()
				// 		) {
				// 			newOrderArr.push(orderArr[i]);
				// 			if (orderArr[i].sku === sku) {
				// 				orderData = orderArr[i].data;
				// 			}
				// 		}
				// 	}
				// 	MiniGameManager.s_instance.set("getOrder", newOrderArr);
				// 	console.log("newOrderArr:", newOrderArr);
				// }

				// if (orderData == null) {
				// 	GHttp.request(
				// 		this.cpServerAddress +
				// 		"/api/martian-marsdk-server/mobile/pay/getOrderId",
				// 		data,
				// 		(res) => {
				// 			if (res.msg == "success" && res.status == 200) {
				// 				// 创建订单成功
				// 				// 订单内的信息
				// 				let data = JSON.stringify(res.data);

				// 				// 记录当前订单
				// 				let order: MiniGameOrder[] =
				// 					MiniGameManager.s_instance.get("getOrder");
				// 				order.push(
				// 					new MiniGameOrder(
				// 						sku,
				// 						data,
				// 						GameDataManager.s_instance.getDateNow()
				// 					)
				// 				);
				// 				MiniGameManager.s_instance.set("getOrder", order);

				// 				// 可以询问用户 打开客服弹窗
				// 				this.onClickSercvice(data, tbl.Price);
				// 			}
				// 		},
				// 		{
				// 			requestType: "POST",
				// 			contentType: "application/x-www-form-urlencoded",
				// 			transferJson: false,
				// 			head: this._userData.token,
				// 		}
				// 	);
				// } else {
				// 	this.onClickSercvice(orderData, tbl.Price);
				// }
			}
		}
	}

	onClickSercvice(data: string, Price: number) {
		if (GameDef.isBrowserTest) return;
		let self = this;
		let obj = {
			sessionFrom: data,
			showMessageCard: true,
			sendMessageTitle: `我要的充值${Price}元`,
			sendMessagePath: data,
			sendMessageImg:
				"http://handsomegames.oss-cn-guangzhou.aliyuncs.com/animal_Wechat/serviceShow.png",
			success: () => { },
			fail: () => { },
			complete: () => {
				self.chargeCallBack(Price);
			},
		};
		// 拉起客服
		//@ts-ignore
		wx.openCustomerServiceConversation(obj);
	}

	// -----------------------------------字节录屏--------------------------------------------------------------
	/**当前是否开始录屏 */
	getIsStart() {
		return this.isStart;
	}

	/**获取录屏实例 */
	getRecorder() {
		if (HandsomeMiniGameSDK._platform == PlatformEnum.bytedance) {
			this.recorder = null;
			//@ts-ignore
			this.recorder = tt.getGameRecorderManager();
		}
	}

	/**清除视屏地址 */
	clear() {
		this._recoredPath = "";
		this._clipVideoPath = "";
	}

	/**开始录屏 */
	async recorderStart() {
		if (HandsomeMiniGameSDK._platform == PlatformEnum.bytedance) {
			console.warn("[GRecord]开始录屏");
			let self = this;
			if (!this.recorder) {
				//@ts-ignore
				this.recorder = tt.getGameRecorderManager();
			}
			//开始录屏
			this.recorder.start({ duration: 300 });
			//监听事件
			this.recorder.onStart((res) => {
				console.warn("[GRecord]录屏开始onStart", res);
				self.isStart = true;
				self.startRecorderTime = Date.now();
			});
			this.recorder.onStop((res) => {
				console.warn("[GRecord]录屏结束onStop", res);
				self.isStart = false;
				self._recoredPath = res.videoPath;
				let now = Date.now();
				if (now - self.startRecorderTime < 15000) {
					ToastHelper.showToast("录屏失败：录屏时长低于 15 秒");
					self._recoredPath = null;
					self.startRecorderTime = 0;
					Dispatcher.dispatchEvent(EventName.recordShare);
					return;
				}
				//马上开始剪辑
				// 自动保留玩家前30秒视频，不足30秒则保留对应时间
				self.recorder.clipVideo({
					path: res.videoPath,
					timeRange: [30, 0],
					success(r) {
						console.warn("[GRecord]保存视频成功clipVideo, 视频地址:", r);
						self._clipVideoPath = r.videoPath;
						WindowHelper.s_instance.openWnd("RecordShareWindow", null, [
							"show",
						]);
					},
					fail(r) {
						console.error("[GRecord]保存视频失败clipVideo, 视频地址:", r);
					},
				});
			});
		}
	}

	/**停止录屏 */
	recorderStop() {
		if (
			this.recorder &&
			HandsomeMiniGameSDK._platform == PlatformEnum.bytedance
		) {
			this.recorder.stop();
		}
	}

	/**是否有视屏 */
	hasVideo() {
		return this._clipVideoPath;
	}

	/**视频分享 */
	share(): Promise<string> {
		return new Promise(async (resolve, reject) => {
			if (
				this._clipVideoPath &&
				HandsomeMiniGameSDK._platform == PlatformEnum.bytedance
			) {
				//@ts-ignore
				tt.shareAppMessage({
					channel: "video",
					title: "动物联盟大探索",
					desc: "分享更多精彩瞬间，感谢老板支持！",
					imageUrl: "",
					query: "",
					extra: {
						videoPath: this._clipVideoPath,
						videoTopics: ["游戏", "动物联盟大探索"],
						withVideoId: true,
					},
					success(res) {
						ToastHelper.showToast("分享成功");
						resolve(res.videoId);
					},
					fail(e) {
						ToastHelper.showToast("分享失败");
						console.error("[GRecord]视屏分享失败", e);
					},
				});
			} else {
				ToastHelper.showToast("没有录制视屏的地址");
			}
		});
	}

	// 字节加载网络图片到本地目录内（客服按钮用到）
	downImage(): Promise<string> {
		return new Promise((resolve, reject) => {
			try {
				let self = this;
				//@ts-ignore
				const fileSystemManager = tt.getFileSystemManager(); // 获取全局唯一的文件管理器
				//@ts-ignore
				tt.downloadFile({
					url: "https://cdn.handsome.fun/animal_tt/ContactBtnImage.png",
					success: (res) => {
						if (res.statusCode == 200) {
							try {
								// 拷贝文件, destPath 目录必须以 `ttfile://user` 开头
								fileSystemManager.copyFileSync(
									res.tempFilePath,
									`ttfile://user/ContactBtnImage.png`
								);
								console.log("拷贝成功");
								resolve(`ttfile://user/ContactBtnImage.png`);
							} catch (err) {
								console.log("拷贝失败", err);
							}
						}
					},
					fail: (e) => { },
				});
			} catch (e) {
				reject();
			}
		});
	}

	// 添加桌面
	addDesktop(cb?: Function) {
		//@ts-ignore
		tt.addShortcut({
			success: function (res) {
				console.log("", res);
				//@ts-ignore
				tt.checkShortcut({
					success: function (res) {
						// 给奖励
						if (cb) cb(res.status.exist);
					},
					fail: function (res) {
						ToastHelper.showToast("添加桌面失败，请重新添加");
					},
				});
			},
			fail: function (res) { },
		});
	}
}

interface payParamsProps {
	productId: string; //产品ID
	productName: string; //产品名称
	productDesc: string; //产品描述
	price: number; //价格，单位：元
	coinNum?: number; //当前余额
	serverId?: string; //大区ID
	serverName?: string; //大区名臣
	roleId?: string; //角色ID
	roleName?: string; //角色名称
	roleLevel?: number; //角色等级
	vip?: string; //VIP等级
	extension?: string; //扩展参数
}

export class PayParams {
	constructor(props: payParamsProps) {
		const keys = Object.keys(props);
		keys.map((k) => {
			this[k] = props[k];
		});
	}

	toJSonString(): string {
		return JSON.stringify(this);
	}
}

export class MiniGameOrder {
	public sku: string = "";
	public data: any = "";
	public createTime: number = null;
	constructor(sku, data, createTime) {
		this.sku = sku;
		this.data = data;
		this.createTime = createTime;
	}
}
