import { MeiTuanGame } from './meituan/MeiTuanGame';
// import { VivoGame } from './vivo/VivoGame';
// import { XiaoMiGame } from './xiaomi/XiaoMiGame';
// import { HuaWeiGame } from './huawei/HuaWeiGame';
// import { OPPOGame } from './oppo/OPPOGame';
import { WXGame } from './weixin/WXGame';
// import { TTGame } from './bytedance/TTGame';
import { MARMiniGameSDK } from './MARMiniGameSDK';
import { GameInterface } from "../GameInterface";
import { sdkConfig } from './SdkConfig';
import { SensitiveWord } from './SensitiveWord';
import { md5 } from "./Md5"
import HttpRequest from './HttpRequest';
import PlatformConfig from '../../../Config/PlatformConfig';

const domain = "http://cloud.archive.martianyun.com"
const sensitiveword = "/cloud-archive-server/mobile/sensitiveword/censorSensitiveWord"

export class MiniGame implements GameInterface {

    private channel: GameInterface
    private payBack: Function
    private platform

    constructor(platform: number) {
        this.platform = platform
        this.channelFactory(platform)
    }

    private channelFactory(platform: number): GameInterface {
        console.log("switch platform:", platform)
        switch (platform) {
            case cc.sys.BYTEDANCE_GAME:
                if (sdkConfig.isMeiTuan && PlatformConfig.miniGameType === "meituan") {
                    this.channel = new MeiTuanGame()
                    return
                }
                // this.channel = new TTGame()
                break
            case cc.sys.WECHAT_GAME:
                if (sdkConfig.isMeiTuan && PlatformConfig.miniGameType === "meituan") {
                    this.channel = new MeiTuanGame()
                    return
                }
                this.channel = new WXGame()
                break
            case cc.sys.OPPO_GAME:
                // this.channel = new OPPOGame()
                break
            case cc.sys.HUAWEI_GAME:
                // this.channel = new HuaWeiGame()
                break
            case cc.sys.VIVO_GAME:
                // this.channel = new VivoGame()
                break
            case cc.sys.XIAOMI_GAME:
                // this.channel = new XiaoMiGame()
                break
            default:
                break
        }
        return null
    }

    login(callBack?: Function): void {
        if (!this.channel) {
            console.log("mini game platform unknown")
            return
        }
        this.channel.login(callBack)
    }

    setLogoutListener(callBack: Function): void {

    }

    pay(params: string): void {
        let payParams = params
        if (!this.payBack) {
            console.log("pay listener is null ,pay fail")
            return
        }
        if (this.platform == cc.sys.OPPO_GAME) {
            let param = JSON.parse(payParams)
            // @ts-ignore
            let { platformVersionCode } = qg.getSystemInfoSync()
            let extension = { appVersion: sdkConfig.gameVersion, engineVersion: platformVersionCode }
            param['extension'] = JSON.stringify(extension)
            payParams = JSON.stringify(param)
        }
        MARMiniGameSDK.getInstance().pay(payParams, (suc, productId, orderId, extension) => {
            if (suc) {
                let p = JSON.parse(payParams)
                p['orderId'] = orderId
                p['extension'] = extension
                this.channel.pay(JSON.stringify(p))
            } else {
                this.payBack(false)
            }
        })
    }

    setPayListener(callBack: Function): void {
        this.payBack = callBack;
        this.channel.setPayListener(callBack)
    }

    setPropDeliveredComplete(orderID: string): void {
        this.channel.setPropDeliveredComplete(orderID)
    }

    submitExtraData(info: string): void {
        this.channel.submitExtraData(info)
    }

    exchangeGift(code: string, callBack: Function): void {
        MARMiniGameSDK.getInstance().exchangeGift(code, callBack)
    }

    exitGame(useGameStyle: boolean, callBack?: Function): void {

    }

    customEvent(name: string, event?: string): void {

    }

    shock(milliseconds: number): void {
        this.channel.shock(milliseconds)
    }

    showBanner(position: number): void {
        MARMiniGameSDK.getInstance().showBanner(position, this.channel)
    }

    hideBanner(): void {
        MARMiniGameSDK.getInstance().hideBanner(this.channel)
    }

    showSplash(): void {

    }

    showInters(): void {
        MARMiniGameSDK.getInstance().showInters(this.channel)
    }

    showBigNative(): void {

    }

    hideBigNative(): void {

    }

    showVideo(callBack: Function): boolean {
        return MARMiniGameSDK.getInstance().showVideo(this.channel, callBack)
    }

    extensionSupport(methodName: string, callBack: Function, ...params: any): void {
        if (methodName == "sensitiveword") {
            let timestamp = Date.parse(new Date().toString())
            let uid = sdkConfig.userId
            let signField = { appId: SensitiveWord.bw_appId, userId: uid, appKey: SensitiveWord.bw_appKey, timestamp: timestamp }
            let sign = md5(Object.keys(signField).map(function (key) {
                return key + "=" + signField[key]
            }).join("&"))
            let param = { appId: SensitiveWord.bw_appId, mobileUserId: uid, signature: sign, timestamp: timestamp, wordText: params[0][0] }
            HttpRequest.getInstance().requestGetx3w(domain + sensitiveword, param, (suc, resData) => {
                if (suc) {
                    if (resData.conclusionState) {
                        callBack(true,true)
                        return
                    }
                    callBack(true,false,resData.hits)
                }else{
                    callBack(false)
                }
            })
        }
    }


}
