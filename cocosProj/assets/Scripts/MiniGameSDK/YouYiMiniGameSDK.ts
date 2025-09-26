import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import PropertyManager from "../DataManager/PropertyManager";
import SDKManager from "../DataManager/SDKManager";
import Global from "../Utils/Global";

const sdkCfg = {
	game_id: 1145, //安卓游戏id 由游逸提供
	vest_id: 9803, //安卓分包id 由游逸提供
	app_key: "4eec2ea5e1c36c996bd6e671a2e7f898", //安卓客户端key
	ios_game_id: 1146, //ios游戏id由游逸提供
	ios_vest_id: 9805, //ios分包id 由游逸提供
	ios_app_key: "3d99eef04d084396ec60d104b30f5a39", //ios客户端key
	gv: "1.0.0",
};

export default class YouYiMiniGameSDK {
	private static _instance: YouYiMiniGameSDK = null;

	private YouYi_sdk: any = null;
	public isInitYouYiSDK: boolean = false;

	public static get s_instance(): YouYiMiniGameSDK {
		if (!YouYiMiniGameSDK._instance) {
			YouYiMiniGameSDK._instance = new YouYiMiniGameSDK();
		}
		return YouYiMiniGameSDK._instance;
	}

	constructor() {
		//@ts-ignore
		this.YouYi_sdk = require("youyi_sdk"); // 引入js SDK

		if (!this.isInitYouYiSDK) {
			this.YouYi_sdk.sdkInit(sdkCfg, (res) => {
				if (res) {
					this.isInitYouYiSDK = true;
					console.log("Sdk init end");
				}
			});
		}
	}

	init() { }

	login(success: Function, fail: Function) {
		console.log("YouYiLogin start");
		setTimeout(() => {
			console.log("YouYiLogin start2");
			if (!this.isInitYouYiSDK) {
				this.login(success, fail);
				return;
			}
			this.YouYi_sdk.sdkLogin((sdkUserInfo) => {
				console.log("token:", sdkUserInfo["oauth_token"]);
				console.log("channel:", SDKManager.s_instance.channel);
				NetworkManager.post(
					"YouYiLogin",
					{
						oauth_token: sdkUserInfo["oauth_token"],
						game_id: Number(this.get_sdkCfg("game_id")),
					},
					(res) => {
						console.log(res);
						if (res.code == 0) {
							HandsomeMiniGameSDK.qkChannel = "yWeChat";
							HandsomeMiniGameSDK.qkUid = res.data.cp_uid; // mSDK的唯一的uid
							HandsomeMiniGameSDK.qkuserName = "YouYiSDK"; // openId
							if (success) success();
						} else {
							if (fail) fail();
						}
					}
				);
			});
		}, 1500);
	}

	/**
	 * 创建角色
	 */
	LoginRoleLog() {
		var roleData = {
			role_id: GameDataManager.s_instance.getUserId(), // 角色 ID
			role_name: Global.s_instance.avatar.playerName, // 角色名
			server_id: 1, // 区服 ID
			server_name: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 角色等级
		};
		this.YouYi_sdk.sdkLoginRoleLog(roleData);
	}

	// 等级上报
	LevelLog() {
		var roleData = {
			role_id: GameDataManager.s_instance.getUserId(), // 角色 ID
			role_name: Global.s_instance.avatar.playerName, // 角色名
			server_id: 1, // 区服 ID
			server_name: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 角色等级
		};
		this.YouYi_sdk.sdkLevelLog(roleData);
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
		var orderJson = {
			cp_order_id:
				GameDataManager.s_instance.getUserId() +
				"_" +
				GameDataManager.s_instance.getDateNow(), // 订单号
			goods_id: goodsId, // 商品 ID
			goods_name: goodsName, // 商品名称
			role_id: GameDataManager.s_instance.getUserId(), // 角色 ID
			role_name: Global.s_instance.avatar.playerName, // 角色名
			server_id: 1, // 区服 ID
			server_name: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 角色等级
			extend_params: SDKManager.s_instance.getChannel().channel, // 透传字段（可填空字符串
		};
		//@ts-ignore
		this.YouYi_sdk.showRewardedVideoAd(orderJson, (res) => {
			console.log("支付返回===========================>", res);
		});
		YouYiAndroidSDK.showRewardVideoAdCallBack();
	}

	/**
	 * 支付接口
	 * @param sku 支付sku
	 */
	charge(sku: string) {
		var tbl = PlayerManager.s_instance
			.getDiamondChargeTbl()
			.filter((tbl) => tbl.sku === sku)[0];

		var orderJson = {
			cp_order_id:
				GameDataManager.s_instance.getUserId() +
				"_" +
				GameDataManager.s_instance.getDateNow(), // 订单号
			amount: tbl.Price.toString(), // 金额
			goods_id: tbl.sku, // 商品 ID
			goods_name: LanguageTool.setLabelString(tbl.name, "zh_CN"), // 商品名称
			role_id: GameDataManager.s_instance.getUserId(), // 角色 ID
			role_name: Global.s_instance.avatar.playerName, // 角色名
			server_id: 1, // 区服 ID
			server_name: MultilingualAllCode.Global.area_servername.name1, // 区服名
			level: PlayerManager.s_instance.getLevel(), // 角色等级
			extend_params: SDKManager.s_instance.getChannel().channel, // 透传字段（可填空字符串
		};

		console.log("支付参数", orderJson);
		this.YouYi_sdk.sdkPay(orderJson, (res) => {
			console.log("支付返回===========================>", res);
		});
		YouYiAndroidSDK.PayCallBack();
	}

	/**
	 * 信息过滤
	 * @param str
	 * @param SuccessFunc
	 * @param failFunc
	 */
	MsgSecCheck(str: string, SuccessFunc: Function, failFunc: Function) {
		this.YouYi_sdk.msgSecCheck(
			str,
			() => {
				if (SuccessFunc) SuccessFunc(str);
			},
			() => {
				if (failFunc) failFunc();
			}
		);
	}

	get_sdkCfg(type: "game_id" | "vest_id" | "app_key" | "gv") {
		var _type = type.toString();
		if (cc.sys.os == cc.sys.OS_IOS) _type = "ios_" + type;
		return sdkCfg[_type];
	}
}
