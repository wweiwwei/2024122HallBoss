import GameDataManager from "../DataManager/GameDataManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import ArrayTool from "../Utils/ArrayTool";
import Global from "../Utils/Global";
import { SystemEnum } from "./HandsomeMiniGameSDK";

export default class WanXinMiniGameSDK {
	private static _instance: WanXinMiniGameSDK = null;

	public static get s_instance(): WanXinMiniGameSDK {
		if (!WanXinMiniGameSDK._instance) {
			WanXinMiniGameSDK._instance = new WanXinMiniGameSDK();
		}
		return WanXinMiniGameSDK._instance;
	}

	private imgUrl: string = "";
	private shareString: string = "";

	private mySeverUrl = "https://helloboss.handsome.fun/";

	private isLogin: boolean = false;
	private PayCallback: any = null;
	// 视频组件
	private adRewardVideo: any;
	// 视频播放成功且观看完毕回调方法
	private adRewardVideoSuccessFunc: Function = null;
	// 视频播放失败或未观看完回调方法
	private adRewardVideoFailFunc: Function = null;
	init() { }

	// 登录
	login(succ: Function = null, fail: Function = null) {
		//@ts-ignore
		wx.wxsdk.login(
			(res) => {
				//登录成功
				let data = {
					session_id: res.session_id,
					user_id: res.user_id,
					ext_info: res.ext_info,
					channel: res.channel,
					j_game_id: res.j_game_id,
					open_id: res.open_id,
					time: Math.ceil(Date.now() / 1000),
				};

				GHttp.request(this.mySeverUrl + "getUserData", data, (successData) => {
					let _data = JSON.parse(successData.data);
					if (
						_data["ret"] == 1 &&
						_data["content"] &&
						_data["content"]["user_id"] == data.user_id
					) {
						console.log("这里才是登录成功");
						HandsomeMiniGameSDK.qkChannel = "wanXin_wechat";
						HandsomeMiniGameSDK.qkUid = data.user_id;
						HandsomeMiniGameSDK.qkuserName = (HandsomeMiniGameSDK._system == SystemEnum.Android ? "Android" : "ios");
						if (!this.isLogin) {
							this.isLogin = true;
							// 分享
							this.shareFunction();
						}
						// 初始化视频组件
						this.initRewardVideo();
						if (succ) succ();
					} else {
						console.log("登录失败", successData);
						if (fail) fail();
					}
				});
			},
			(res) => {
				//登录失败
				console.log(res);
			}
		);
	}
	/**
	 * 角色上报
	 * @param type
	 * 1--进入创角页面时调用
	 * 2--创角成功时调用
	 * 3--进入服务器时调用
	 * 4--角色升级时调用
	 */
	RoleInfo(type: number) {
		var roleInfo = {
			//角色信息
			roleId: GameDataManager.s_instance.getUserId(), // 角色 ID
			roleName: Global.s_instance.avatar.playerName, // 角色名
			roleLevel: PlayerManager.s_instance.getLevel(), // 角色等级
			serverId: 1,
			serverName: MultilingualAllCode.Global.area_servername.name1,
			balance: PlayerManager.s_instance.getDiamond(), // 剩余砖石
			partyName: "无帮派",
		};

		switch (type) {
			case 1:
				//@ts-ignore
				wx.wxsdk.StartCreate(roleInfo); //进入创角页面时调用
				break;
			case 2:
				//@ts-ignore
				wx.wxsdk.CreateRole(roleInfo); // 创角成功时调用
				break;
			case 3:
				//@ts-ignore
				wx.wxsdk.EnterServer(roleInfo); //进入服务器时调用
				break;
			case 4:
				//@ts-ignore
				wx.wxsdk.RoleUpgrade(roleInfo); //角色升级时调用
				break;
		}
	}

	/**
	 * 支付
	 * @param sku 支付sku
	 */
	charge(sku: string) {
		var tbl = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => tbl.sku === sku)[0];

		var orderInfo = {
			userId: HandsomeMiniGameSDK.qkUid,
			orderId:
				GameDataManager.s_instance.getUserId() +
				"_" +
				GameDataManager.s_instance.getDateNow(),
			zfAmount: tbl.Price.toString(),
			productCount: 100,
			productId: tbl.sku,
			productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
			rate: 10,
			zfDesc: tbl.desc,
			notifyUrl: this.mySeverUrl + "PhPay",
			roleId: GameDataManager.s_instance.getUserId(),
			serverName: MultilingualAllCode.Global.area_servername.name1,
			serverId: 1,
			roleName: Global.s_instance.avatar.playerName,
		};
		console.log("WanXinSdk:", orderInfo);

		//@ts-ignore
		wx.wxsdk.showOrder(
			orderInfo,
			(res) => {
				//支付成功
				console.log(res);
				this.chargeCallBack();
			},
			(res) => {
				//支付失败
				console.log(res);
			},
			() => {
				console.log("非法 token或登录已过期");
				this.login();
			}
		);

		this.chargeCallBack();
	}

	// 支付成功方法
	chargeCallBack() {
		let count = 0;
		clearInterval(this.PayCallback);
		this.PayCallback = null;
		this.PayCallback = setInterval(() => {
			count++;
			// 询问SDK
			SDKManager.s_instance.TopUpState().then((isTrue) => {
				if (isTrue) {
					this.PayCallback = null;
					console.log("领取成功");
					clearInterval(this.PayCallback);
				} else {
					console.log("0");
				}
			});
			if (count == 300) {
				this.PayCallback = null;
				clearInterval(this.PayCallback);
				return;
			}
		}, 1000);
	}

	/**
	 * 信息过滤
	 * @param str 需要过滤的信息
	 * @param SuccessFunc 成功回调 如果成功回返回该str
	 * @param failFunc 失败回调
	 */
	MsgSecCheck(str: string, SuccessFunc: Function, failFunc: Function) {
		//@ts-ignore
		wx.wxsdk.checkMsg(str, (res) => {
			if (res == 1) {
				if (SuccessFunc) SuccessFunc(str);
			} else {
				if (failFunc) failFunc();
			}
		});
	}

	/**
	 * 线下游戏引导接口
	 */
	TransferPush() {
		//@ts-ignore
		wx.wxsdk.transferPush();
	}

	/**
	 * 调起客服小程序接口
	 */
	RedirectCustomer() {
		//@ts-ignore
		wx.wxsdk.redirectCustomer();
	}

	/**
	 * 分享获取Data（2个随机1个）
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
	 * 分享接口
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

	/**
		* 播放视频
		* @param success  登录成功回调
		* @param fail  登录失败回调
		*/
	showRewardVedio(
		goodsId: string = null,
		goodsName: string = null,
		success: Function = null,
		fail: Function = null
	) {
		//@ts-ignore
		let port: any = wx;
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
	 * 初始化视频广告
	 */
	initRewardVideo() {
		if (!this.adRewardVideo) {
			//@ts-ignore
			this.adRewardVideo = wx.createRewardedVideoAd({
				adUnitId: "adunit-773136a85a0aa820",
			});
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
	 * 客服
	 */
	redirectCustomer() {
		//@ts-ignore
		wx.wxsdk.redirectCustomer()
	}
}
