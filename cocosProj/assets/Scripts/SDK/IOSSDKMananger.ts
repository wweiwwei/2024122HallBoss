import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import Global from "../Utils/Global";

export class IOSSDKMananger {
	public init(): void {
		// 将监听原生事件接口绑定到全局window上
		//这里的onFunc 就是咱们在OC里面回调的那个。
		this.callStaticMethod("removeSplashImageView");
	}

	public callStaticMethod(funcName: string, param: string = "") {
		if (cc.sys.isNative) {
			if (cc.sys.os == cc.sys.OS_IOS) {
				jsb.reflection.callStaticMethod(
					"CocosFunc",
					"jsToOcFunc:param:",
					funcName,
					param
				);
			}
		}
	}

	/** 监听原生事件接口 */
	//这里的msg 可以是任意参数，如果参数类型复杂可以传入json数据哦
	public static onFunc(msg: any): void {
		//然后我们就可以在这里面 更具oc的回调在处理游戏脚本里的任意方法拉~
		let str = JSON.stringify(msg);
		console.log("苹果回调:", str);
		switch (msg["status"]) {
			case "LoginCallback":
				console.log("登陆回调:", msg["cocosParams"]);
				if (msg["cocosParams"]) {
					if (LoadingScene) {
						SDKManager.s_instance.qkChannel = "mIos";
						SDKManager.s_instance.qkUid = msg["cocosParams"];
						SDKManager.s_instance.qkuserName = "marSDK";
						GSDK.loginCallBack();
						// SDKManager.s_instance.LoginInform(
						// 	"mIos",
						// 	msg["cocosParams"],
						// 	"marSDK"
						// );
					}
				}
				break;
			case "RewardVedioSuccessCallback":
				console.log("视频成功回调");
				GSDK.RewardVedioSuccessCallback();
				break;
			case "RewardVedioFailCallback":
				console.log("视频失败回调");
				GSDK.RewardVedioFailCallback();
				break;
			case "LogoutNotifier":
				console.log("因为未成年所以退出游戏");
				SDKManager.s_instance.LogoutNotifier();
				break;
			case "LogoutTips":
				console.log("退出登录");
				SDKManager.s_instance.LogoutNotifier();
			default:
				break;
		}
	}

	// 登录原生端调用
	Login() {
		if (this.isYouYiIos) {
			this.YouYiLogin();
			return;
		}
		this.callStaticMethod("Login", `${Date.now()}`);
	}

	// 拉起支付
	// userId orderId  productId productName productDesc price
	Charge(sku) {
		var tbl = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => tbl.sku === sku)[0];
		let data = {
			userId: `${GameDataManager.s_instance.getUserId()}`,
			orderId: `${Date.now()}${GameDataManager.s_instance.getUserId()}`,
			price: tbl.Price,
			productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
			productDesc: tbl.desc,
			productId: tbl.marIOS,
			extension: tbl.sku,
		};

		if (this.isYouYiIos) {
			this.YouYiCharge(
				tbl.Price.toString(),
				tbl.sku,
				LanguageTool.setLabelString(tbl.name, "zh_CN"),
				tbl.youYiExtendParams
			);
			return;
		}
		this.callStaticMethod("Payment", JSON.stringify(data));

