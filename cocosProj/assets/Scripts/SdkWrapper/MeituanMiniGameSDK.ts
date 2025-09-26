import NetworkManager from "../DataManager/NetworkManager";
import MARSDKForCocos from "../MiniGameSDK/marsdk/MARSDKForCocos";
import { ExtraData } from "../MiniGameSDK/marsdk/ExtraData";
import SDKManager from "../DataManager/SDKManager";
import { PayParams } from "../MiniGameSDK/marsdk/PayParams";
import { BaseSDK, CurrencyCode } from "./BaseSDK";
import SdkShared from "./shared/SdkShared";
import GameDataManager from "../DataManager/GameDataManager";
import PlayerManager from "../DataManager/PlayerManager";
import WindowHelper from "../Helper/WindowHelper";

export default class MeituanMiniGameSDK extends BaseSDK {
    onEvent(event: string, params: any): void {
        console.log("start custom event")
        MARSDKForCocos.getInstance().customEvent(event, JSON.stringify(params))
    }
    currencyCode: CurrencyCode = "CNY";
    getPackageName(): string {
        return "meituan.helloboss.yimei"
    }
    sdkLogin(): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            console.log("start login");
            //登录前设置支付监听，登录成功后查询补单，若有掉单会触发此监听。支付接口也是走这个回调。
            MARSDKForCocos.getInstance().setPayListener((paySuc: boolean, productId: string, orderId: string) => {
                console.log("meituanMiniGame pay result,paySuc:", paySuc)//支付是否成功
                console.log("meituanMiniGame pay result,productId:", productId)//该订单的商品id
                console.log("meituanMiniGame pay result,orderId:", orderId)//marsdk订单号
                if (paySuc) {
                    SdkShared.chargeConfirmPolling();
                    //支付成功，下发道具后调用订单完成接口，
                    MARSDKForCocos.getInstance().setPropDeliveredComplete(orderId)
                }
            });
            //登录接口
            MARSDKForCocos.getInstance().login((loginSuc: boolean, userId: string, token: string) => {
                console.log("meituanMiniGame login result: suc:" + loginSuc)//登录是否成功
                console.log("meituanMiniGame login result: userId:", userId)//登录成功才有值，用户id
                console.log("meituanMiniGame login result: token:", token)//登录成功才有值，用户token
                if (loginSuc) {
                    let info = new ExtraData({
                        dataType: 1,
                        roleID: GameDataManager.s_instance.getUserId(),
                        roleName: GameDataManager.s_instance.getUserId(),
                        roleLevel: "1",
                        serverID: 0,
                        serverName: "mar",
                        roleCreateTime: 0,
                        roleLevelUpTime: 0
                    })
                    MARSDKForCocos.getInstance().submitExtraData(info)
                    SDKManager.s_instance.qkChannel = "meituanMiniGame";
                    SDKManager.s_instance.qkUid = userId;
                    SDKManager.s_instance.qkuserName = "meituanMiniGame";
                    resolve();
                }
            });
        })
    }
    showVideo(videoType: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            console.log("start show video ad")
            // let show = MARSDKForCocos.getInstance().showVideo((videoSuc: boolean) => {
            //     console.log("java call video result:", videoSuc);
            //     if (videoSuc) {
            //         //播放完成，下发激励视频奖励
            //         resolve();
            //         console.log("video play complete and reward")
            //     }
            // })
            // if (!show) {
            //     reject();
            //     //当前没有视频广告或者不可展示视频广告
            //     console.log("no video ad now");
            // }
            console.log("Ads isClearAd:", PlayerManager.s_instance.isClearAd());
            console.log("Ads isSkipAd:", PlayerManager.s_instance.isSkipAd());
            if (!PlayerManager.s_instance.isClearAd()) {
                console.log("start ads clear ")
                WindowHelper.s_instance.openWnd("ClearAdsOriWindow", null, []);
                reject();
                return;
            }
            resolve();
        })
    }
    charge(sku: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            console.log(`start pay sku=${sku}`);
            // TODO 获取物品信息
            // const tbl = PlayerManager.s_instance.getDiamondChargeTbl().filter((tbl) => tbl.sku === sku)[0];
            // let params = new PayParams({ "productId": tbl, "productName": "测试商品", "productDesc": "测试商品", "price": 1, "extension": "" })
            var tbl = PlayerManager.s_instance
                .getDiamondChargeTbl()
                .filter((tbl) => tbl.sku === sku)[0];
            let meituanSku = tbl.meituanSku ? tbl.meituanSku : "4";
            console.log(`start pay meituanSku=${meituanSku}`);
            let params = new PayParams({
                price: tbl.Price,
                productName: LanguageTool.setLabelString(tbl.name, "zh_CN"),
                productDesc: LanguageTool.setLabelString(tbl.desc, "zh_CN"),
                productId: meituanSku,
                extension: tbl.sku,
            });
            console.log("charge params =", JSON.stringify(params));
            console.log("charge tbl =", JSON.stringify(tbl));
            MARSDKForCocos.getInstance().pay(params)
        })
    }

    chargeConfirm(tip: boolean): void {
        SdkShared.chargeConfirm(0, tip);
    }
}