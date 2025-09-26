import GameDef from "../Config/GameDef";
import PlatformConfig from "../Config/PlatformConfig";
import NetworkManager from "../DataManager/NetworkManager";
import BaiLiMiniGameSDK from "./BaiLiMiniGameSDK";
import SnkMiniGameSDK from "./SnkMiniGameSDK";
import WanXinMiniGameSDK from "./WanXinMiniGameSDK";
import YiMeiMiniGameSDK from "./YiMeiMiniGameSDK";
import YouYiMiniGameSDK from "./YouYiMiniGameSDK";

export enum PlatformEnum {
	weChat = 1,
	bytedance = 2,
	qq = 3,
}

export enum SystemEnum {
	Android = 1,
	IOS = 2,
}

export class HandsomeMiniGameSDK {
	// 渠道SDK WanXinMiniGameSDK||YiMeiMiniGameSDK||YouYiMiniGameSDK|
	public channelSDK = null;
	// 平台
	public _platform: PlatformEnum = null;
	// 系统
	public _system: SystemEnum = null;

	public isShowPay: boolean = true;

	// uid
	public qkUid = "";
	public qkChannel = "";
	public qkuserName = "";

	/**
	 * 初始化SDK
	 */
	init() {
		if (cc.sys.platform !== cc.sys.WECHAT_GAME && cc.sys.platform !== cc.sys.BYTEDANCE_GAME) return
		if (!this._platform) {
			if (
				cc.sys.platform === cc.sys.WECHAT_GAME &&
				cc.sys.os == cc.sys.OS_ANDROID
			) {
				this._platform = PlatformEnum.weChat;
				this._system = SystemEnum.Android;
			} else if (
				cc.sys.platform === cc.sys.WECHAT_GAME &&
				cc.sys.os == cc.sys.OS_IOS
			) {
				this._platform = PlatformEnum.weChat;
				this._system = SystemEnum.IOS;
			} else if (
				cc.sys.platform === cc.sys.BYTEDANCE_GAME &&
				cc.sys.os == cc.sys.OS_ANDROID
			) {
				this._platform = PlatformEnum.bytedance;
				this._system = SystemEnum.Android;
			} else if (
				cc.sys.platform === cc.sys.BYTEDANCE_GAME &&
				cc.sys.os == cc.sys.OS_IOS
			) {
				this._platform = PlatformEnum.bytedance;
				this._system = SystemEnum.IOS;
			} else if (cc.sys.platform === cc.sys.WECHAT_GAME) {
				this._platform = PlatformEnum.weChat;
				this._system = SystemEnum.Android;
			} else {
				this._platform = null;
				this._system = null;
			}
			console.log("system", this._system);
			console.log("platform", this._system);
		}

		if (this.isShowPay) this.isPay(); // 拖到前面 主要作用里面都是基于机子

		switch (PlatformConfig.minichannel) {
			case "YiMei":
				this.channelSDK = YiMeiMiniGameSDK.s_instance;
				break;
			case "YouYi":
				this.channelSDK = YouYiMiniGameSDK.s_instance;
				break;
			case "WanXin":
				this.channelSDK = WanXinMiniGameSDK.s_instance;
				break;
			case "Snk":
				this.channelSDK = SnkMiniGameSDK.s_instance;
			case "BaiLi":
				this.channelSDK = BaiLiMiniGameSDK.s_instance;
				this._platform = PlatformEnum.qq;
		}

		this.channelSDK.init();
	}

	/**
	 * 是否开启支付
	 */
	isPay() {
		if (
			cc.sys.platform === cc.sys.WECHAT_GAME ||
			cc.sys.platform === cc.sys.BYTEDANCE_GAME
		) {
			GHttp.request(
				NetworkManager.addressServer + "getMiniGameIsPay",
				{
					os: cc.sys.os,
					platfrom: cc.sys.platform,
					miniVersion: PlatformConfig.miniVersion,
					channel: PlatformConfig.minichannel,
				},
				(res) => {
					if (res.data.errCode === "0" && res.data.state == "1") {
						// 开启
						console.log("开启支付");
						this.isShowPay = true;
					} else {
						// 不开启
						console.log("不开启支付");
						this.isShowPay = false;
					}
					// 是否屏蔽log
					if (res.data.isDebugLog != "1") console.log = cc.log = () => { };
					if (!isNaN(Number(res.data.miniGameCfg))) {
						GameDef.SystemInclude.MiniGameCfg = Number(res.data.miniGameCfg)
					}
					console.log('微信小游戏配置', res.data)
				},
				{ requestType: "POST" }
			);
		} else {
			this.isShowPay = true;
		}
	}

	/**
	 * 登录
	 * @param succ 登录成功回调
	 * @param fail 登录失败回调
	 */
	login(succ: Function = null, fail: Function = null) {
		this.channelSDK.login(succ, fail);
	}

	/**
	 * 播放视频
	 * @param success  登录成功回调
	 * @param fail  登录失败回调
	 */
	showRewardVedio(
		goodsId: string,
		goodsName: string,
		success: Function = null,
		fail: Function = null
	) {
		this.channelSDK.showRewardVedio(goodsId, goodsName, success, fail);
	}

	/**
	 * 支付接口
	 * @param sku 支付sku
	 */
	charge(sku: string) {
		console.log("HandsomeMiniGameSDK:支付接口");
		this.channelSDK.charge(sku);
	}

	/**
	 * 信息过滤
	 * @param str 信息
	 * @param SuccessFunc 成功
	 * @param failFunc 失败
	 */
	MsgSecCheck(str: string, SuccessFunc: Function, failFunc: Function) {
		this.channelSDK.MsgSecCheck(str, SuccessFunc, failFunc);
	}

	/**
	 * 复制
	 * @param str 复制内容
	 */
	Clipboard(str: String) {
		if (cc.sys.platform === cc.sys.WECHAT_GAME) {
			let _t = null;
			if (PlatformConfig.minichannel == "BaiLi") {
				//@ts-ignore
				_t = qq;
			} else {
				//@ts-ignore
				_t = wx;
			}
			_t.setClipboardData({
				data: str, //传入复制的内容
				success: function () {
					//@ts-ignore
					wx.showToast({
						title: "复制成功",
					});
				},
			});
		}
	}
}

/**暴露全局提示 */
declare global {
	/**http通信模块 */
	const HandsomeMiniGameSDK: HandsomeMiniGameSDK;
}
window["HandsomeMiniGameSDK"] = new HandsomeMiniGameSDK();