		let count = 0;
		let id = setInterval(() => {
			count++;
			SDKManager.s_instance.TopUpState().then((isTrue) => {
				if (isTrue) {
					console.log("1");
					this.callStaticMethod("ItemDeliverdSuccess", "道具已经发放");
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

	// 展示视频
	showVideo() {
		this.callStaticMethod("ShowVdieo", `${Date.now()}`);
	}

	// 埋点
	onEvent(key: String, value: any) {
		if (this.isYouYiIos) return;
		let data = {
			key: key,
			value: value,
		};
		this.callStaticMethod("onEvent", JSON.stringify(data));
	}

	Clipboard(str: string) {
		let _t = "Clipboard";
		if (this.isYouYiIos) {
			_t = "youYiClipboard";
		}
		let data = {
			str: str,
		};
		this.callStaticMethod(_t, JSON.stringify(data));
	}

	/** --------------------------------------------YouYi SDK------------------------------------------------------- */
	public isYouYiIos: boolean = false;

	/** 监听原生事件接口 */
	//这里的msg 可以是任意参数，如果参数类型复杂可以传入json数据哦
	public onYouYiFunc(msg: any): void {
		console.log("onYouYiFunc msg:", msg);
		//然后我们就可以在这里面 更具oc的回调在处理游戏脚本里的任意方法拉~
		let str = JSON.stringify(msg);
		console.log("onYouYiFunc:", str, msg["funName"]);
		switch (msg["funName"]) {
			case "YouYiLoginCallBack":
				console.log("token:", str["token"]);
				console.log("Game_id:", msg["Game_id"]);
				this.YouYiLoginCallBack(msg["token"], msg["Game_id"]);
				break;
			case "YouYiLogoutCallBack":
				console.log("退出登录");
				SDKManager.s_instance.LogoutNotifier();
				break;
			default:
				break;
		}
	}

	/**
	 * 游逸登录
	 */
	YouYiLogin() {
		this.callStaticMethod("YouYiLogin");
	}

	/**
	 * 游逸支付
	 */
	YouYiCharge(
		amount: string,
		goodsId: string,
		goodsName: string,
		extendParams: string
	) {
		let data = {
			cpOrderId:
				GameDataManager.s_instance.getUserId() +
				"_" +
				GameDataManager.s_instance.getDateNow(), // 订单号
			amount: amount, // 金额
			goodsId: extendParams, // 商品 ID
			goodsName: goodsName, // 商品名称
			roleId: GameDataManager.s_instance.getUserId(), // 角色 ID
			roleName: Global.s_instance.avatar.playerName, // 角色名
			serverId: 1, // 区服 ID
			serverName: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 角色等级
			extendParams: goodsId, // 透传字段（可填空字符串
		};
		let str = JSON.stringify(data);
		this.callStaticMethod("YouYiCharge", str);
		YouYiAndroidSDK.PayCallBack();
	}

	/**
	 * 游逸视频
	 */
	YouYiShowVideo(goodsId: string, goodsName: string) {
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
		this.callStaticMethod("YouYiShowVideo", str);
		YouYiAndroidSDK.showRewardVideoAdCallBack();
	}

	/**
	 * 游逸创建角色 进入角色 升级
	 */
	YouYiCreating_enter_Level_Role(
		type: "creatingRole" | "LoginRole" | "LevelLog"
	) {
		let data = {
			roleId: GameDataManager.s_instance.getUserId(), // 角色 ID
			roleName: Global.s_instance.avatar.playerName, // 角色名
			serverId: 1, // 区服 ID
			serverName: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 角色等级
			extendParams: "", // 透传字段（可填空字符串
		};
		this.callStaticMethod(type, JSON.stringify(data));
		if (type == "creatingRole") {
			this.callStaticMethod("LoginRole", JSON.stringify(data));
		}
	}

	// 登录回调
	YouYiLoginCallBack(s: string, gameId: string) {
		console.log("s", s);
		console.log("gameId：", gameId);
		NetworkManager.post(
			"YouYiLogin",
			{ oauth_token: s, game_id: gameId },
			(res) => {
				console.log(res);
				if (res.code == 0) {
					let cp_uid = res.data.cp_uid;
					SDKManager.s_instance.LoginInform("yIos", cp_uid, "YouYiSDK");
				}
			}
		);
	}
}

// (window as any).onFunc = IOSSDKMananger.onFunc;
// /**暴露全局提示 */
// declare global {
// 	/**http通信模块 */
// 	const IOSSDKMananger: IOSSDKMananger;
// }
// window["IOSSDKMananger"] = new IOSSDKMananger();
