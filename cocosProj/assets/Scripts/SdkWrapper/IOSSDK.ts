import EventName from "../Config/EventName";
import PropertyManager from "../DataManager/PropertyManager";
import SDKManager from "../DataManager/SDKManager";
import ToastHelper from "../Helper/ToastHelper";
import { BaseSDK, CurrencyCode } from "./BaseSDK";

export default class IOSSDK extends BaseSDK {
    constructor() {
        super();
        console.log("sdk construct, current sdk is IOSSDK");
    }
    currencyCode: CurrencyCode = "CNY";
    getPackageName(): string {
        // 询问原生层 如果是游逸贼返回
        let isYouYi = jsb.reflection.callStaticMethod(
            "CocosFunc",
            "isYouYi:andContent:",
            "cocos2d-js",
            "Yes! you call a Native UI from Reflection"
        );
        IOSSDKMananger.isYouYiIos = isYouYi;
        console.log("IOSSDKMananger.isYouYiIos:", IOSSDKMananger.isYouYiIos);
        console.log("isYouYi:", isYouYi);
        if (isYouYi) {
            // 游逸IOS
            return "com.anim.game";
        } else {
            // 动物联盟IOS
            return "com.martian.dwlmdx";
        }
    }
    private _loginCall: Function = null;
    private _rewardVedioSuccessCallback: Function = null;
    private _rewardVedioFailCallback: Function = null;
    sdkLogin(): Promise<void> {
        return new Promise((resolve, reject) => {
            IOSSDKMananger.Login();
            this._loginCall = resolve;
        })
    }
    private curVedio = "";
    showVideo(videoType: string): Promise<void> {
        this.curVedio = videoType;
        if (videoType != "") {
            this.onEvent(`showVedio`, { Type: this.curVedio });
        }
        return new Promise((resolve, reject) => {
            this._rewardVedioSuccessCallback = resolve;
            this._rewardVedioFailCallback = reject;
            if (IOSSDKMananger.isYouYiIos) {
                IOSSDKMananger.YouYiShowVideo(
                    videoType,
                    MultilingualAllCode.Global.common_tip.ad
                );
            } else {
                IOSSDKMananger.showVideo();
            }
        });
    }
    charge(sku: string): Promise<void> {
        return new Promise((resolve, reject) => {
            IOSSDKMananger.Charge(sku);
        });
    }
    onEvent(event: string, params: any): void {
        IOSSDKMananger.onEvent(event, params);
    }

    RewardVedioSuccessCallback() {
        if (this._rewardVedioSuccessCallback) {
            const originCount = PropertyManager.s_instance.get("totalVideoCount") || 0;
            const finalCount = originCount + 1;
            PropertyManager.s_instance.set("totalVideoCount", finalCount);
            if (finalCount === 1) {
                this.onEvent("track_event_1", {});
            } else if (finalCount === 3) {
                this.onEvent("track_event_2", {});
            }


            if (this.curVedio != "") {
                this.onEvent(`showVedioSuc`, { Type: this.curVedio });
                this.curVedio = "";
            }
            this._rewardVedioSuccessCallback();
            this._rewardVedioSuccessCallback = null;
        }
    }
    RewardVedioFailCallback() {
        if (this._rewardVedioFailCallback) {
            ToastHelper.showTip(MultilingualAllCode.Global.toasttip.nettip2);
            this.onEvent(EventName.Event_ShowVedioFailed, { Type: this.curVedio });
            this.curVedio = "";
            this._rewardVedioFailCallback();
            this._rewardVedioFailCallback = null;
        }
    }
    loginCallBack() {
        if (this._loginCall) {
            this._loginCall();
            this._loginCall = null;
        }
    }
    setClipData(str: string): void {
        IOSSDKMananger.Clipboard(str);
    }

}