import GameDef from "../../Scripts/Config/GameDef";
import GameDataManager from "../../Scripts/DataManager/GameDataManager";
import GameSimpleDataCacheManager from "../../Scripts/DataManager/GameSimpleDataCacheManager";
import NetworkManager, { MailRewardData } from "../../Scripts/DataManager/NetworkManager";
import GameActivityHelper from "../../Scripts/DataManager/Pack/GameActivityHelper";
import SDKManager, { PLATFORM } from "../../Scripts/DataManager/SDKManager";
import { CLICKLOCK, Debounce } from "../../Scripts/Framework/Decorator";
import BaseWindow from "../../Scripts/Framework/UI/BaseWindow";
import ToastHelper from "../../Scripts/Helper/ToastHelper";
import WindowHelper from "../../Scripts/Helper/WindowHelper";
import Global from "../../Scripts/Utils/Global";
import MarSDK, { AndroidSdkShared } from "../SdkWrapper/MarSDK";

const { ccclass, menu, property } = cc._decorator;
@ccclass
@menu("Window/OptionWindow")
export default class OptionSWindow extends BaseWindow {
	@property(cc.Node) musicCloseNode: cc.Node = null;
	@property(cc.Node) effectCloseNode: cc.Node = null;
	@property(cc.Label) idLbl: cc.Label = null;
	@property(cc.Label) socialLabel: cc.Label = null;
	@property(cc.EditBox) editBox: cc.EditBox = null;
	@property(cc.Node) waitingNode: cc.Node = null;
	@property(cc.Node) settingNode: cc.Node = null;
	@property(cc.Node) TitleNode: cc.Node = null;
	@property(cc.Node) privacyNode: cc.Node = null;
	@property(cc.Node) cobyNode: cc.Node = null;
	@property([cc.Node]) optionNodes: cc.Node[] = [];
	@property([cc.Node]) iconNodes: cc.Node[] = [];
	@property([cc.Node]) bindNodes: cc.Node[] = [];
	@property(cc.Node) setLangNodes: cc.Node = null;
	@property(cc.Node) logoutNode: cc.Node = null;

	private titleClickTime = 0;
	private func: Function
	private canClick = true;
	onShown(args?: any[]) {
		if (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid)) {
			this.socialLabel.string = GameDef.facebookNum;
		}
		let _loadingData = JSON.parse(
			SDKManager.s_instance.getChannel().loadingData
		);
		// 是否开启了CDK
		this.editBox.node.active = _loadingData["openCdk"];
		// 是否开启隐私协议
		this.privacyNode.active = _loadingData["openPrivacy"];
		if (_loadingData["showType"] == "qq") {
			this.socialLabel.string = SDKManager.s_instance.getChannel().qqNum;
		} else if (_loadingData["showType"] == "email") {
			this.socialLabel.string = SDKManager.s_instance.getChannel().email;
		}

