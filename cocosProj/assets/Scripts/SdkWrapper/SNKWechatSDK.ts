import GameDef from "../Config/GameDef";
import GameDataManager from "../DataManager/GameDataManager";
import NetworkManager from "../DataManager/NetworkManager";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import WindowHelper from "../Helper/WindowHelper";
import ArrayTool from "../Utils/ArrayTool";
import Global from "../Utils/Global";
import { ChargeTbl } from "../tblDataManager/ChargeTbl";
import { BaseSDK, CurrencyCode } from "./BaseSDK";
import SdkShared from "./shared/SdkShared";

/**
 * 
 * 服务端：https://nb00zk0zlx.feishu.cn/docx/K51adfd7ooE4TYxE9dKcU4h6njc?from=from_copylink 
 * 小游戏：https://nb00zk0zlx.feishu.cn/docx/AknYdfB5So728wxt1Hbcx6a0nfT?from=from_copylink、
 * 下载地址：https://res.snkad.com.cn/sdk/snkSdk.js?attname=
 */

export default class SNKWechatSDK extends BaseSDK {
    constructor() {
        super();
        console.log("sdk construct, current sdk is snk wechat");
    }
    currencyCode: CurrencyCode = "CNY";
    getPackageName(): string {
        return "wechat"
    }

    private isShowLog = true; // 根据需求设置是否显示日志
    private hasLogin = false;
    private loginCall: Function = null;
    private initData: {
        deviceno: string,
        ctype: string,
        openid: string
    } = null;
    private loginData: {
        uid: number,
        username: string,
        access_token: string,
        cpUid: string,
    } = null;

    /** 检查旧sdk账号，并将找到的uid透传给sdk */
    private async checkOldId(open_id: string): Promise<string> {
        const res = await NetworkManager.postWithoutDefaultParamPromise("snk/check", { open_id })
        return (res as any).data.uid
    }

    //init 初始化函数
    private init() {
        const options = {
            platId: 2,
            gid: 10,
            gkey: '6044f58a05b3e0d201116c1e77a1795d',
            ctype: 'own' // 根据需求设置具体的 ctype 值
        };

        //初始化失败回调:
        // code:错误码 data:错误描述
        const sdkCallback = (type, code, data) => {
            switch (type) {
                case 1://初始化
                    {
                        if (code == 200) {
                            // 初始化成功的回调处理
                            console.log('初始化回调成功:', data);
                            this.initData = JSON.parse(data);
                            // @ts-ignore
                            wx.uma.setOpenid(this.initData.openid);
                            this.checkOldId(this.initData.openid).then((oldUid) => {
                                if (oldUid) {
                                    wx.snkSdk.login({
                                        cpUid: oldUid
                                    });  //小游戏初始化成功后调用
                                } else {
                                    wx.snkSdk.login();  //小游戏初始化成功后调用
                                }
                            })
                        } else {
                            //初始化失败
                            // 初始化失败的回调处理
                            console.log('初始化失败:', data);
                            WindowHelper.s_instance.openWnd("Message", null, ["初始化失败：" + data])
                        }
                    }
                    //初始化成功返回数据结构：
                    //{"deviceno":"459dd97356735d3223b3e2234dc637c3","ctype":"own","openid":"opROP9K18GdW-NCwBJ3x0_8nUVKE"}
                    break;
                case 2://支付
                    if (code == 200) {
                        // 支付成功
                        console.log('支付成功:', data);
                        SdkShared.chargeConfirmPolling(GameDef.serverConfig.snkWechatOrderStamp);
                    } else {
                        //支付失败
                        console.log('支付失败:', data);
                    }
                    break;
                case 3://登录
                    if (code == 200) {
                        // 初始化成功的回调处理
                        console.log('登录成功回调:', data);
                        this.hasLogin = true;
                        this.loginData = JSON.parse(data);
                        SDKManager.s_instance.qkChannel = "WeChat";
                        SDKManager.s_instance.qkUid = this.loginData.cpUid || this.loginData.uid.toString();
                        SDKManager.s_instance.qkuserName = this.initData.openid
                        SdkShared.registWxShareFunc();
                        if (this.loginCall) {
                            this.loginCall();
                            this.loginCall = null;
                        }
                    } else {
                        // 登录失败回调
                        console.log('登录失败:', data);
                        WindowHelper.s_instance.openWnd("Message", null, ["登录失败：" + data])
                    }
                    //登录成功返回数据结构：
                    //{"uid":1399,"username":"x954771262908","access_token":"9c06f63570c52a7d96e0526451763c5b"}
                    break;
                case 4://上报
                    break;
            }
        };

        wx.snkSdk.init(options, sdkCallback, this.isShowLog);
        SdkShared.miniGameinitRewardVideo("adunit-b879b7ac87f9ff0c");
    }

