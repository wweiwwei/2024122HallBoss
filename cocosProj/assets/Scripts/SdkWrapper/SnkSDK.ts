import EventName from "../Config/EventName";
import ChargeManager from "../DataManager/Pack/ChargeManager";
import GameActivityHelper from "../DataManager/Pack/GameActivityHelper";
import PlayerManager from "../DataManager/PlayerManager";
import SDKManager from "../DataManager/SDKManager";
import { Dispatcher } from "../Framework/Events/Dispatcher";
import { BaseSDK, CurrencyCode } from "./BaseSDK";
import SdkShared from "./shared/SdkShared";

export default class SnkSDK extends BaseSDK {
    onEvent(event: string, params: any): void {
        if (event === "Register") {
            setTimeout(() => {
                SnkSDKAdaptor.createRole();
            }, 500)
        }
    }
    constructor() {
        super();
        console.log("sdk construct, current sdk is snk");
        // 规避全局变量还没初始化
        setTimeout(() => {
            Dispatcher.addEventListener(EventName.LevelUp, () => {
                SnkSDKAdaptor.roleLevelUp();
            }, SnkSDKAdaptor)
            Dispatcher.addEventListener(EventName.loadingToMainScene, () => {
                SnkSDKAdaptor.entergame();
            }, SnkSDKAdaptor)
        }, 10)
    }
    currencyCode: CurrencyCode = "CNY";
    getPackageName(): string {
        return SdkShared.getPackageName();
    }
    async sdkLogin(): Promise<void> {
        const data = await SnkSDKAdaptor.login();
        console.log("js snk login", JSON.stringify(data));
        SDKManager.s_instance.qkChannel = cc.sys.platform === cc.sys.ANDROID ? "snkAndroid" : "snkIOS";
        SDKManager.s_instance.qkUid = data.userID;
        SDKManager.s_instance.qkuserName = cc.sys.platform === cc.sys.ANDROID ? "snkAndroid" : "snkIOS";
        // this.sdkChannel = cc.sys.platform === cc.sys.ANDROID ? "snkAndroid" : "snkIOS";
        // this.sdkUid = data.userID;
        // this.sdkExtra = cc.sys.platform === cc.sys.ANDROID ? "snkAndroid" : "snkIOS";
    }
    showVideo(videoType: string): Promise<void> {
        return SnkSDKAdaptor.showRewardVideo();
    }

    charge(sku: string): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            const tbl = PlayerManager.s_instance
                .getDiamondChargeTbl()
                .filter((tbl) => tbl.sku === sku)[0];
            SnkSDKAdaptor.pay(tbl.id).then(() => {
                SdkShared.chargeConfirmPolling();
            });
            SdkShared.chargeConfirmPolling();
        });
    }

    chargeConfirm(tip: boolean): void {
        SdkShared.chargeConfirm(0, tip);
    }

    setClipData(str: string): void {
        SdkShared.androidSetClipData(str);
    }
    vibrate(length: string): void {
        SdkShared.androidVibrate();
    }

}