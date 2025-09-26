import { MARMiniGameSDK } from '../MARMiniGameSDK';
import { sdkConfig } from '../SdkConfig';
import { PayParams } from "./../../PayParams";
import { GameInterface } from './../../GameInterface';

export class WXGame implements GameInterface {

    private payBack

    login(callBack?: Function): void {
        // @ts-ignore
        let { platform } = wx.getSystemInfoSync()
        console.log("wx login platform:", platform)
        if (platform == 'ios') {
            //如果是ios平台，则使用IOS渠道号
            sdkConfig.channelId = sdkConfig.iosChannelId
        }
        // @ts-ignore
        wx.login({
            success: (res) => {
                if (res.code) {
                    console.log("minigameSDK", "WX 登录成功：" + JSON.stringify(res));
                    sdkConfig.code = res.code
                    let extension = JSON.stringify({ code: res.code })
                    MARMiniGameSDK.getInstance().login(extension, callBack)
                } else {
                    console.log("minigameSDK", "WX 登录失败1," + JSON.stringify(res));
                    callBack(false)
                }
            },
            fail: (res) => {
                console.log("minigameSDK", "WX 登录失败2,", JSON.stringify(res));
                callBack(false)
            }
        })
    }

    setLogoutListener(callBack: Function): void {

    }

    pay(params: string): void {
        let param = JSON.parse(params)
        // @ts-ignore
        let { platform } = wx.getSystemInfoSync()
        console.log("wx pay platform:", platform)
        if (platform == 'ios') {//ios版微信使用客服拉起充值
            let obj = {
                sessionFrom: param.extension,
                showMessageCard: true,
                sendMessageTitle: `我要的充值${param.price}元`,
                sendMessagePath: param.extension,
                sendMessageImg: "https://marsdkserver-1300810349.file.myqcloud.com/marsdk-manager/static/picture/weixinmini/weixinminipay.jpg",
                success: () => {

                },
                fail: () => {

                },
                complete: () => {

                }
            };
            //@ts-ignore
            wx.openCustomerServiceConversation(obj)
        } else {//安卓版微信使用米大师支付
            let extension = JSON.parse(param.extension)
            let balance = extension.balance
            let buyQuantity = extension.buyQuantity
            let offerId = extension.offerId
            if (balance >= buyQuantity) {
                console.log("wx pay:余额足够，查询支付结果")
                this.wxPayResult(param.productId, param.orderId, offerId, false)
                // MARMiniGameSDK.getInstance().onPayResult(param.orderId)
            } else {
                console.log("wx pay:余额不足，调用支付")
                // @ts-ignore
                wx.requestMidasPayment({
                    mode: "game", env: 0, offerId: offerId,
                    currencyType: "CNY", platform: "android", buyQuantity: buyQuantity, zoneId: "1",
                    success: (res) => {
                        console.log("wx pay suc:" + res.errMsg)
                        this.wxPayResult(param.productId, param.orderId, offerId, false)
                    },
                    fail: (res) => {
                        console.log("wx pay fail:" + res.errMsg)
                        MARMiniGameSDK.getInstance().onPayResult(param.orderId)
                    },
                    complete: (res) => {
                        // MARMiniGameSDK.getInstance().onPayResult(param.orderId)
                        console.log("wx pay complete:" + res.errMsg)
                    }
                })
            }
        }
    }



    delayfun = null
    delaytimes = 0;

    private wxPayResult(productId, orderId, offerId, isfor) {
        if (!isfor) {
            this.delaytimes = 0
            if (this.delayfun != null) {
                clearInterval(this.delayfun)
                this.delayfun = null;
            }
        }
        MARMiniGameSDK.getInstance().wxPayBack(orderId, offerId, (suc, response) => {
            console.log("wx pay res:", suc)
            if (suc) {
                MARMiniGameSDK.getInstance().onPayResult(orderId)
                this.delaytimes = 0
                if (this.delayfun != null) {
                    clearInterval(this.delayfun)
                    this.delayfun = null;
                }
            } else {
                this.payBack(false, productId, orderId)
                if (this.delayfun == null && this.delaytimes < 3) {
                    this.delayfun = setInterval(() => {
                        this.delaytimes++;
                        console.log("wxPayResult setInterval============" + this.delaytimes)
                        this.wxPayResult(productId, orderId, offerId, true)
                        if (this.delaytimes == 3) {
                            clearInterval(this.delayfun)
                            this.delayfun = null;
                        }
                    }, 1000 * 3)
                }
            }
        })
    }

    private queryURLParams(URL): string {
        // const url = location.search; // 项目中可直接通过search方法获取url中"?"符后的字串
        let url = URL.split("?")[1];
        let obj = {}; // 声明参数对象
        let arr = url.split("&"); // 以&符号分割为数组
        for (let i = 0; i < arr.length; i++) {
            let arrNew = arr[i].split("="); // 以"="分割为数组
            obj[arrNew[0]] = arrNew[1];
        }
        return JSON.stringify(obj);
    }

    setPayListener(callBack: Function): void {
        this.payBack = callBack
        MARMiniGameSDK.getInstance().setpayBack(callBack)
    }

    setPropDeliveredComplete(orderID: string): void {
        MARMiniGameSDK.getInstance().orderComplete(orderID)
    }

    submitExtraData(info: string): void {
        MARMiniGameSDK.getInstance().checkOrder()
    }

    exchangeGift(code: string, callBack: Function): void {

    }

    exitGame(useGameStyle: boolean, callBack?: Function): void {

    }

    customEvent(name: string, event?: string): void {

    }

    shock(milliseconds: number): void {

    }

    showBanner(position: number): void {

    }

    hideBanner(): void {

    }

    showSplash(): void {

    }

    showInters(): void {

    }

    showBigNative(): void {

    }

    hideBigNative(): void {

    }

    showVideo(callBack: Function): boolean {
        return false
    }

    extensionSupport(methodName: string, callBack: Function, ...params: any): void {

    }

}