    sdkLogin(): Promise<void> {
        this.init();
        return new Promise<void>((resolve, reject) => {
            if (this.hasLogin) {
                resolve();
            } else {
                this.loginCall = resolve;
            }
        });
    }
    showVideo(videoType: string): Promise<void> {
        return SdkShared.miniGameshowRewardVideo(videoType);
    }
    charge(sku: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            const tbl = PlayerManager.s_instance
                .getDiamondChargeTbl()
                .filter((tbl) => tbl.sku === sku)[0];
            // SnkSDKAdaptor.pay(tbl.id).then(() => {
            //     SdkShared.chargeConfirmPolling();
            // });
            this.pay(tbl.id);
            SdkShared.chargeConfirmPolling(GameDef.serverConfig.snkWechatOrderStamp);
        });
    }

    onEvent(name: string, params: any): void {
        //@ts-ignore
        wx.uma.trackEvent(name, params);
        // 广点通打点
        if (name === "signTestment") {
            this.trackingQQ("REGISTER", {})
            this.trackingQQ("CREATE_ROLE", {})
            this.roleReport(2);
        } else if (name === "Charge") {
            const AllChargeTbl: ChargeTbl[] = ArrayTool.ObjectToArray(GameDataManager.s_instance.getConfigPool().getAllChargeTbl());
            const ChargeTbl = AllChargeTbl.filter(tbl => tbl.sku === params.sku)[0];
            this.trackingQQ("PURCHASE", { value: ChargeTbl.Price * 100 });
        } else if (name === "levelUp") {
            this.roleReport(5);
        }
    }

    private roleReport(roleType: number) {
        const info = {
            roleLevel: PlayerManager.s_instance.getLevel(),
            roleId: GameDataManager.s_instance.getUserId(),
            roleName: GameDataManager.s_instance.getUserId(),
            sname: "老板你好",
            sid: "001",
            roleType,
            vipLevel: 1,
        }
        wx.snkSdk.roleReport(info);
    }

    private pay(id: number) {
        return new Promise((resolve, reject) => {
            const tbl = GTable.getChargeTblById(id);
            const payInfo = {
                roleLevel: PlayerManager.s_instance.getLevel(),
                roleId: GameDataManager.s_instance.getUserId(),
                roleName: GameDataManager.s_instance.getUserId(),
                sname: "老板你好",
                pname: LanguageTool.setLabelString(tbl.name),
                productDesc: LanguageTool.setLabelString(tbl.desc),
                money: tbl.Price,
                sid: "001",
                pid: tbl.sku,
                productId: tbl.sku,
                vipLevel: 1,
                reserved: JSON.stringify({ itemId: id, userId: Number(GameDataManager.s_instance.getUserId()) }),
                uid: this.loginData.uid.toString(),
            }
            wx.snkSdk.pay(payInfo);
        })
    }

    private trackingQQ(action_type: string, action_param: any) {
        const serverData = Global.s_instance.serverData
        const record = serverData && serverData.user.extraInfo && JSON.parse(serverData.user.extraInfo).click_id
        //@ts-ignore
        const click_id = record || wx["wx_click_id"]
        const action = {
            "action_time": Math.round(Date.now() / 1000),
            "user_id": {
                "wechat_app_id": "wx5d7f3add34cd2c85", //微信小游戏上报必填 且必须通过授权
                "wechat_openid": this.initData.openid, //微信小游戏上报必填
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

    chargeConfirm(tip: boolean): void {
        SdkShared.chargeConfirm(GameDef.serverConfig.snkWechatOrderStamp, tip);
    }

}

/**暴露全局提示 */
declare global {
    /** snk的sdk文件，暂时仅存在微信小游戏环境 */
    const wx: {
        snkSdk: any;
    }
}