		// 是否开启群号等信息
		this.socialLabel.node.active = _loadingData["openSoclial"];
		this.iconNodes.forEach(nd => nd.active = (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid)))
		this.cobyNode.active = this.socialLabel.node.active;

		let userId = GameDataManager.s_instance.getUserId().toString();
		let len = 8 - userId.length;
		let str = "";
		for (let i = 0; i < len; ++i) str += "0";
		str += userId;
		this.idLbl.string = str;
		this.musicCloseNode.active = !GameDataManager.s_instance.getMusicSwitch();
		this.effectCloseNode.active = !GameDataManager.s_instance.getEffectSwitch();
		if (GameDef.Debug.GM || GameDef.isBrowserTest) {
			this.TitleNode.on(cc.Node.EventType.TOUCH_END, () => {
				this.titleClickTime += 1;
				if (this.titleClickTime >= 3) {
					WindowHelper.s_instance.openWnd("GM");
				}
			});
		}

		// 语言切换 限定
		this.setLangNodes.active = GameDef.isBrowserTest || GameDef.SystemInclude.serverCode == "loongcheer" || GameDef.SystemInclude.serverCode == "test";

		this.refreshOption();
		this.onUpdateBindNodes();

		if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
			this.canClick = false;
			this.func = (obj: { value: string }) => { this.editBox.string = obj.value }
			//@ts-ignore
			tt.onKeyboardComplete(this.func)
		}
		// 目前只有mars渠道需要退出按钮
		this.logoutNode.active = GSDK instanceof MarSDK;
	}

	releaseOnDestroy(): void {
		if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
			//@ts-ignore
			tt.offKeyboardComplete(this.func)
		}
	}

	onHide() { }

	onMusciClicked() {
		this.musicCloseNode.active = !this.musicCloseNode.active;
		GameDataManager.s_instance.setMusicSwitch(!this.musicCloseNode.active);
	}

	onEffectClicked() {
		this.effectCloseNode.active = !this.effectCloseNode.active;
		GameDataManager.s_instance.setEffectSwitch(!this.effectCloseNode.active);
	}

	@CLICKLOCK(3)
	onGetCdKeyReward() {
		// if (!this.canClick) return
		// if (SDKManager.s_instance._platform === PLATFORM.BYTEDANCE_GAME) {
		// 	this.canClick = false
		// }
		const Key = this.editBox.string;
		this.waitingNode.active = true;
		if (Key.length > 0) {
			NetworkManager.request("game/obtainCdKeyReward", { key: Key })
				.then((res) => {
					this.waitingNode.active = false;
					this.obtainReward(res.reward);
					GameActivityHelper.s_instance.refreshInfo();
				})
				.catch((e) => (this.waitingNode.active = false));
		} else {
			ToastHelper.showTip(MultilingualAllCode.GameDef.ToastTips_Network_2);
			this.waitingNode.active = false;
		}
	}

	private getRewardList(data: MailRewardData) {
		const rewardData: { id: number; count: number }[] = [];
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

	private obtainReward(data: MailRewardData) {
		WindowHelper.s_instance.openWnd("Congratulation", null, [
			{ reward: this.getRewardList(data) },
		]);
	}

	private optionKeys = [
		"EmployeeOnScene",
		"battleCurtain",
		"fastMine",
		"highFrameRate",
	] as const;

	refreshOption() {
		const data = Global.s_instance.getSetting();
		this.optionNodes.forEach((node, i) => {
			node.active = data[this.optionKeys[i]];
		});
	}

	onOptionChange(e, data) {
		const key = this.optionKeys[Number(data)];
		Global.s_instance.changeSetting(key);
		this.refreshOption();
	}

	onCopyClick() {
		if (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid)) {
			SDKManager.s_instance.setClipData(GameDef.facebook);
		} else {
			let _loadingData = JSON.parse(
				SDKManager.s_instance.getChannel().loadingData
			);
			if (_loadingData["showType"] == "qq") {
				SDKManager.s_instance.setClipData(
					SDKManager.s_instance.getChannel().qq
				);
			} else if (_loadingData["showType"] == "email") {
				SDKManager.s_instance.setClipData(
					SDKManager.s_instance.getChannel().emailNum
				);
			}
		}
	}

	openUrl(url: string = null) {
		if (!url)
			url =
				"https://marsdkserver-1300810349.file.myqcloud.com/game-ysxy/ymyszc.html";
		cc.sys.openURL(url);
	}

	openUrlHandle() {
		console.log("OpenURl");
		let url = null;
		let _loadingData = JSON.parse(
			SDKManager.s_instance.getChannel().loadingData
		);
		if (_loadingData["PrivacyUrl"].length > 0) {
			url = _loadingData["PrivacyUrl"];
		}
		this.openUrl(url);
	}

	setLang(e, c) {
		cc.sys.localStorage.setItem("Lang", JSON.stringify(c));
		LanguageTool.setLanguage(c);
	}
	@Debounce(500)
	onFBClick() {
		LoongcherrSDK.openUrl("https://www.facebook.com/Animal-Inc-103382832628438")
	}
	@Debounce(500)
	onDiscordClick() {
		LoongcherrSDK.openUrl("https://discord.gg/Qa6sU3a6tp")
	}
	onUpdateBindNodes() {
		if (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid)) {
			this.bindNodes[0].parent.active = true;
			let bind = GameSimpleDataCacheManager.s_instance.getStorageValue('OVERSEA_Bind')
			if (bind == 'facebook') {
				this.bindNodes[0].active = false
				this.bindNodes[1].active = true
				this.bindNodes[2].active = false
				this.bindNodes[3].active = true
			} else if (bind == 'google') {
				this.bindNodes[0].active = false
				this.bindNodes[1].active = false
				this.bindNodes[2].active = true
				this.bindNodes[3].active = true
			} else {
				this.bindNodes[0].active = true
				this.bindNodes[1].active = true
				this.bindNodes[2].active = true
				this.bindNodes[3].active = false
			}
		} else {
			this.bindNodes[0].parent.active = false;
		}
	}
	onLogout() {
		WindowHelper.s_instance.openWnd("CommonConfirm", null, ["注销后游戏将会重启，是否退出？", () => {
			(GSDK as MarSDK).logout();
		}])
	}
	onBind(event: any, data: string): void {
		if (SDKManager.s_instance.isPlatform(PLATFORM.OVERSEA_Andorid) && !cc.sys.localStorage.getItem("LoongcherrSDK")) {
			if (data === 'facebook') {
				LoongcherrSDK.binding('facebook', () => {
					GameSimpleDataCacheManager.s_instance.setStorageValue('OVERSEA_Bind', 'facebook')
					this.onUpdateBindNodes()
				}, (code: string) => {

					if (code == "2") {
						WindowHelper.s_instance.openWnd("LoginLoongcheerWindow", null, [() => {
							console.log("LoginLoongcheerWindow进来了");
							// 登录成功后存起当前登录模式
							cc.sys.localStorage.setItem("LoongcherrSDK", "facebookLogin");
							//退出登錄 匿名账号就没有
							LoongcherrSDK.fishLogin();
							// 该账号绑定 询问是否需要登录
							LoongcherrSDK.Login("facebookLogin", () => {
								console.log("登录成功");
								// 保存当前绑定状态
								GameSimpleDataCacheManager.s_instance.setStorageValue('OVERSEA_Bind', 'facebook');
								GameSimpleDataCacheManager.s_instance.saveData();

								// 手动注销游戏 需要玩家重新打开游戏
								SDKManager.s_instance.LogoutNotifier();
							});
						}])

					}
				})
			} else if (data === 'google') {
				LoongcherrSDK.binding('google', () => {
					GameSimpleDataCacheManager.s_instance.setStorageValue('OVERSEA_Bind', 'google')
					this.onUpdateBindNodes()
				}, (code: string) => {
					if (code == "2") {
						WindowHelper.s_instance.openWnd("LoginLoongcheerWindow", null, [() => {
							cc.sys.localStorage.setItem("LoongcherrSDK", "googleLogin");
							console.log("LoginLoongcheerWindow进来了");
							LoongcherrSDK.fishLogin(); //退出登錄
							LoongcherrSDK.Login("googleLogin", () => {
								GameSimpleDataCacheManager.s_instance.setStorageValue('OVERSEA_Bind', 'facebook');
								GameSimpleDataCacheManager.s_instance.saveData();
								console.log("登录成功");

								SDKManager.s_instance.LogoutNotifier();
							});
						}])
					}
				})
			}
		}
	}
}

const cdkeyTipMap = {
	3001: "CdKey不存在",
	3002: "CdKey过期",
	3003: "CdKeyMultilingualAllCode.Global.toasttip.recved",
	3004: "该一次性CdKey已经被领取过了",
	3005: "该一次性CdKey无效",
	3006: "一次性cdkey结算失败",
	3007: "cdkey结算失败",
	3008: "该类型的一次性cdkey只能被使用一次",
};
